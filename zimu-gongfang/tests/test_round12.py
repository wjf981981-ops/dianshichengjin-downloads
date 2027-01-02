"""GPT 第十二轮定点回归。

1 T1/T2 重叠对话优先；2 真统一播放同钟；3 项目恢复
源媒体/分离轨/波形/设置；4 后端日志每任务设备/编码/回退。
"""
import json
from pathlib import Path
from types import SimpleNamespace

import numpy as np

from app.backend_log import encoder_backend, format_backend_log, log_backend
from app.playback import (AudioOutput, PlaybackEngine, active_segment,
                          audition_plan)
from app.project_io import (apply_settings, collect_settings, load_project,
                            peaks_from_data, peaks_to_data, save_project)
from app.track_lanes import default_lane_state, toggle_lane


def _stems(tmp):
    v, a = tmp / "vocals.wav", tmp / "accomp.wav"
    v.write_bytes(b"x"); a.write_bytes(b"x")
    return {"vocals": v, "no_vocals": a}


def test_overlap_dialogue_priority_not_both_muted(tmp_path):
    segs = [{"start": 0.0, "end": 4.0, "kind": "speech"},
            {"start": 2.0, "end": 6.0, "kind": "lyric"}]
    state = default_lane_state(); toggle_lane(state, "A2", "muted")
    plan = audition_plan(state, _stems(tmp_path), None, segs)
    by = {p["label"]: p["spans"] for p in plan}
    assert by["对话"] == [(0.0, 4.0)]      # 对话完整保留
    assert by["歌词"] == [(4.0, 6.0)]      # 歌词重叠处静音
    # T2 独奏也不抢对话段
    state = default_lane_state(); toggle_lane(state, "T2", "solo")
    plan = audition_plan(state, _stems(tmp_path), None, segs)
    assert plan[0]["spans"] == [(4.0, 6.0)]


class _FakeProc:
    def poll(self):
        return None

    def terminate(self):
        pass


def test_unified_playback_audio_is_master_clock():
    calls = []
    audio = AudioOutput(
        popen=lambda cmd, **kw: calls.append(cmd) or _FakeProc(),
        find_player=lambda: "ffplay")
    ticks = []
    engine = PlaybackEngine(duration=100, audio=audio,
                            on_tick=lambda p, pl: ticks.append(p))
    engine.attach(Path("v.mp4"))
    engine.position = 10.0
    engine.play()
    assert engine.audio_live and calls[0][0] == "ffplay"
    assert "-ss" in calls[0] and "10.000" in calls[0]
    # 音频位置推进，播放头/帧/字幕共用同一 tick 位置
    audio._started_at -= 2.5
    pos = engine.tick()
    assert abs(pos - 12.5) < 0.05 and ticks[-1] == pos
    segs = [{"start": 12.0, "end": 13.0, "kind": "lyric", "text": "唱"},
            {"start": 12.0, "end": 13.0, "kind": "speech", "text": "说"}]
    assert active_segment(segs, pos)["text"] == "说"
    # 定位重启音频输出到同一位置
    engine.seek(30.0)
    assert "30.000" in calls[-1]
    engine.pause()
    assert not engine.playing and engine.audio.process is None


def test_unified_playback_fallback_reason_not_fake_audio():
    def boom():
        raise FileNotFoundError("ffplay")
    audio = AudioOutput(find_player=boom)
    engine = PlaybackEngine(duration=10, audio=audio)
    engine.attach(Path("v.mp4"))
    engine.play()
    assert not engine.audio_live
    assert "静默时钟" in engine.fallback_reason


def _peaks(n=8000):
    return {"duration": 20.0, "mins": np.full(n, -0.5, np.float32),
            "maxs": np.full(n, 0.5, np.float32),
            "rms": np.full(n, 0.3, np.float32)}


def test_project_restores_source_stems_peaks_settings(tmp_path):
    path = tmp_path / "p.json"
    save_project(
        path, source="D:/视频.mp4",
        segments=[{"id": 0, "start": 0.0, "end": 2.0, "kind": "speech",
                   "text": "对话", "translations": {}}],
        clips=[], lane_state=default_lane_state(), playhead=3.5,
        settings={"model_var": "large-v3", "target_vars": {"zh": True}},
        stems={"vocals": "cache/人声轨.wav",
               "no_vocals": "cache/伴奏轨.wav"},
        peaks=peaks_to_data(_peaks()),
        stem_peaks={"vocals": peaks_to_data(_peaks(100))},
        duration=20.0)
    data = load_project(path)
    assert data["version"] == 2
    assert data["source"] == "D:/视频.mp4" and data["duration"] == 20.0
    assert data["stems"]["vocals"].endswith("人声轨.wav")
    peaks = peaks_from_data(data["peaks"])
    assert peaks["duration"] == 20.0 and len(peaks["mins"]) <= 4000
    assert float(peaks["maxs"].max()) == 0.5
    assert peaks_from_data(data["stem_peaks"]["vocals"]) is not None
    assert data["settings"]["model_var"] == "large-v3"
    # v1 旧项目仍可读
    old = tmp_path / "old.json"
    old.write_text(json.dumps({
        "version": 1, "source": "a.mp4", "segments": [], "clips": [],
        "lane_state": {}, "playhead": 0, "settings": {}}),
        encoding="utf-8")
    assert load_project(old)["stems"] == {}


def test_settings_collect_apply_roundtrip():
    class Var:
        def __init__(self, v):
            self.v = v

        def get(self):
            return self.v

        def set(self, v):
            self.v = v
    obj = SimpleNamespace(model_var=Var("medium"), song_var=Var(False),
                          seg_text_var=Var("不收集"),
                          target_vars={"zh": Var(True), "ko": Var(False)})
    settings = collect_settings(obj)
    assert settings["model_var"] == "medium"
    assert "seg_text_var" not in settings
    obj.model_var.set("large-v3"); obj.target_vars["ko"].set(True)
    apply_settings(obj, settings)
    assert obj.model_var.get() == "medium"
    assert obj.target_vars["ko"].get() is False


def test_backend_log_every_task_fields():
    lines = []
    log_backend(lines.append, "导出视频", *encoder_backend(True))
    log_backend(lines.append, "导出视频", *encoder_backend(False))
    log_backend(lines.append, "声音识别", "CPU", "faster-whisper int8",
                detail="模型=large-v3")
    assert "设备=Intel QSV" in lines[0] and "编码=h264_qsv" in lines[0]
    assert "回退=无" in lines[0]
    assert "设备=CPU" in lines[1] and "编码=libx264" in lines[1]
    assert "回退=QSV" in lines[1]
    assert "后端[声音识别]" in lines[2] and "模型=large-v3" in lines[2]
    # 各任务入口都接了后端日志，不是只写一处
    for name in ("pipeline.py", "video_tools.py", "transcribe.py",
                 "demucs_sep.py", "local_translate.py"):
        text = Path("app", name).read_text(encoding="utf-8")
        assert "log_backend" in text, name
    assert format_backend_log("x", "CPU", "y").startswith("后端[x]")
