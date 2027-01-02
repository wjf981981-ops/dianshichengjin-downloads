"""硬字幕 OCR 探针：无内嵌字幕轨时，抽帧认画面底部烧录字幕。

顺序（pipeline auto 模式）：外挂字幕 → 内嵌文字字幕轨秒抽 →
本探针（硬字幕 OCR）→ 声音识别。探针只在真认出成段字幕时
才接管；认不出/没装 OCR 引擎就如实返回 None 改走声音识别，
绝不拿零星误认冒充字幕。

OCR 引擎按可用性选：rapidocr_onnxruntime（中英日韩）优先，
其次 pytesseract + tesseract 程序。都没有时返回 None 并在日志
明说未装，不假装查过。
"""
from __future__ import annotations

import json
import math
import re
import shutil
import subprocess
import threading
from difflib import SequenceMatcher
from pathlib import Path
from typing import Callable

from .media import MediaInfo, find_tool
from .models import Segment

LogFn = Callable[[str], None]

# 采样点数与接管门槛：采样帧里至少 30% 认出字、至少 3 句不同字幕，
# 才认定是硬字幕视频；否则按无硬字幕处理。
SAMPLE_COUNT = 16
# 快速探针：先抽全片分散的 4 帧（约 16%/41%/66%/91% 处），
# 4 帧成功抽取且全无字就判定无硬字幕直接跳过，不再抽满 16 帧；
# 任一帧认出字才继续抽满做成段判定。
QUICK_PROBE_COUNT = 4
MIN_HIT_RATIO = 0.3
MIN_SEGMENTS = 3
BAND_RATIO = 0.30  # 画面底部 30% 是字幕带

# RapidOCR 引擎单例：构造要加载检测/分类/识别三套 ONNX 模型，
# 每帧新建曾让探针跑到 96 秒。整个进程只建一次、逐帧复用；
# 推理加锁串行，避免多线程共用同一引擎互相踩。
_rapid_ocr = None
_rapid_lock = threading.RLock()  # _ocr_image 持锁调 _get_rapid_ocr 需可重入


def _get_rapid_ocr():
    """懒加载 RapidOCR 单例（进程内只构造一次）。"""
    global _rapid_ocr
    if _rapid_ocr is None:
        with _rapid_lock:
            if _rapid_ocr is None:
                from rapidocr_onnxruntime import RapidOCR
                _rapid_ocr = RapidOCR()
    return _rapid_ocr


def reset_rapid_ocr() -> None:
    """丢弃单例（测试/引擎损坏时下次调用重建）。"""
    global _rapid_ocr
    with _rapid_lock:
        _rapid_ocr = None


def ocr_engine() -> str:
    """返回可用 OCR 引擎名，没有返回空串。"""
    try:
        import rapidocr_onnxruntime  # noqa: F401
        return "rapidocr"
    except Exception:
        pass
    if shutil.which("tesseract"):
        try:
            import pytesseract  # noqa: F401
            return "tesseract"
        except Exception:
            pass
    return ""


def normalize_text(text: str) -> str:
    return re.sub(r"\s+", " ", (text or "")).strip()


def _similar(a: str, b: str) -> bool:
    if not a or not b:
        return False
    return SequenceMatcher(None, a, b).ratio() >= 0.8


def merge_ocr_hits(hits: list[tuple[float, str]],
                   frame_span: float) -> list[Segment]:
    """把逐帧 OCR 结果合并成字幕段：相邻帧同句并一段。

    hits: [(采样时刻秒, 认出的文字)]，空文字表示该帧没字幕。
    每段 end 取最后一帧时刻 + frame_span（采样间隔）。
    """
    segments: list[Segment] = []
    current: Segment | None = None
    last_t = 0.0
    for t, raw in sorted(hits):
        text = normalize_text(raw)
        if text and current is not None and _similar(current.text, text) \
                and t - last_t <= frame_span * 1.6:
            current.end = t + frame_span
            if len(text) > len(current.text):
                current.text = text
        elif text:
            current = Segment(t, t + frame_span, text, kind="speech",
                              kind_confidence=0.9, source="hard-subtitle-ocr")
            segments.append(current)
        else:
            current = None
        last_t = t
    return segments


def _ocr_image(engine: str, image: Path) -> str:
    if engine == "rapidocr":
        with _rapid_lock:
            result, _ = _get_rapid_ocr()(str(image))
        if not result:
            return ""
        # result: [[box, text, score], ...]，按纵坐标排序拼行
        lines = sorted(result, key=lambda r: min(p[1] for p in r[0]))
        return " ".join(str(r[1]) for r in lines if float(r[2]) >= 0.6)
    import pytesseract
    from PIL import Image
    return pytesseract.image_to_string(
        Image.open(image), lang="chi_sim+eng+jpn+kor")


