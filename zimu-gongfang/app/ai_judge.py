from __future__ import annotations

"""本地 AI 判断层：音频特征 + 文本语义 + 双轨证据 -> 分类与置信度。

不联网、不调用云端大模型。把四路本地证据做加权融合（类逻辑回归
打分 + softmax 置信度）：
1. 声学特征（segment_kind 的音高持续/跳变/有声比/停顿）；
2. 文本语义（对话口吻 vs 歌词意象 vs 幻听套话，覆盖中/日/韩/英）；
3. 双轨对照（人声轨二次识别一致 = 强对话证据；只在伴奏轨出现
   = 背景/唱词嫌疑）；
4. ASR 置信度（avg_logprob/no_speech_prob 换算）。

输出 JudgeResult(category, confidence, scores, reasons)：置信度
是融合后的概率估计，证据不足时判 UNCERTAIN 进复核轨，不强行
归类；对话置信达标（>=DIALOGUE_CONFIRM）或人声轨二次一致时
自动确认对话，不再全卡在复核轨导致对话 0 句。
"""
import math
import re
from dataclasses import dataclass, field

from .models import normalize_category

DIALOGUE_CONFIRM = 0.62     # 对话置信达标自动确认
# GPT 裁定直译门槛：VAD/logprob/no_speech 达标 + 非空非幻听
# + 无强唱证据 => DIALOGUE 直译；Demucs/YIN/双轨不作门槛
VAD_MIN = 0.5
LOGPROB_MIN = -1.0
NO_SPEECH_MAX = 0.65
DECIDE_CONFIDENCE = 0.55    # 任一类置信达标才定类，否则待确认
VOCALS_MATCH = 0.45         # 人声轨复核与主识别一致
ACCOMPANIMENT_MATCH = 0.60  # 伴奏轨也识别出同一文本

# 对话口吻：疑问/称呼/祈使/口语助词（中日韩英）
_DIALOGUE_CUES = (
    "？", "?", "吗", "呢", "吧", "快", "别", "听", "看", "走", "来",
    "你", "我", "我们", "你们", "他", "她", "谁", "什么", "怎么",
    "为什么", "哪里", "等一下", "小心", "社长", "老板", "先生",
    "小姐", "老师", "哥哥", "姐姐",
    "ですか", "ますか", "だよ", "だね", "よね", "聞こえ", "待って",
    "行くぞ", "来い", "見て", "聞いて", "社長", "先生", "お前",
    "あなた", "私", "僕", "俺", "誰", "何", "どう", "なぜ",
    "입니까", "세요", "해요", "저기", "야", "해줘", "봐", "들어",
    "사장", "선생", "당신", "나", "너", "누구", "뭐", "왜", "어디",
    " you", " i ", " we", " what", " why", " where", " who",
    " please", " let's", " look", " listen", " wait", " come on",
)
# 歌词意象：抒情词/长音/拟声吟唱
_LYRIC_CUES = (
    "♪", "愛", "梦", "夢", "涙", "泪", "永遠", "永远", "星空",
    "心の中", "歌詞", "歌词", "闇", "月明かり",
    "사랑", "꿈", "마음", "하늘", "별", "눈물", "영원", "빛",
    "love", "dream", "heart", "sky", "star", "tears", "forever",
    "la la", "na na", "oh oh", "yeah yeah",
)
_HALLUCINATION_CUES = (
    "ご視聴ありがとう", "thank you for watching", "谢谢观看",
    "感谢观看", "请订阅", "チャンネル登録", "字幕由", "amara.org",
    # 片尾声明/感谢类（41段复核）：字幕提供/广告声明/下期见/感谢观看
    "자막 제공", "자막제공", "시청해주셔서", "다음 영상에서",
    "광고를 포함", "포함하고 있습니다", "次の動画で",
    "see you in the next video",
)
_PUNCT = re.compile(r"[\s，。！？；,.!?;、…·\-—_♪]+")


@dataclass
class JudgeResult:
    category: str                    # DIALOGUE/SINGING/BACKGROUND/UNCERTAIN
    confidence: float                # 0~1 融合置信度
    scores: dict = field(default_factory=dict)   # 三类概率
    reasons: list = field(default_factory=list)  # 人话依据

    @property
    def reason_text(self) -> str:
        label = {"DIALOGUE": "对话", "SINGING": "唱词",
                 "BACKGROUND": "背景", "UNCERTAIN": "待确认"}[self.category]
        return (f"AI判断 {label} {min(0.99, self.confidence):.0%}"
                + ("：" + "、".join(self.reasons) if self.reasons else ""))


