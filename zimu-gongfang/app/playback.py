from __future__ import annotations
"""统一播放引擎 + 试听真隔离。

真统一播放（GPT 第十二轮）：实际音频输出（ffplay）是主钟，
播放头/视频帧/当前字幕都由同一 tick 位置驱动，不各走各的；
无 ffplay 时回退静默时钟并在 fallback_reason 写明，不冒充出声。
试听隔离：T1/T2 重叠处对话优先——T1 保留完整对话不静音，
T2 歌词轨重叠处静音，不再双方都静音丢对话。
"""
import subprocess
import tempfile
import time
from pathlib import Path


class AudioOutput:
    """实际音频输出：ffplay 子进程从指定位置出声，位置以它为准。

    启动失败/无 ffplay 返回 False 并记 fallback_reason，调用方
    回退静默时钟但必须能从日志看出没真出声。
    """

    def __init__(self, popen=None, find_player=None):
        self._popen = popen or subprocess.Popen
        self._find = find_player
        self.process = None
        self.source = None
        self._started_at = None   # monotonic 时刻
        self._offset = 0.0        # 启动时媒体位置
        self.rate = 1.0
        self.fallback_reason = ""

    def _player(self):
        if self._find:
            return self._find()
        from .media import find_tool
        return find_tool("ffplay")

    def start(self, source, position: float, rate: float = 1.0) -> bool:
        self.stop()
        if not source:
            self.fallback_reason = "无源媒体，静默时钟"
            return False
        try:
            player = self._player()
        except Exception as exc:
            self.fallback_reason = f"无 ffplay（{exc}），静默时钟"
            return False
        cmd = [str(player), "-nodisp", "-autoexit", "-loglevel", "error",
               "-ss", f"{max(0.0, position):.3f}"]
        if rate != 1.0:
            cmd += ["-af", f"atempo={rate:g}"]
        cmd += ["-i", str(source)]
        try:
            self.process = self._popen(
                cmd, stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL)
        except Exception as exc:
            self.fallback_reason = f"音频输出启动失败（{exc}），静默时钟"
            self.process = None
            return False
        self.source, self._offset, self.rate = source, position, rate
        self._started_at = time.monotonic()
        self.fallback_reason = ""
        return True

    def position(self, now: float | None = None) -> float | None:
        if self.process is None or self._started_at is None:
            return None
        if self.process.poll() is not None:
            return None
        now = time.monotonic() if now is None else now
        return self._offset + (now - self._started_at) * self.rate

    def stop(self) -> None:
        if self.process is not None and self.process.poll() is None:
            self.process.terminate()
        self.process = None
        self._started_at = None


class PlaybackEngine:
    """统一播放主钟：音频输出位置驱动播放头/帧/字幕同 tick。"""

    def __init__(self, duration: float = 0.0, on_tick=None, audio=None):
        self.duration = max(0.0, duration)
        self.position = 0.0
        self.playing = False
        self.rate = 1.0
        self.on_tick = on_tick
        self.audio = audio if audio is not None else AudioOutput()
        self.source = None
        self.audio_live = False   # True=真出声，False=静默时钟回退
        self._last = None

    @property
    def fallback_reason(self) -> str:
        return "" if self.audio_live else self.audio.fallback_reason

    def attach(self, source) -> None:
        if source != self.source:
            self.pause()
            self.source = source

    def play(self) -> None:
        self.audio_live = self.audio.start(
            self.source, self.position, self.rate)
        self.playing = True
        self._last = time.monotonic()

    def pause(self) -> None:
        if self.playing:
            self.tick()
        self.playing = False
        self.audio.stop()
        self.audio_live = False
        self._last = None

    def stop(self) -> None:
        self.playing = False
        self.position = 0.0
        self.audio.stop()
        self.audio_live = False
        self._last = None
        self._emit()

    def seek(self, seconds: float) -> float:
        self.position = max(0.0, min(self.duration or seconds, seconds))
        if self.playing:  # 定位即重启音频输出，帧/字幕跟同一位置
            self.audio_live = self.audio.start(
                self.source, self.position, self.rate)
        self._last = time.monotonic() if self.playing else None
        self._emit()
        return self.position

    def set_duration(self, duration: float) -> None:
        self.duration = max(0.0, duration)
        self.position = min(self.position, self.duration)

    def tick(self, now: float | None = None) -> float:
        if self.playing:
            now = time.monotonic() if now is None else now
            audio_pos = self.audio.position(now) if self.audio_live else None
            if audio_pos is not None:
                self.position = audio_pos  # 音频是主钟
            elif self._last is not None:
                self.position += (now - self._last) * self.rate
            self._last = now
            if self.duration and self.position >= self.duration:
                self.position = self.duration
                self.playing = False
                self.audio.stop()
                self.audio_live = False
            self._emit()
        return self.position

    def _emit(self) -> None:
        if self.on_tick:
            self.on_tick(self.position, self.playing)


