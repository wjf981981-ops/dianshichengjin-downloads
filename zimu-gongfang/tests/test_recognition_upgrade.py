"""人声分离识别、large 推荐、空档对话补识别回归。"""
from pathlib import Path
from types import SimpleNamespace

from app import pipeline
from app.audio_tools import separate_vocals_for_asr
from app.models import JobOptions, Segment
from app.recognition import (coverage_gaps, merge_gap_segments,
                             recognition_params, recommended_model)


def test_song_recommends_large_v3():
    assert recommended_model("medium", True) == "large-v3"
    assert recommended_model("small", True) == "large-v3"
    assert recommended_model("large-v3-turbo", True) == "large-v3-turbo"
    assert recommended_model("medium", False) == "medium"


def test_dialogue_params_more_sensitive_than_song():
    dialogue = recognition_params("dialogue")
    song = recognition_params("song")
    assert dialogue["vad_parameters"]["threshold"] < \
        song["vad_parameters"]["threshold"]
    assert dialogue["no_speech_threshold"] < song["no_speech_threshold"]
    assert dialogue["log_prob_threshold"] < song["log_prob_threshold"]


def test_coverage_gaps_include_first_60_seconds():
    segs = [Segment(60, 62, "唱词"), Segment(70, 72, "对话")]
    assert coverage_gaps(segs, 226.7) == [
        (0.0, 60.0), (62.0, 70.0), (72.0, 226.7)]


def test_merge_gap_segments_recovers_dialogue_without_duplicates():
    existing = [Segment(60, 62, "唱词")]
    found = [Segment(10, 12, "人物对话"), Segment(60.2, 61.8, "重复唱词")]
    merged = merge_gap_segments(existing, found)
    assert [s.text for s in merged] == ["人物对话", "唱词"]


def test_vocal_separation_cache_reused(tmp_path):
    work = tmp_path / "人声分离"
    work.mkdir()
    vocals = work / "人声轨.wav"
    vocals.write_bytes(b"x" * 2048)
    assert separate_vocals_for_asr(
        tmp_path / "v.mp4", work, lambda *_: None) == vocals


def test_pipeline_passes_vocal_separation_and_classify(monkeypatch, tmp_path):
    src = tmp_path / "v.mp4"
    src.write_bytes(b"x")
    info = SimpleNamespace(duration=226.7, has_audio=True, has_video=True,
                           subtitle_codecs=[], subtitle_streams=[],
                           width=640, height=360)
    seen = {}
    monkeypatch.setattr(pipeline, "probe", lambda p: info)
    monkeypatch.setattr(pipeline, "_check_disk", lambda *a: None)

    def fake_transcribe(*args, **kwargs):
        seen.update(kwargs)
        return ([Segment(10, 12, "人物对话", kind="speech",
                         kind_confidence=0.9),
                 Segment(60, 62, "唱词", kind="lyric",
                         kind_confidence=0.9)], "ja")

    monkeypatch.setattr(pipeline, "transcribe", fake_transcribe)
    monkeypatch.setattr(pipeline, "translate_segments", lambda *a, **k: None)

    def fake_render(options, info, segments, lang, srt, runner, log, prog,
                    work_dir=None):
        out = options.output_dir / "v_2K字幕版.mp4"
        out.write_bytes(b"mp4")
        return out

    monkeypatch.setattr(pipeline, "_render_video", fake_render)
    options = JobOptions(source=src, output_dir=tmp_path / "out",
                         targets=["zh"], mode="burn", split_kinds=True)
    outputs = pipeline.run_job(options, pipeline.Runner(),
                               lambda *_: None, lambda *_: None)
    assert seen == {"vocal_separation": True, "classify_kinds": True,
                    "dialogue_only": True}
    assert [p.name for p in outputs] == ["v_2K字幕版.mp4"]
    assert sorted(p.name for p in (tmp_path / "out").iterdir()
                  if p.is_file()) == ["v_2K字幕版.mp4"]
    # 只译对话：歌词进 T2 排除轨，不进字幕段
    assert [s.kind for s in outputs.segments] == ["speech"]
    assert [(s.kind, s.track_id) for s in outputs.excluded_segments] == \
        [("lyric", "T2")]
