from __future__ import annotations

import hashlib
import json
import subprocess
import threading
from pathlib import Path
from typing import Callable

from .media import find_tool
from .models import Segment
from .subtitles import clean_text

LogFn = Callable[[str], None]
CHUNK_SECONDS = 600


def work_dir_for(source: Path, base: Path, params: str = "") -> Path:
    stat = source.stat()
    key = hashlib.sha1(
        f"{source.resolve()}|{stat.st_size}|{stat.st_mtime_ns}|{params}"
        .encode()).hexdigest()[:16]
    folder = base / f".爱飞视频工具缓存-{key}"
    folder.mkdir(parents=True, exist_ok=True)
    return folder


def _extract_chunk(source: Path, start: float, length: float, out: Path) -> None:
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
           "-ss", f"{start:.2f}", "-t", f"{length:.2f}", "-i", str(source),
           "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(out)]
    result = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8",
                            errors="replace")
    if result.returncode != 0 or not out.exists():
        raise RuntimeError(f"抽取音频失败：{result.stderr.strip()[:300]}")


def transcribe(source: Path, duration: float, work_dir: Path, model_name: str,
               source_language: str, song_mode: bool, log: LogFn,
               stop_event: threading.Event,
               progress: Callable[[float], None]) -> tuple[list[Segment], str]:
    """分段识别：20G 文件也不整段载入内存；每段落盘，中断可续。"""
    try:
        from faster_whisper import WhisperModel
    except ImportError as exc:
        raise RuntimeError("识别组件未安装，请先双击「安装并启动.bat」") from exc

    meta_path = work_dir / "识别信息.json"
    detected = source_language
    if detected == "auto" and meta_path.exists():
        try:
            detected = json.loads(meta_path.read_text(encoding="utf-8")).get(
                "language", detected)
        except Exception:
            pass

    log(f"加载识别模型 {model_name}（第一次会自动下载）…")
    model = WhisperModel(model_name, device="cpu", compute_type="int8",
                         cpu_threads=0, num_workers=1)
    segments: list[Segment] = []
    total_chunks = max(1, int((duration + CHUNK_SECONDS - 1) // CHUNK_SECONDS))

    for index in range(total_chunks):
        if stop_event.is_set():
            raise RuntimeError("已停止（进度已保存，下次继续）")
        start = index * CHUNK_SECONDS
        length = min(CHUNK_SECONDS, max(1.0, duration - start))
        cache = work_dir / f"段{index:04d}.json"
        if cache.exists():
            try:
                rows = json.loads(cache.read_text(encoding="utf-8"))
                if not isinstance(rows, list):
                    raise ValueError("缓存结构不对")
                [Segment.from_dict(r) for r in rows]
            except Exception:
                rows = None
            if rows is None:
                cache.unlink(missing_ok=True)
            else:
                segments += [Segment.from_dict(r) for r in rows]
                log(f"第 {index + 1}/{total_chunks} 段已识别，跳过")
                progress((index + 1) / total_chunks * 0.55)
                continue
        wav = work_dir / f"段{index:04d}.wav"
        _extract_chunk(source, start, length, wav)
        language = None if detected == "auto" else detected
        raw, info = model.transcribe(
            str(wav), language=language, beam_size=5,
            vad_filter=not song_mode,
            vad_parameters={"min_silence_duration_ms": 500},
            condition_on_previous_text=False,
            temperature=[0.0, 0.2, 0.4] if song_mode else 0.0,
            no_speech_threshold=0.6 if song_mode else 0.5,
        )
        if detected == "auto":
            detected = info.language or "zh"
            meta_path.write_text(json.dumps({"language": detected},
                                            ensure_ascii=False), encoding="utf-8")
            log(f"检测到原语言：{detected}")
        rows = []
        for item in raw:
            if stop_event.is_set():
                wav.unlink(missing_ok=True)
                raise RuntimeError("已停止（进度已保存，下次继续）")
            text = clean_text(item.text)
            if not text:
                continue
            seg = Segment(start=start + float(item.start),
                          end=start + float(item.end), text=text)
            if seg.end <= seg.start:
                seg.end = seg.start + 0.8
            rows.append(seg.to_dict())
            segments.append(seg)
        tmp_cache = cache.with_suffix(".tmp")
        tmp_cache.write_text(json.dumps(rows, ensure_ascii=False), encoding="utf-8")
        tmp_cache.replace(cache)
        wav.unlink(missing_ok=True)
        log(f"识别完成第 {index + 1}/{total_chunks} 段，累计 {len(segments)} 句")
        progress((index + 1) / total_chunks * 0.55)

    segments.sort(key=lambda s: s.start)
    return segments, (detected if detected != "auto" else "zh")
