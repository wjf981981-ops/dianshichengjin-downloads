from __future__ import annotations

"""片尾声明/感谢类过滤：不是人物对话，不进翻译字幕。

41 段逐段复核（2027-01-02）发现 DIALOGUE 里混入：
- 字幕提供声明碎片：자막 제공 / 배달 / 의민 / 족
  （连读「자막 제공 배달의민족」，单段 족 看不出是声明）；
- 广告声明：자막 제공 및 … 광고를 포함하고 있습니다
  （被切成 광 / 고를 / 포함하고 있습니다. 三段）；
- 片尾告别：다음 영상에서 만나요.（下个视频见）；
- 感谢观看：시청해주셔서 감사합니다.

单段命中声明短语直接剔；碎片靠相邻段连读命中声明句式才剔，
避免把真对话里单独出现的 감사합니다（谢谢）/ 만나요（见面）
误杀。剔除段改 BACKGROUND 进 excluded，不进复核、不翻译。
"""
import re

# 单段即可定性的声明/感谢观看短语（归一化后子串匹配）
CREDITS_PHRASES = (
    "자막제공", "시청해주셔서감사", "시청해주셔서",
    "다음영상에서", "광고를포함", "포함하고있습니다",
    "구독과좋아요", "좋아요와구독",
    "ご視聴ありがとう", "最後までご視聴", "次の動画で",
    "字幕提供", "感谢观看", "谢谢观看", "下期视频见",
    "下个视频见", "本视频包含广告", "包含广告",
    "thankyouforwatching", "thanksforwatching",
    "seeyouinthenextvideo", "subtitlesprovidedby",
    "containsadvertising", "paidpromotion",
)
# 连读才成立的声明句式：相邻段拼接后包含才整组剔
CREDITS_SEQUENCES = (
    "자막제공배달의민족",
    "광고를포함하고있습니다",
    "다음영상에서만나요",
    "시청해주셔서감사합니다",
)
_PUNCT = re.compile(r"[\s，。！？；,.!?;、…·\-—_♪'\"“”‘’()（）\[\]]+")


def normalize_credits_text(text: str) -> str:
    return _PUNCT.sub("", (text or "").lower())


def is_credits_phrase(text: str) -> bool:
    """单段文本是否声明/感谢观看类（真对话谢谢不命中）。"""
    norm = normalize_credits_text(text)
    return bool(norm) and any(p in norm for p in CREDITS_PHRASES)


def find_credits_segments(segments) -> dict:
    """返回 {id(segment): 原因}：单段命中 + 相邻连读命中整组。

    相邻指时间上紧挨（后段起点 - 前段终点 <= 2 秒），窗口最多
    5 段；连读命中时窗口内每段都算声明碎片。只看文本与时间，
    不看原分类——声明碎片被判 SINGING 时也要能给相邻 DIALOGUE
    碎片提供上下文（如 족 前面三段都是 SINGING）。
    """
    ordered = sorted(segments, key=lambda s: s.start)
    norms = [normalize_credits_text(s.text) for s in ordered]
    hits: dict = {}
    for seg, norm in zip(ordered, norms):
        if norm and any(p in norm for p in CREDITS_PHRASES):
            hits[id(seg)] = "片尾声明/感谢类（单段命中）"
    for i in range(len(ordered)):
        joined = ""
        for j in range(i, min(len(ordered), i + 5)):
            if j > i and ordered[j].start - ordered[j - 1].end > 2.0:
                break
            joined += norms[j]
            if any(seq in joined for seq in CREDITS_SEQUENCES):
                for k in range(i, j + 1):
                    hits.setdefault(
                        id(ordered[k]),
                        "片尾声明/感谢类（相邻连读命中）")
                break
    return hits
