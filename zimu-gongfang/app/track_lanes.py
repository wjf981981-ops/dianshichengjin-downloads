from __future__ import annotations
"""真分轨：背景音乐 / 歌词 / 对话三条独立轨道的数据与试听。

不是按钮：每条轨有自己的波形数据（Demucs no_vocals / vocals
按段掩码）、自己的段落块、自己的显隐/静音/独奏状态，试听按
状态真实混音。纯函数在此，绘制在 timeline_view。
"""
import subprocess
from pathlib import Path

# GPT 轨道：A1原声 A2背景音乐 A3人声辅助 T1对话 T2歌词 R1复核
TRACK_KIND = {"A2": "background", "T2": "lyric",
              "T1": "speech", "R1": "uncertain"}
KIND_TRACK = {kind: code for code, kind in TRACK_KIND.items()}
# 每轨颜色：背景音乐紫 / 歌词金 / 对话青蓝 / 不确定灰
TRACK_COLORS = {
    "A1": ("#12351f", "#35d05a", "#7ce79b"),
    "A2": ("#2a1e3f", "#9b7ede", "#c9b3f5"),
    "A3": ("#0d3330", "#2ec8b4", "#7fe8da"),
    "T1": ("#0e3442", "#2ea6c8", "#7fd4ee"),
    "T2": ("#4a3a08", "#d4af37", "#f5d67b"),
    "R1": ("#333338", "#9a9aa3", "#c9c9d1"),
}
CONTROL_TRACKS = ("A1", "A2", "A3", "T1", "T2", "R1")
TEXT_TRACKS = ("T1", "T2", "R1")
HIDDEN_H = 20                                # 隐藏后只留轨道头


def default_lane_state() -> dict:
    """每轨独立状态：显隐/静音/独奏/锁定/导出，互不影响。
    T2 歌词、A2 背景、R1 复核默认不导出；T1 对话默认导出。"""
    return {code: {"visible": True, "muted": False, "solo": False,
                   "locked": False,
                   "export_enabled": code in ("A1", "A3", "T1")}
            for code in CONTROL_TRACKS}


def toggle_lane(state: dict, code: str, field: str) -> dict:
    """切换一轨的 visible/muted/solo；独奏互斥（同时只独奏一条）。"""
    if code not in state or field not in (
            "visible", "muted", "solo", "locked", "export_enabled"):
        return state
    if field == "export_enabled" and code in ("T2", "R1"):
        state[code][field] = False  # 歌词/复核只独立显示，永不进翻译导出
        return state
    state[code][field] = not state[code][field]
    if field == "solo" and state[code]["solo"]:
        for other in state:
            if other != code:
                state[other]["solo"] = False
        state[code]["muted"] = False
    if field == "muted" and state[code]["muted"]:
        state[code]["solo"] = False
    return state


def lane_audible(state: dict, code: str) -> bool:
    """试听时该轨是否出声：有独奏只听独奏轨，静音不出声。"""
    if code not in state:
        return True
    if any(s["solo"] for s in state.values()):
        return bool(state[code]["solo"])
    return not state[code]["muted"]


def lane_height(state: dict, code: str, full: int) -> int:
    if code in state and not state[code]["visible"]:
        return HIDDEN_H
    return full


def masked_peaks(peaks: dict | None, segments, kind: str) -> dict | None:
    """把波形掩码到该分类段内：轨上只显示属于这条轨的声音。

    歌词轨只留唱词段的人声波形、对话轨只留对话段，段外压平，
    三条轨波形数据互不相同，不是同一条波形复制三份。
    """
    if not peaks:
        return None
    import numpy as np
    spans = [(float(s["start"]), float(s["end"])) for s in segments or []
             if s.get("kind") == kind and float(s["end"]) > float(s["start"])]
    mins = np.zeros_like(peaks["mins"])
    maxs = np.zeros_like(peaks["maxs"])
    rms = np.zeros_like(peaks["rms"])
    if spans:
        per = peaks["duration"] / max(1, len(mins))
        for start, end in spans:
            i0 = max(0, int(start / per))
            i1 = min(len(mins), max(i0 + 1, int(end / per) + 1))
            mins[i0:i1] = peaks["mins"][i0:i1]
            maxs[i0:i1] = peaks["maxs"][i0:i1]
            rms[i0:i1] = peaks["rms"][i0:i1]
    return {"duration": peaks["duration"], "mins": mins,
            "maxs": maxs, "rms": rms}


def energy_blocks(peaks: dict | None, threshold: float = 0.03,
                  min_seconds: float = 0.8,
                  merge_gap: float = 1.2) -> list[dict]:
    """从伴奏轨波形能量切 A2 候选块。

    能量只是候选证据，不能证明是背景音乐：未过帧特征分类前
    一律 activity/kind=uncertain、文字待确认。
    """
    if not peaks:
        return []
    rms = peaks["rms"]
    if len(rms) == 0:
        return []
    per = peaks["duration"] / len(rms)
    blocks: list[list[float]] = []
    start = None
    for i, level in enumerate(rms):
        if float(level) >= threshold and start is None:
            start = i * per
        elif float(level) < threshold and start is not None:
            blocks.append([start, i * per])
            start = None
    if start is not None:
        blocks.append([start, peaks["duration"]])
    merged: list[list[float]] = []
    for block in blocks:
        if merged and block[0] - merged[-1][1] <= merge_gap:
            merged[-1][1] = block[1]
        else:
            merged.append(block)
    return [{"id": -1 - i, "start": round(s, 3), "end": round(e, 3),
             "kind": "uncertain", "activity": "uncertain",
             "activity_confidence": 0.0,
             "text": "待确认", "source": "", "translation": "",
             "track_id": "A2", "classification": "UNCERTAIN",
             "export_enabled": False,
             "translations": {}, "display_lang": None}
            for i, (s, e) in enumerate(merged) if e - s >= min_seconds]


def play_audition(path: Path) -> None:
    """播放试听 wav：Windows 系统播放器，其他平台 ffplay 后台。"""
    import os
    import sys
    if sys.platform.startswith("win"):
        os.startfile(path)  # noqa: S606 系统默认播放器
        return
    from .media import find_tool
    try:
        player = find_tool("ffplay")
    except Exception:
        return
    subprocess.Popen([player, "-nodisp", "-autoexit", "-loglevel",
                      "error", str(path)],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
