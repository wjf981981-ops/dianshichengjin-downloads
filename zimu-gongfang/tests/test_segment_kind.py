import math
import threading

import numpy as np

from app.models import JobOptions, Segment
from app.pipeline import _write_subtitle_files
from app.segment_kind import classify_audio_segments, classify_features
from app.subtitles import write_ass, write_srt
from app.timeline_view import normalize_segments
from app.translate import finish_text, prepare_text, translate_segments

SR = 16000


def _harm(f0, seconds, amp=0.35):
    t = np.arange(int(seconds * SR)) / SR
    return amp * (np.sin(2 * np.pi * f0 * t)
                  + 0.5 * np.sin(4 * np.pi * f0 * t)
                  + 0.25 * np.sin(6 * np.pi * f0 * t))


def _synthetic():
    lyric = np.concatenate([_harm(f, 0.8) for f in (220, 262, 330, 262)])
    rng = np.random.default_rng(1)
    speech = np.concatenate([
        piece for _ in range(24)
        for piece in (_harm(rng.uniform(100, 220), 0.1)
                      * np.hanning(int(0.1 * SR)),
                      np.zeros(int(0.03 * SR)))])
    noise = np.convolve(rng.normal(0, 0.15, SR * 3),
                        np.ones(50) / 50, mode="same") * 3
    audio = np.concatenate([lyric, speech, noise]).astype(np.float32)
    segs = [Segment(0, 3.2, "唱词句"),
            Segment(3.2, 3.2 + len(speech) / SR, "说话句"),
            Segment(3.2 + len(speech) / SR, len(audio) / SR, "背景幻听")]
    return audio, segs


def test_synthetic_lyric_speech_background():
    audio, segs = _synthetic()
    classify_audio_segments(segs, audio, SR)
    assert [s.kind for s in segs] == ["lyric", "speech", "background"]
    assert segs[0].kind_confidence > 0.6
    assert segs[1].kind_confidence > 0.6


def test_low_confidence_uncertain_not_forced():
    feat = {"frames": 20, "voiced_ratio": 0.6, "conf": 0.7,
            "sustained": 0.5, "jitter": 0.8, "silence": 0.2,
            "active": 0.9, "run_seconds": 0.4, "pitch_range": 3.0}
    kind, conf = classify_features(feat, 2.0)
    assert kind == "uncertain" and conf <= 0.55


def test_segment_kind_roundtrip():
    seg = Segment(0, 1, "x", kind="lyric", kind_confidence=0.9)
    back = Segment.from_dict(seg.to_dict())
    assert back.kind == "lyric" and back.kind_confidence == 0.9
    assert Segment.from_dict({"start": 0, "end": 1, "text": "y"}).kind \
        == "uncertain"


def test_prepare_finish_lyric_keeps_rhyme_line():
    assert prepare_text("사랑해요。", "lyric", True) == "사랑해요"
    assert prepare_text("안녕하세요。", "speech", True) == "안녕하세요。"
    assert finish_text("我爱你。", "lyric", True) == "我爱你"
    assert finish_text("你好。", "speech", True) == "你好。"


def test_translate_only_dialogue_lyric_uncertain_skipped(tmp_path, monkeypatch):
    import app.translate as tr

    class FakeLocal:
        def translate_batch(self, texts, src, dst):
            return [f"译:{t}。" for t in texts]

    monkeypatch.setattr(tr, "_local_translator", lambda log: FakeLocal())
    segs = [Segment(0, 2, "歌词。", kind="lyric"),
            Segment(2, 4, "说话。", kind="speech"),
            Segment(4, 6, "背景音", kind="background"),
            Segment(6, 8, "待确认。", kind="uncertain")]
    translate_segments(segs, "ja", ["zh"], tmp_path, lambda *_: None,
                       threading.Event(), lambda *_: None,
                       split_kinds=True)
    assert segs[0].translations == {}                   # T2歌词不译
    assert segs[1].translations["zh"] == "译:说话。。"    # 只译对话
    assert segs[2].translations == {}                   # 背景不译
    assert segs[3].translations == {}                   # R1待确认不译


def test_export_split_filenames_and_background_excluded(tmp_path):
    segs = [Segment(0, 2, "唱", {"zh": "唱译"}, kind="lyric"),
            Segment(2, 4, "说", {"zh": "说译"}, kind="speech"),
            Segment(4, 6, "疑", {"zh": "疑译"}, kind="uncertain"),
            Segment(6, 8, "噪", {"zh": "噪译"}, kind="background")]
    options = JobOptions(source=tmp_path / "v.mp4", output_dir=tmp_path,
                         targets=["zh"], split_kinds=True)
    files = _write_subtitle_files(options, segs, "ja", "v")
    names = sorted(p.name for p in files.values())
    assert "v.中文.唱词.srt" not in names
    assert "v.中文.语音.srt" in names
    assert "v.中文.待确认.srt" not in names
    merged = (tmp_path / "v.中文.srt").read_text(encoding="utf-8-sig")
    assert "噪译" not in merged and "唱译" not in merged
    assert "疑译" not in merged and "说译" in merged


def test_ass_kind_colors_and_background_excluded(tmp_path):
    segs = [Segment(0, 2, "歌", {"zh": "歌词译"}, kind="lyric"),
            Segment(2, 4, "话", {"zh": "说话译"}, kind="speech"),
            Segment(4, 6, "噪", {"zh": "噪译"}, kind="background")]
    out = write_ass(tmp_path / "a.ass", segs, "zh", "ja", 1920, 1080,
                    split_kinds=True)
    text = out.read_text(encoding="utf-8-sig")
    assert "♪ 歌词译" in text and "噪译" not in text
    assert text.count("\\c&H") >= 2  # 唱词/语音不同颜色


def test_timeline_normalize_keeps_kind_drops_background():
    segs = [Segment(0, 2, "唱", kind="lyric"),
            Segment(2, 4, "说", kind="speech"),
            Segment(4, 6, "噪", kind="background")]
    rows = normalize_segments(segs)
    assert [r["kind"] for r in rows] == ["lyric", "speech"]
