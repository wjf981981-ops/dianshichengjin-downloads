from __future__ import annotations
"""统一播放引擎 + 试听真隔离。

一个引擎管播放头：播放/暂停/定位/倍速，tick 推进并回调界面，
预览、时间轴、波形共用同一播放头，不各走各的。
试听隔离：T1 只听对话段、T2 只听唱词段（按分类裁切静音，
段外音量归零），A3 人声辅助遵守静音/独奏不绕过。
"""
import subprocess
import tempfile
import time
from pathlib import Path


class PlaybackEngine:
    """播放头时钟：状态机 + tick 推进，界面定时调用 tick。"""

    def __init__(self, duration: float = 0.0, on_tick=None):
        self.duration = max(0.0, duration)
        self.position = 0.0
        self.playing = False
        self.rate = 1.0
        self.on_tick = on_tick
        self._last = None

    def play(self) -> None:
        self.playing = True
        self._last = time.monotonic()

    def pause(self) -> None:
        self.tick()
        self.playing = False
        self._last = None

    def stop(self) -> None:
        self.playing = False
        self.position = 0.0
        self._last = None
        self._emit()

    def seek(self, seconds: float) -> float:
        self.position = max(0.0, min(self.duration or seconds, seconds))
        self._last = time.monotonic() if self.playing else None
        self._emit()
        return self.position

    def set_duration(self, duration: float) -> None:
        self.duration = max(0.0, duration)
        self.position = min(self.position, self.duration)

    def tick(self, now: float | None = None) -> float:
        if self.playing:
            now = time.monotonic() if now is None else now
            if self._last is not None:
                self.position += (now - self._last) * self.rate
            self._last = now
            if self.duration and self.position >= self.duration:
                self.position = self.duration
                self.playing = False
            self._emit()
        return self.position

    def _emit(self) -> None:
        if self.on_tick:
            self.on_tick(self.position, self.playing)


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


def audition_plan(state: dict, stems: dict | None, source,
                  segments) -> list[dict]:
    """试听计划：每路 {path,label,spans}，spans=None 表示整轨。

    - A1 原声：独奏才单独听（避免与分离轨叠加）；
    - A2 背景：no_vocals 整轨，遵守静音/独奏；
    - A3 人声辅助：vocals 整轨，遵守静音/独奏（不绕静音）；
    - T1 对话 / T2 歌词：vocals 按分类段隔离，段外静音；
      T1/T2 出声时不再叠加 A3 整轨（否则隔离失效）。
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
        plan.append({"path": Path(accomp), "label": "背景音乐",
                     "spans": None})
    t1 = lane_audible(state, "T1")
    t2 = lane_audible(state, "T2")
    if t1 or t2:
        kinds = (["speech"] if t1 else []) + (["lyric"] if t2 else [])
        spans = [(float(s["start"]), float(s["end"]))
                 for s in segments or [] if s.get("kind") in kinds]
        plan.append({"path": Path(vocals),
                     "label": "对话" if t1 and not t2 else
                     "歌词" if t2 and not t1 else "对话+歌词",
                     "spans": spans})
    elif lane_audible(state, "A3"):
        plan.append({"path": Path(vocals), "label": "人声辅助",
                     "spans": None})
    return plan


def build_isolated_audition(state, stems, source, segments,
                            start: float,
                            seconds: float = 15.0) -> Path | None:
    """按计划混试听：隔离路加段外静音滤镜，真隔离不是整轨。"""
    from .media import find_tool
    plan = audition_plan(state, stems, source, segments)
    if not plan:
        return None
    out = Path(tempfile.gettempdir()) / "aifei-audition.wav"
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error"]
    for item in plan:
        cmd += ["-ss", f"{max(0.0, start):.3f}", "-t",
                f"{seconds:.3f}", "-i", str(item["path"])]
    filters, labels = [], []
    for i, item in enumerate(plan):
        if item["spans"] is None:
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