def _units(text: str) -> list[str]:
    compact = _PUNCT.sub("", text or "")
    if compact and len(re.findall(r"[一-鿿぀-ヿ가-힯]", compact)) \
            >= len(compact) * 0.4:
        return list(compact.lower())
    return [w.lower() for w in re.findall(r"[^\s，。！？；,.!?;、…]+",
                                          text or "")]


def text_semantic_scores(text: str, duration: float = 0.0) -> dict:
    """文本语义打分：{dialogue, singing, background, reasons} 原始分。"""
    raw = (text or "").strip()
    lowered = f" {raw.lower()} "
    units = _units(raw)
    reasons: list[str] = []
    dialogue = singing = background = 0.0
    if not units:
        return {"dialogue": -3.0, "singing": -3.0, "background": 2.0,
                "reasons": ["空文本"]}
    hits = sum(1 for cue in _DIALOGUE_CUES if cue in lowered)
    if hits:
        dialogue += min(2.4, hits * 0.8)
        reasons.append("对话口吻")
    hits = sum(1 for cue in _LYRIC_CUES if cue in lowered)
    if hits:
        singing += min(2.0, hits * 0.7)
        reasons.append("歌词意象")
    if any(cue in lowered for cue in _HALLUCINATION_CUES):
        background += 3.0
        reasons.append("幻听套话")
    # 重复刷屏/副歌式重复
    if len(units) >= 8 and len(set(units)) <= max(2, len(units) // 4):
        singing += 0.8
        background += 0.8
        reasons.append("文本重复")
    # 长音拖腔（日语长音符/连续元音）
    if re.search(r"ー{2,}|[あいうえお]{3,}|[aeiou]{4,}", lowered):
        singing += 1.0
        reasons.append("拖腔长音")
    # 语速：对话 2~10 单位/秒；唱词常拖慢；过密多半时间戳错位
    if duration > 0.3:
        rate = len(units) / duration
        if 2.0 <= rate <= 10.0:
            dialogue += 0.7
        elif rate < 1.6 and duration >= 2.0:
            singing += 0.9
            reasons.append("语速拖慢")
        elif rate > 14.0:
            background += 1.2
            reasons.append("字数与时长不符")
    if len(units) <= 2:
        dialogue -= 0.6
        background += 0.4
    return {"dialogue": dialogue, "singing": singing,
            "background": background, "reasons": reasons}


def acoustic_scores(feat: dict | None) -> dict:
    """声学特征打分（segment_kind.segment_features 的输出）。"""
    if not feat or not feat.get("frames"):
        return {"dialogue": 0.0, "singing": 0.0, "background": 0.0,
                "reasons": []}
    reasons: list[str] = []
    dialogue = singing = background = 0.0
    voiced = float(feat.get("voiced_ratio") or 0.0)
    sustained = float(feat.get("sustained") or 0.0)
    jitter = float(feat.get("jitter") or 0.0)
    silence = float(feat.get("silence") or 0.0)
    active = float(feat.get("active") or 0.0)
    run = float(feat.get("run_seconds") or 0.0)
    conf = float(feat.get("conf") or 0.0)
    if active < 0.15 or (voiced < 0.25 and conf < 0.55):
        background += 2.6
        reasons.append("测不到人声音高")
    if sustained >= 0.65 and run >= 0.8:
        singing += 2.2
        reasons.append("音高持续稳定")
    elif sustained >= 0.5:
        singing += 1.0
    if jitter >= 0.8:
        dialogue += 1.6
        reasons.append("音高跳变像说话")
    elif jitter >= 0.4:
        dialogue += 0.7
    if silence >= 0.15:
        dialogue += 0.6
        reasons.append("有说话停顿")
    if voiced >= 0.45:
        dialogue += 0.5
        singing += 0.5
    return {"dialogue": dialogue, "singing": singing,
            "background": background, "reasons": reasons}


def strong_singing_evidence(text: str = "",
                            acoustic_category: str | None = None,
                            acoustic_confidence: float = 0.0,
                            feat: dict | None = None) -> bool:
    """强唱证据才进 T2：声学强唱词，或音高长持续+歌词意象。"""
    acoustic = normalize_category(acoustic_category) \
        if acoustic_category else None
    if acoustic == "SINGING" and acoustic_confidence >= 0.75:
        return True
    if feat:
        sustained = float(feat.get("sustained") or 0.0)
        run = float(feat.get("run_seconds") or 0.0)
        voiced = float(feat.get("voiced_ratio") or 0.0)
        if sustained >= 0.75 and run >= 1.2 and voiced >= 0.6:
            return True
        lyric = text_semantic_scores(text)["singing"]
        if sustained >= 0.65 and lyric >= 1.4:
            return True
    return False


SINGING_BLOCK_CONF = 0.60   # GPT十四轮P0：唱词置信达此值禁止直译对话


def direct_dialogue(text: str = "", vad_prob=None, avg_logprob=None,
                    no_speech_prob=None, **singing_kw) -> bool:
    """GPT 直译判定：三字段齐全且达标、无唱证据才直译。

    十四轮 P0：字段缺失不直通（缺任一指标不得走直译快路，
    只能靠融合证据判类）；声学 SINGING 置信 0.60~0.74 虽未达
    强唱 0.75，同样禁止直译对话，优先进 T2。
    """
    raw = (text or "").strip()
    if not _units(raw):
        return False
    if any(cue in raw.lower() for cue in _HALLUCINATION_CUES):
        return False
    if vad_prob is None or avg_logprob is None or no_speech_prob is None:
        return False
    if float(vad_prob) < VAD_MIN:
        return False
    if float(avg_logprob) < LOGPROB_MIN:
        return False
    if float(no_speech_prob) > NO_SPEECH_MAX:
        return False
    acoustic_pre = normalize_category(singing_kw.get("acoustic_category")) \
        if singing_kw.get("acoustic_category") else None
    if acoustic_pre == "SINGING" and \
            float(singing_kw.get("acoustic_confidence") or 0) \
            >= SINGING_BLOCK_CONF:
        return False
    # 强背景声学（测不到人声）不直译：合成噪声/纯伴奏段仍背景
    acoustic = normalize_category(singing_kw.get("acoustic_category")) \
        if singing_kw.get("acoustic_category") else None
    feat = singing_kw.get("feat") or {}
    if acoustic == "BACKGROUND" and \
            float(singing_kw.get("acoustic_confidence") or 0) >= 0.8 and \
            float(feat.get("voiced_ratio", 1.0)) < 0.25:
        return False
    return not strong_singing_evidence(text=text, **singing_kw)


def judge_segment(text: str = "", duration: float = 0.0,
                  acoustic_category: str | None = None,
                  acoustic_confidence: float = 0.0,
                  feat: dict | None = None,
                  vocals_similarity: float | None = None,
                  accompaniment_similarity: float | None = None,
                  asr_confidence: float | None = None,
                  vad_prob: float | None = None,
                  avg_logprob: float | None = None,
                  no_speech_prob: float | None = None) -> JudgeResult:
    """融合全部本地证据判一段：分类 + 置信度 + 依据。

    硬规则（不被打分翻案）：声学强唱词判唱词；只在伴奏轨出现、
    人声轨没有判背景。自动确认：人声轨二次一致且伴奏无同文，
    或对话融合置信 >= DIALOGUE_CONFIRM。
    """
    scores = {"DIALOGUE": 0.0, "SINGING": 0.0, "BACKGROUND": 0.0}
    reasons: list[str] = []
    acoustic = normalize_category(acoustic_category) \
        if acoustic_category else None
    vocals_hit = vocals_similarity is not None \
        and vocals_similarity >= VOCALS_MATCH
    accomp_hit = accompaniment_similarity is not None \
        and accompaniment_similarity >= ACCOMPANIMENT_MATCH
    # GPT 裁定：达标直译，双轨/YIN/Demucs 不作门槛
    if direct_dialogue(text, vad_prob, avg_logprob, no_speech_prob,
                       acoustic_category=acoustic_category,
                       acoustic_confidence=acoustic_confidence,
                       feat=feat):
        conf = 0.88
        if asr_confidence is not None:
            conf = max(0.82, min(0.97, 0.7 + 0.3 * float(asr_confidence)))
        return JudgeResult("DIALOGUE", conf,
                           {"DIALOGUE": conf, "SINGING": 0.07,
                            "BACKGROUND": 0.05},
                           ["识别达标直译（VAD/logprob/no_speech）",
                            "无强唱证据"])
    if strong_singing_evidence(text, acoustic_category,
                               acoustic_confidence, feat):
        return JudgeResult("SINGING", max(0.78, acoustic_confidence),
                           {"DIALOGUE": 0.1, "SINGING": 0.82,
                            "BACKGROUND": 0.08}, ["强唱证据进 T2"])
    if acoustic == "SINGING" and (acoustic_confidence >= 0.6
            or acoustic_confidence == 0):
        # 人声轨里也有唱声，二次一致不能把强唱词翻成对话
        return JudgeResult("SINGING", max(0.7, acoustic_confidence),
                           {"DIALOGUE": 0.1, "SINGING": 0.8,
                            "BACKGROUND": 0.1},
                           ["声学判唱词（音高持续稳定）"])
    if accomp_hit and vocals_similarity is not None and not vocals_hit \
            and (asr_confidence is None or asr_confidence < 0.5):
        return JudgeResult("BACKGROUND", 0.85,
                           {"DIALOGUE": 0.05, "SINGING": 0.15,
                            "BACKGROUND": 0.8},
                           ["只在伴奏轨出现、人声轨没有"])
    # 声学初判作为先验
    if acoustic in scores:
        weight = 1.2 + 1.6 * max(0.0, min(1.0, acoustic_confidence))
        scores[acoustic] += weight
        reasons.append({"DIALOGUE": "声学像对话", "SINGING": "声学像唱词",
                        "BACKGROUND": "声学像背景"}[acoustic])
    parts = [acoustic_scores(feat)]
    if (text or "").strip():
        parts.append(text_semantic_scores(text, duration))
    for part in parts:
        scores["DIALOGUE"] += part["dialogue"]
        scores["SINGING"] += part["singing"]
        scores["BACKGROUND"] += part["background"]
        reasons += part["reasons"]
    # 双轨证据：二次一致是强证据，伴奏同文是嫌疑
    if vocals_hit:
        scores["DIALOGUE"] += 2.6
        reasons.append("人声轨二次识别一致")
    elif vocals_similarity is not None:
        scores["BACKGROUND"] += 0.6
        scores["SINGING"] += 0.4
    if accomp_hit:
        scores["BACKGROUND"] += 1.8
        scores["SINGING"] += 0.8
        scores["DIALOGUE"] -= 1.2
        reasons.append("伴奏轨也有同一文本")
    # ASR 置信：高置信说明真有人声内容，低置信偏背景/幻听
    if asr_confidence is not None:
        conf = max(0.0, min(1.0, float(asr_confidence)))
        if conf >= 0.75:
            scores["DIALOGUE"] += 1.1
            scores["SINGING"] += 0.5
            reasons.append(f"识别置信高（{conf:.0%}）")
        elif conf <= 0.35:
            scores["BACKGROUND"] += 1.0
            reasons.append(f"识别置信低（{conf:.0%}）")
    # softmax 置信度
    peak = max(scores.values())
    exps = {k: math.exp(v - peak) for k, v in scores.items()}
    total = sum(exps.values()) or 1.0
    probs = {k: round(v / total, 4) for k, v in exps.items()}
    best = max(probs, key=probs.get)
    confidence = probs[best]
    # 两轨都识别出同一文本：分离串音，证据打架进复核；
    # 唯人声轨明显更一致且文本对话口吻强时仍判对话
    if vocals_hit and accomp_hit:
        strong = (vocals_similarity or 0) >= 0.8 and \
            text_semantic_scores(text, duration)["dialogue"] >= 1.6
        if not strong:
            return JudgeResult("UNCERTAIN", 0.5, probs,
                               reasons + ["两轨都有同一文本，串音待确认"])
    if acoustic == "DIALOGUE" and accomp_hit and not vocals_hit:
        return JudgeResult("UNCERTAIN", 0.5, probs,
                           reasons + ["伴奏同文，背景嫌疑待确认"])
    # 自动确认对话：二次一致（伴奏无同文）或置信达标
    if vocals_hit and not accomp_hit and best != "SINGING":
        return JudgeResult("DIALOGUE", max(confidence, 0.78), probs,
                           reasons)
    if best == "DIALOGUE" and confidence >= DIALOGUE_CONFIRM \
            and not accomp_hit:
        return JudgeResult("DIALOGUE", confidence, probs, reasons)
    if confidence >= DECIDE_CONFIDENCE and best != "DIALOGUE":
        return JudgeResult(best, confidence, probs, reasons)
    if best == "DIALOGUE" and confidence >= DECIDE_CONFIDENCE \
            and not accomp_hit:
        return JudgeResult("DIALOGUE", confidence, probs, reasons)
    return JudgeResult("UNCERTAIN", confidence, probs,
                       reasons + ["证据不足进复核"])
