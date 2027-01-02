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



def _save_cache(cache_file, cache) -> None:
    tmp = cache_file.with_suffix(".tmp")
    tmp.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
    tmp.replace(cache_file)


def _cache_path(work_dir: Path, source_lang: str, target: str) -> Path:
    return work_dir / f"翻译缓存-{source_lang}-{target}.json"


_LOCAL = None


def _local_translator(log: LogFn):
    global _LOCAL
    if _LOCAL is None:
        from .local_translate import LocalTranslator
        _LOCAL = LocalTranslator(log)
    return _LOCAL


def prepare_text(text: str, kind: str, split_kinds: bool) -> str:
    """分开翻译的参数差异：唱词保留韵律行（去句末标点、不补句号），
    语音按口语整句。背景段不翻译。"""
    text = clean_text(text)
    if split_kinds and kind == "lyric":
        return text.rstrip("，。！？；,.!?;、…")
    return text


def finish_text(text: str, kind: str, split_kinds: bool) -> str:
    text = clean_text(text)
    if split_kinds and kind == "lyric":
        text = text.rstrip("，。！？；,.!?;、…")
    return text


def translate_segments(segments: list[Segment], source_lang: str,
                       targets: list[str], work_dir: Path, log: LogFn,
                       stop_event: threading.Event,
                       progress: Callable[[float], None],
                       online: bool = False,
                       split_kinds: bool = False) -> None:
    """逐句翻译并缓存；同句重复（副歌）只译一次，中断可续。

    默认严格本地：本地模型没译出的句子直接停止报告，绝不发到网上；
    只有用户明确勾选在线翻译（online=True）才走在线通道。
    split_kinds 时唱词/语音分开译（缓存键带 kind，互不串），
    背景段不翻译，待确认段按语音译但保留待确认标记。
    """
    if split_kinds:
        counts = {k: sum(1 for s in segments if s.kind == k)
                  for k in ("lyric", "speech", "uncertain", "background")}
        log(f"分开翻译：唱词 {counts['lyric']} 段走歌词参数，"
            f"语音 {counts['speech']} 段走口语参数，"
            f"待确认 {counts['uncertain']} 段，"
            f"背景 {counts['background']} 段不翻译")
    todo = [t for t in targets if t != source_lang]
    if not todo:
        return
    GoogleTranslator = MyMemoryTranslator = None
    if online:
        try:
            from deep_translator import (GoogleTranslator,
                                         MyMemoryTranslator)
        except ImportError as exc:
            raise RuntimeError(
                "在线翻译组件未安装，请先双击「安装并启动.bat」") from exc

    for step, target in enumerate(todo):
        cache_file = _cache_path(work_dir, source_lang, target)
        cache: dict[str, str] = {}
        if cache_file.exists():
            try:
                cache = json.loads(cache_file.read_text(encoding="utf-8"))
            except Exception:
                cache = {}
        translator = (GoogleTranslator(
            source=GOOGLE_CODES.get(source_lang, "auto"),
            target=GOOGLE_CODES[target]) if online else None)
        backup = None  # 谷歌限流时自动切备用通道
        unique = []
        seen = set()
        for seg in segments:
            if split_kinds and seg.kind == "background":
                continue  # 背景音不进字幕、不翻译
            kind = seg.kind if split_kinds else ""
            text = prepare_text(seg.text, kind, split_kinds)
            key = hashlib.sha1(f"{kind}|{text}".encode()).hexdigest()
            if text and key not in cache and key not in seen:
                seen.add(key)
                unique.append((key, text, kind))
        log(f"翻译到 {target}：共 {len(unique)} 句待译")
        if unique:
            try:
                from .local_translate import LocalTranslator
                local = _local_translator(log)
                done = local.translate_batch(
                    [text for _, text, _k in unique], source_lang, target)
                for (key, _tx, kind), result in zip(unique, done):
                    if result:
                        cache[key] = finish_text(result, kind, split_kinds)
                unique = [(k, tx, kd) for k, tx, kd in unique
                          if k not in cache]
                if not unique:
                    log(f"{target} 本地模型翻译完成（离线）")
                elif not online:
                    _save_cache(cache_file, cache)
                    missing = "；".join(
                        f"第{i + 1}句「{text[:30]}」"
                        for i, (_k, text, _kd) in enumerate(unique[:10]))
                    raise RuntimeError(
                        f"本地翻译模型有 {len(unique)} 句没译出来，已停止，"
                        f"没有改用在线翻译（字幕文字没有发到网上）：{missing}"
                        + ("…" if len(unique) > 10 else "")
                        + "。如需在线翻译，请勾选「允许在线翻译」后重试")
            except Exception as exc:
                # 不静默回退在线：字幕文字不经用户同意不发到网上
                raise RuntimeError(
                    f"本地翻译模型不可用：{exc}。已停止，未改用在线翻译"
                    "（字幕文字没有发到网上）。请检查网络下载模型后重试"
                ) from exc
        for i, (key, text, kind) in enumerate(unique):
            if stop_event.is_set():
                _save_cache(cache_file, cache)
                raise RuntimeError("已停止（翻译进度已保存）")
            last_error: Exception | None = None
            for attempt in range(6):
                try:
                    result = (backup or translator).translate(text)
                    if not result:
                        raise RuntimeError("空译文")
                    cache[key] = finish_text(result, kind, split_kinds)
                    last_error = None
                    break
                except Exception as exc:  # 限流/网络抖动：退避重试
                    last_error = exc
                    msg = str(exc).lower()
                    if "too many" in msg or "429" in msg or "rate" in msg:
                        if backup is None:
                            try:
                                backup = MyMemoryTranslator(
                                    source=GOOGLE_CODES.get(source_lang, "zh-CN"),
                                    target=GOOGLE_CODES[target])
                                log("谷歌翻译限流，已自动切备用翻译通道")
                                continue
                            except Exception:
                                pass
                        wait = 5 * (attempt + 1)
                        log(f"翻译服务限流，{wait} 秒后自动重试…")
                        time.sleep(wait)
                    else:
                        time.sleep(1.5 * (attempt + 1))
            time.sleep(0.35)  # 谷歌免费翻译限速约 5 次/秒，主动放慢
            if last_error is not None:
                _save_cache(cache_file, cache)
                raise RuntimeError(
                    "翻译失败：网络或翻译服务暂时不可用，进度已保存，稍后点开始可续上")
            if i % 20 == 19:
                _save_cache(cache_file, cache)
            progress(0.55 + 0.2 * ((step + (i + 1) / max(1, len(unique)))
                                    / max(1, len(todo))))
        _save_cache(cache_file, cache)
        for seg in segments:
            if split_kinds and seg.kind == "background":
                continue
            kind = seg.kind if split_kinds else ""
            text = prepare_text(seg.text, kind, split_kinds)
            key = hashlib.sha1(f"{kind}|{text}".encode()).hexdigest()
            if key in cache:
                seg.translations[target] = cache[key]
        log(f"{target} 翻译完成")
