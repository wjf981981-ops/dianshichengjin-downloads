from __future__ import annotations

import hashlib
import json
import threading
import time
from pathlib import Path
from typing import Callable

from .models import GOOGLE_CODES, Segment
from .subtitles import clean_text

LogFn = Callable[[str], None]


def _cache_path(work_dir: Path, source_lang: str, target: str) -> Path:
    return work_dir / f"翻译缓存-{source_lang}-{target}.json"


def translate_segments(segments: list[Segment], source_lang: str,
                       targets: list[str], work_dir: Path, log: LogFn,
                       stop_event: threading.Event,
                       progress: Callable[[float], None]) -> None:
    """逐句翻译并缓存；同句重复（副歌）只译一次，中断可续。"""
    todo = [t for t in targets if t != source_lang]
    if not todo:
        return
    try:
        from deep_translator import GoogleTranslator
    except ImportError as exc:
        raise RuntimeError("翻译组件未安装，请先双击「安装并启动.bat」") from exc

    for step, target in enumerate(todo):
        cache_file = _cache_path(work_dir, source_lang, target)
        cache: dict[str, str] = {}
        if cache_file.exists():
            try:
                cache = json.loads(cache_file.read_text(encoding="utf-8"))
            except Exception:
                cache = {}
        translator = GoogleTranslator(
            source=GOOGLE_CODES.get(source_lang, "auto"),
            target=GOOGLE_CODES[target])
        unique = []
        seen = set()
        for seg in segments:
            text = clean_text(seg.text)
            key = hashlib.sha1(text.encode()).hexdigest()
            if text and key not in cache and key not in seen:
                seen.add(key)
                unique.append((key, text))
        log(f"翻译到 {target}：共 {len(unique)} 句待译")
        for i, (key, text) in enumerate(unique):
            if stop_event.is_set():
                cache_file.write_text(json.dumps(cache, ensure_ascii=False),
                                      encoding="utf-8")
                raise RuntimeError("已停止（翻译进度已保存）")
            last_error: Exception | None = None
            for attempt in range(3):
                try:
                    result = translator.translate(text)
                    if not result:
                        raise RuntimeError("空译文")
                    cache[key] = clean_text(result)
                    last_error = None
                    break
                except Exception as exc:  # 网络抖动重试
                    last_error = exc
                    time.sleep(1.5 * (attempt + 1))
            if last_error is not None:
                cache_file.write_text(json.dumps(cache, ensure_ascii=False),
                                      encoding="utf-8")
                raise RuntimeError(
                    f"翻译失败（请检查网络后重试，进度已保存）：{last_error}")
            if i % 20 == 19:
                cache_file.write_text(json.dumps(cache, ensure_ascii=False),
                                      encoding="utf-8")
            progress(0.55 + 0.2 * ((step + (i + 1) / max(1, len(unique)))
                                    / max(1, len(todo))))
        cache_file.write_text(json.dumps(cache, ensure_ascii=False),
                              encoding="utf-8")
        for seg in segments:
            key = hashlib.sha1(clean_text(seg.text).encode()).hexdigest()
            if key in cache:
                seg.translations[target] = cache[key]
        log(f"{target} 翻译完成")