def _sample_band(source: Path, at: float, out: Path) -> bool:
    """抽一帧并裁底部字幕带（放大一倍助 OCR）。"""
    vf = (f"crop=iw:ih*{BAND_RATIO}:0:ih*(1-{BAND_RATIO}),"
          "scale=iw*2:ih*2:flags=lanczos")
    result = subprocess.run(
        [find_tool("ffmpeg"), "-y", "-v", "error", "-ss", f"{at:.2f}",
         "-i", str(source), "-frames:v", "1", "-vf", vf, str(out)],
        capture_output=True, text=True, encoding="utf-8", errors="replace")
    return result.returncode == 0 and out.exists()


def probe_hard_subtitles(source: Path, info: MediaInfo, work_dir: Path,
                         log: LogFn) -> list[Segment] | None:
    """探硬字幕：认出成段字幕返回段列表，否则 None（改走声音识别）。

    结果写项目缓存 硬字幕OCR.json（确定性文件名覆盖，不增殖），
    同一视频二次打开直接读缓存秒出。
    """
    if not info.has_video or info.duration <= 0:
        return None
    cache = work_dir / "硬字幕OCR.json"
    if cache.exists():
        try:
            data = json.loads(cache.read_text(encoding="utf-8"))
            segs = [Segment(float(d["start"]), float(d["end"]), d["text"],
                            kind="speech", kind_confidence=0.9,
                            source="hard-subtitle-ocr")
                    for d in data.get("segments") or []]
            if segs:
                log(f"硬字幕 OCR 缓存命中 {len(segs)} 句，秒出")
                return segs
            return None
        except Exception:
            pass
    engine = ocr_engine()
    if not engine:
        log("没有内嵌字幕轨；硬字幕 OCR 引擎未装（rapidocr/tesseract "
            "都没有），跳过硬字幕探针，改走声音识别")
        return None
    log(f"没有内嵌字幕轨，抽帧查硬字幕（OCR：{engine}）…")
    span = info.duration / SAMPLE_COUNT
    hits: list[tuple[float, str]] = []
    band_dir = work_dir / "硬字幕采样"
    band_dir.mkdir(parents=True, exist_ok=True)
    # 采样顺序：先全片分散的快速探针帧，全无字就快速跳过；
    # 有字才补抽其余帧做成段判定（merge 按时刻排序，顺序不影响结果）。
    quick = [SAMPLE_COUNT * k // QUICK_PROBE_COUNT
             + SAMPLE_COUNT // (QUICK_PROBE_COUNT * 2)
             for k in range(QUICK_PROBE_COUNT)]
    order = quick + [i for i in range(SAMPLE_COUNT) if i not in quick]
    required_hits = math.ceil(SAMPLE_COUNT * MIN_HIT_RATIO)
    sampled_ok = 0  # 成功抽帧并完成 OCR 的帧数（失败帧不算无字）
    for pos, i in enumerate(order):
        at = span * (i + 0.5)
        frame = band_dir / f"band{i:02d}.png"
        text = ""
        if _sample_band(source, at, frame):
            try:
                text = _ocr_image(engine, frame)
                sampled_ok += 1
            except Exception as exc:  # 引擎坏了不拖死主流程
                log(f"硬字幕 OCR 第 {i + 1} 帧失败：{exc}")
        hits.append((at, text))
        hit_count = sum(1 for _, t in hits if normalize_text(t))
        if pos + 1 == QUICK_PROBE_COUNT and hit_count == 0 \
                and sampled_ok == QUICK_PROBE_COUNT:
            log(f"硬字幕快速探针：分散 {QUICK_PROBE_COUNT} 帧全无字，"
                "判定无硬字幕，快速跳过，改走声音识别")
            cache.write_text(json.dumps(
                {"engine": engine, "hits": 0, "accepted": False,
                 "sampled": len(hits), "quick_skip": True,
                 "segments": []}, ensure_ascii=False), encoding="utf-8")
            return None
        if hit_count + (SAMPLE_COUNT - len(hits)) < required_hits:
            log("硬字幕探针：剩余帧全认出也达不到成段门槛，提前结束")
            break
    hit_count = sum(1 for _, t in hits if normalize_text(t))
    segments = merge_ocr_hits(hits, span)
    log(f"硬字幕探针：抽 {len(hits)} 帧认出字 {hit_count} 帧，"
        f"合并 {len(segments)} 句")
    accepted = (hit_count >= required_hits
                and len(segments) >= MIN_SEGMENTS)
    cache.write_text(json.dumps(
        {"engine": engine, "hits": hit_count, "accepted": accepted,
         "sampled": len(hits),
         "segments": [{"start": s.start, "end": s.end, "text": s.text}
                      for s in segments] if accepted else []},
        ensure_ascii=False), encoding="utf-8")
    if not accepted:
        log("没认出成段硬字幕，改走声音识别")
        return None
    log(f"已读取画面硬字幕 {len(segments)} 句（OCR），直接翻译")
    return segments