def active_segment(segments, position: float):
    """统一播放当前字幕：与播放头同一位置，对话优先于歌词。"""
    hits = [s for s in segments or []
            if float(s["start"]) <= position < float(s["end"])]
    for kind in ("speech", "uncertain", "lyric", "background"):
        for seg in hits:
            if seg.get("kind") == kind:
                return seg
    return hits[0] if hits else None


def isolation_filter(spans: list[tuple[float, float]],
                     start: float, seconds: float) -> str:
    """只保留 spans 内声音的音量表达式（相对试听起点）。

    段外静音：volume=if(between(t,a,b)+...,1,0):eval=frame
    无段则全静音（不拿整轨冒充隔离试听）。
    """
    rel = [(max(0.0, s - start), min(seconds, e - start))
           for s, e in spans if e > start and s < start + seconds]
    rel = [(s, e) for s, e in rel if e > s]
    if not rel:
        return "volume=0"
    cond = "+".join(f"between(t,{s:.3f},{e:.3f})" for s, e in rel)
    return f"volume='if({cond},1,0)':eval=frame"


def merge_spans(spans) -> list[tuple[float, float]]:
    """合并重叠/相邻时间段，输出有序不重叠段。"""
    rows = sorted((float(a), float(b)) for a, b in spans or []
                  if float(b) > float(a))
    out: list[tuple[float, float]] = []
    for a, b in rows:
        if out and a <= out[-1][1]:
            out[-1] = (out[-1][0], max(out[-1][1], b))
        else:
            out.append((a, b))
    return out


def subtract_spans(spans, blockers) -> list[tuple[float, float]]:
    """目标段减去阻挡段：重叠处静音，真正隔离声源。"""
    cuts = merge_spans(blockers)
    out: list[tuple[float, float]] = []
    for a, b in merge_spans(spans):
        pieces = [(a, b)]
        for ca, cb in cuts:
            nxt = []
            for pa, pb in pieces:
                if cb <= pa or ca >= pb:
                    nxt.append((pa, pb))
                    continue
                if ca > pa:
                    nxt.append((pa, min(ca, pb)))
                if cb < pb:
                    nxt.append((max(cb, pa), pb))
            pieces = [(x, y) for x, y in nxt if y > x]
            if not pieces:
                break
        out.extend(pieces)
    return merge_spans(out)


def _clip_value(clip, field, default=None):
    return clip.get(field, default) if isinstance(clip, dict) \
        else getattr(clip, field, default)


def audition_plan(state: dict, stems: dict | None, source,
                  segments, clips=None) -> list[dict]:
    """试听计划：每路 {path,label,spans}，spans=None 表示整轨。

    - A1 原声：独奏才单独听（避免与分离轨叠加）；
    - A2 背景：有正式片段时逐片段听（移动/裁剪/分割/删除都生效），
      无片段数据时才整轨 no_vocals；
    - A3 人声辅助：vocals 整轨，遵守静音/独奏；
    - T1/T2 重叠对话优先（第十二轮）：T1 保留完整对话段，
      只减待确认/背景段，不因歌词重叠静音丢对话；
      T2 歌词减去对话段，重叠处歌词轨静音；
      T1/T2 出声时不再叠加 A3 整轨。
    """
    from .track_lanes import lane_audible
    stems = stems or {}
    vocals, accomp = stems.get("vocals"), stems.get("no_vocals")
    have_stems = bool(vocals and Path(vocals).exists()
                      and accomp and Path(accomp).exists())
    if not have_stems:
        return ([{"path": Path(source), "label": "原声", "spans": None}]
                if source else [])
    if state.get("A1", {}).get("solo"):
        return ([{"path": Path(source), "label": "原声", "spans": None}]
                if source else [])
    plan = []
    if lane_audible(state, "A2"):
        if clips is None:
            plan.append({"path": Path(accomp), "label": "背景音乐",
                         "spans": None})
        else:
            for clip in clips:
                if _clip_value(clip, "muted", False):
                    continue
                start = float(_clip_value(clip, "start", 0.0))
                end = float(_clip_value(clip, "end", 0.0))
                if end <= start:
                    continue
                plan.append({
                    "path": Path(accomp), "label": "背景音乐",
                    "spans": [(start, end)],
                    "clip_start": start, "clip_end": end,
                    "source_start": float(_clip_value(
                        clip, "source_start", start)),
                })
    rows = list(segments or [])
    audible_text = False
    for code, kind, label in (("T1", "speech", "对话"),
                              ("T2", "lyric", "歌词")):
        if not lane_audible(state, code):
            continue
        audible_text = True
        target = [(float(s["start"]), float(s["end"]))
                  for s in rows if s.get("kind") == kind]
        # 对话优先：T1 不被歌词挡；T2 被对话挡（重叠处歌词静音）
        blocker_kinds = (("uncertain", "background") if kind == "speech"
                         else ("speech", "uncertain", "background"))
        blockers = [(float(s["start"]), float(s["end"]))
                    for s in rows if s.get("kind") in blocker_kinds]
        if target or state.get(code, {}).get("solo"):
            plan.append({"path": Path(vocals), "label": label,
                         "spans": subtract_spans(target, blockers)})
    if not audible_text and lane_audible(state, "A3"):
        plan.append({"path": Path(vocals), "label": "人声辅助",
                     "spans": None})
    return plan

def build_isolated_audition(state, stems, source, segments,
                            start: float,
                            seconds: float = 15.0, clips=None) -> Path | None:
    """按计划混试听：隔离路加段外静音滤镜，真隔离不是整轨。"""
    from .media import find_tool
    plan = audition_plan(state, stems, source, segments, clips=clips)
    if not plan:
        return None
    out = Path(tempfile.gettempdir()) / "aifei-audition.wav"
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error"]
    for item in plan:
        if "clip_start" in item:
            audible_from = max(start, item["clip_start"])
            seek = item["source_start"] + audible_from - item["clip_start"]
            length = max(0.0, min(item["clip_end"], start + seconds)
                         - audible_from)
            item["_delay"] = max(0.0, item["clip_start"] - start)
            item["_length"] = length
            cmd += ["-ss", f"{max(0.0, seek):.3f}", "-t",
                    f"{max(0.001, length):.3f}", "-i", str(item["path"])]
        else:
            cmd += ["-ss", f"{max(0.0, start):.3f}", "-t",
                    f"{seconds:.3f}", "-i", str(item["path"])]
    filters, labels = [], []
    for i, item in enumerate(plan):
        if "clip_start" in item:
            if item["_length"] <= 0:
                filters.append(f"[{i}:a]volume=0[iso{i}]")
            else:
                delay_ms = int(round(item["_delay"] * 1000))
                filters.append(
                    f"[{i}:a]atrim=0:{item['_length']:.3f},"
                    f"asetpts=PTS-STARTPTS,adelay={delay_ms}|{delay_ms}"
                    f"[iso{i}]")
            labels.append(f"[iso{i}]")
        elif item["spans"] is None:
            labels.append(f"[{i}:a]")
        else:
            filters.append(
                f"[{i}:a]{isolation_filter(item['spans'], start, seconds)}"
                f"[iso{i}]")
            labels.append(f"[iso{i}]")
    if len(labels) == 1 and not filters:
        cmd += ["-map", "0:a"]
    else:
        mix = "".join(labels)
        filters.append(f"{mix}amix=inputs={len(labels)}:normalize=0[a]")
        cmd += ["-filter_complex", ";".join(filters), "-map", "[a]"]
    cmd += ["-ac", "2", "-ar", "44100", "-c:a", "pcm_s16le", str(out)]
    result = subprocess.run(cmd, capture_output=True, text=True,
                            encoding="utf-8", errors="replace")
    return out if result.returncode == 0 and out.exists() else None
