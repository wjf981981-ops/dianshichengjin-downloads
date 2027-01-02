"""GPT 识别管线回归：VAD 审计 / 四分类 / 原文闸门 / 参数 / 双轨缓存。

本地无 pytest 时可直接跑：python3 tests/test_dialogue_pipeline.py
"""
import sys
import tempfile
import threading
from pathlib import Path
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import numpy as np

from app import transcribe as tr
from app.audio_tools import separate_stems_for_asr, separate_vocals_for_asr
from app.models import Segment, SegmentList, normalize_category
from app.recognition import (apply_source_gate, correct_source_text,
                             gate_issues, recognition_params,
                             recommended_model, split_dialogue_segments)
from app.segment_kind import fuse_evidence
from app.vad_audit import (DEFAULT_PARAMS, audit_coverage, detect_activity,
                           energy_vad_intervals, merge_intervals,
                           postprocess_intervals, uncovered_intervals)

SR = 16000


# ---- VAD 审计 ----

def test_vad_params_gpt_values():
    assert DEFAULT_PARAMS.threshold == 0.4
    assert DEFAULT_PARAMS.min_speech_ms == 150
    assert DEFAULT_PARAMS.min_silence_ms == 400
    assert DEFAULT_PARAMS.speech_pad_ms == 300


def test_merge_and_postprocess_intervals():
    assert merge_intervals([(5, 6), (0, 2), (1.5, 3)]) == [(0, 3), (5, 6)]
    # 间隔 300ms < min_silence 400ms 合并；50ms 短活动丢弃；两端 pad 300ms
    out = postprocess_intervals([(1.0, 2.0), (2.3, 3.0), (5.0, 5.05)],
                                duration=10.0)
    assert len(out) == 1
    assert abs(out[0][0] - 0.7) < 1e-9 and abs(out[0][1] - 3.3) < 1e-9


def test_energy_vad_finds_bursts_not_silence():
    audio = np.zeros(SR * 6, dtype=np.float32)
    t = np.arange(SR) / SR
    audio[SR:2 * SR] = 0.4 * np.sin(2 * np.pi * 200 * t)
    audio[4 * SR:5 * SR] = 0.4 * np.sin(2 * np.pi * 200 * t)
    rows = energy_vad_intervals(audio, SR)
    assert len(rows) == 2
    assert rows[0][0] < 1.0 < rows[0][1] and rows[1][0] < 4.5 < rows[1][1]
    assert energy_vad_intervals(np.zeros(SR, dtype=np.float32), SR) == []


def test_uncovered_intervals_partial_coverage():
    activity = [(0.0, 10.0), (20.0, 25.0)]
    segs = [Segment(2, 6, "有字幕"), Segment(20, 25, "全覆盖")]
    assert uncovered_intervals(activity, segs) == [(0.0, 2.0), (6.0, 10.0)]
    report = audit_coverage(activity, segs)
    assert report["uncovered_seconds"] == 6.0
    assert 0 < report["coverage_ratio"] < 1
    # 露出不足 0.4 秒不进补漏清单
    assert uncovered_intervals([(0.0, 2.2)], [Segment(0, 2, "x")]) == []


def test_detect_activity_energy_fallback_logs():
    import app.vad_audit as va
    original = va._ENGINES

    def boom(audio, params):
        raise ImportError("no silero")

    va._ENGINES = (("silero-vad", boom), ("faster-whisper-silero", boom))
    logs = []
    try:
        audio = np.zeros(SR * 3, dtype=np.float32)
        audio[SR:2 * SR] = 0.4
        rows, engine = detect_activity(audio, log=logs.append)
    finally:
        va._ENGINES = original
    assert engine == "energy" and rows
    assert any("能量 VAD 兜底" in line for line in logs)


# ---- 双轨分离缓存 ----

def test_separate_stems_cache_both_tracks(tmp_path=None):
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp) / "人声分离"
        work.mkdir()
        (work / "人声轨.wav").write_bytes(b"x" * 2048)
        (work / "伴奏轨.wav").write_bytes(b"y" * 2048)
        stems = separate_stems_for_asr(Path(tmp) / "v.mp4", work,
                                       lambda *_: None)
        assert stems["vocals"].name == "人声轨.wav"
        assert stems["no_vocals"].name == "伴奏轨.wav"
        assert separate_vocals_for_asr(Path(tmp) / "v.mp4", work,
                                       lambda *_: None) == stems["vocals"]


def test_separate_vocals_legacy_cache_only_vocals():
    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp) / "人声分离"
        work.mkdir()
        vocals = work / "人声轨.wav"
        vocals.write_bytes(b"x" * 2048)
        assert separate_vocals_for_asr(Path(tmp) / "v.mp4", work,
                                       lambda *_: None) == vocals


# ---- 参数 / 模型 ----

def test_recognition_params_beam5_all_profiles():
    for profile in ("dialogue", "dialogue_loose", "song", "speech"):
        assert recognition_params(profile)["beam_size"] == 5


def test_recommended_model_dialogue_only_large_v3():
    assert recommended_model("medium", False, dialogue_only=True) \
        == "large-v3"
    assert recommended_model("medium", False) == "medium"
    assert recommended_model("large-v3-turbo", True, True) \
        == "large-v3-turbo"


def test_run_recognition_fixed_params():
    seen = {}

    class FakeModel:
        def transcribe(self, audio, **kwargs):
            seen.update(kwargs)
            word = SimpleNamespace(start=0.0, end=1.0, word="こんにちは")
            item = SimpleNamespace(
                text="こんにちは", start=0.0, end=1.0, words=[word],
                no_speech_prob=0.1, avg_logprob=-0.3,
                compression_ratio=1.0)
            return [item], SimpleNamespace(language="ja")

    pieces, lang, _ = tr._run_recognition(
        FakeModel(), None, 10.0, "ja", "dialogue", threading.Event())
    assert seen["language"] == "ja"
    assert seen["beam_size"] == 5
    assert seen["condition_on_previous_text"] is False
    assert seen["word_timestamps"] is True
    assert lang == "ja" and pieces[0].start == 10.0
    assert pieces[0].source == "mix"


# ---- 四分类 ----

def test_segment_category_kind_sync():
    seg = Segment(0, 1, "x", kind="lyric")
    assert seg.category == "SINGING"
    seg.category = "DIALOGUE"
    assert seg.kind == "speech"
    seg.kind = "background"
    assert seg.category == "BACKGROUND"
    back = Segment.from_dict(seg.to_dict())
    assert back.category == "BACKGROUND" and back.kind == "background"
    old = Segment.from_dict({"start": 0, "end": 1, "text": "y",
                             "kind": "speech"})
    assert old.category == "DIALOGUE"
    assert normalize_category("uncertain") == "UNCERTAIN"
    assert normalize_category("乱写") == "UNCERTAIN"


def test_fuse_evidence_rules():
    # 只在伴奏出现、人声没有 -> 背景嫌疑
    assert fuse_evidence("uncertain", 0.1, 0.9)[0] == "BACKGROUND"
    assert fuse_evidence("speech", 0.1, 0.9)[0] == "BACKGROUND"
    # 待确认二次一致自动确认对话（修对话0句）
    assert fuse_evidence("uncertain", 0.8, 0.1)[0] == "DIALOGUE"
    # 两轨都有 -> 串音待确认
    assert fuse_evidence("uncertain", 0.8, 0.9)[0] == "UNCERTAIN"
    assert fuse_evidence("speech", None, 0.9)[0] == "UNCERTAIN"
    # 声学强唱词不被对照翻案；背景+人声二次一致自动确认对话
    assert fuse_evidence("lyric", 0.9, 0.9)[0] == "SINGING"
    assert fuse_evidence("background", 0.9, 0.1)[0] == "DIALOGUE"
    assert fuse_evidence("background", 0.1, 0.9)[0] == "BACKGROUND"
    assert fuse_evidence("speech", None, 0.1)[0] == "DIALOGUE"
    assert fuse_evidence("uncertain", 0.1, 0.1)[0] == "UNCERTAIN"


def test_split_dialogue_segments_review_list():
    segs = [Segment(0, 1, "对话", category="DIALOGUE"),
            Segment(1, 2, "唱词", category="SINGING"),
            Segment(2, 3, "背景", category="BACKGROUND"),
            Segment(3, 4, "待定", category="UNCERTAIN")]
    kept, review, dropped = split_dialogue_segments(segs)
    assert [s.text for s in kept] == ["对话"]
    assert [s.text for s in review] == ["待定"]
    assert dropped == {"SINGING": 1, "BACKGROUND": 1, "UNCERTAIN": 1}
    wrapped = SegmentList(kept, review, segs, {"k": 1})
    assert isinstance(wrapped, list) and wrapped.review_segments == review
    assert wrapped.all_segments == segs and wrapped.audit == {"k": 1}


# ---- 原文校正闸门 ----

def test_gate_issues_each_kind():
    assert "empty" in gate_issues(Segment(0, 1, "  。"), "ja")
    assert "hallucination_phrase" in gate_issues(
        Segment(0, 2, "ご視聴ありがとうございました"), "ja")
    assert "repetition" in gate_issues(
        Segment(0, 5, "あ" * 40), "ja")
    assert "language_mismatch" in gate_issues(
        Segment(0, 2, "안녕하세요 반갑습니다"), "ja")
    assert "language_mismatch" in gate_issues(
        Segment(0, 2, "こんにちは世界です"), "ko")
    assert "duration_too_short" in gate_issues(
        Segment(0, 0.1, "こんにちは"), "ja")
    assert "duration_too_long" in gate_issues(
        Segment(0, 20, "こんにちは"), "ja")
    assert "text_too_dense" in gate_issues(
        Segment(0, 1, "これはとても長い文章で一秒では言えません絶対に"), "ja")
    assert "duplicate_of_previous" in gate_issues(
        Segment(2, 4, "同じ台詞です"), "ja", "同じ台詞です", 1.5)
    # 隔很久再说一遍是真对话，不拦
    assert gate_issues(Segment(60, 62, "同じ台詞です"), "ja",
                       "同じ台詞です", 1.5) == []
    # 汉字为主的日语短句不误伤
    assert gate_issues(Segment(0, 2, "社長、会議です"), "ja") == []


def test_correct_and_apply_gate():
    assert correct_source_text("  我爱你我爱你我爱你我爱你  ") \
        == "我爱你我爱你"
    good = Segment(0, 2, "こんにちは、元気ですか", category="DIALOGUE")
    bad = Segment(3, 5, "ご視聴ありがとうございました",
                  category="DIALOGUE")
    passed, held = apply_source_gate([good, bad], "ja")
    assert passed == [good] and held == [bad]
    # 感谢观看属片尾声明/感谢类：改 BACKGROUND 直接剔除，不进复核
    assert bad.category == "BACKGROUND" and "片尾声明" in bad.review_reason


# ---- 全管线（假模型） ----

def _item(start, end, text):
    return SimpleNamespace(
        text=text, start=start, end=end,
        words=[SimpleNamespace(start=start, end=end, word=text)],
        no_speech_prob=0.1, avg_logprob=-0.3, compression_ratio=1.0)


def test_transcribe_dialogue_pipeline_end_to_end():
    calls = []

    class FakeModel:
        def __init__(self, *args, **kwargs):
            pass

        def transcribe(self, audio, **kwargs):
            calls.append(dict(kwargs))
            name, start = audio  # (源文件名, 窗口起点)
            if name == "movie.mp4" and start == 0:
                items = [_item(1, 3, "こんにちは元気ですか"),
                         _item(5, 8, "歌の歌詞です"),
                         _item(10, 12, "社長、聞こえますか"),
                         _item(15, 17, "背景の歌声です"),
                         _item(20, 22, "あいまいな声です")]
            elif name == "movie.mp4":
                items = [_item(1, 3, "次の場面です"),
                         _item(5, 7, "안녕하세요 반갑습니다")]
            elif name == "人声轨.wav" and 39 < start < 41:
                items = [_item(1, 3, "補漏の対話です")]  # 窗口内相对时间
            elif name == "人声轨.wav" and start == 0:
                items = [_item(10, 12, "社長、聞こえますか")]
            elif name == "伴奏轨.wav" and start == 0:
                items = [_item(15, 17, "背景の歌声です")]
            else:
                items = [_item(start, start + 1, "全然違う音です")]
            return items, SimpleNamespace(language="ja")

    fake_fw = SimpleNamespace(WhisperModel=FakeModel)
    saved = {name: getattr(tr, name) for name in
             ("extract_chunk", "load_wav_array", "activity_intervals_source")}
    import app.perf as perf
    saved_model = perf.get_whisper_model
    import app.audio_tools as at
    import app.segment_kind as sk
    saved_stems = at.separate_stems_for_asr
    saved_classify = sk.classify_source_segments
    kinds = {"こんにちは元気ですか": "DIALOGUE", "歌の歌詞です": "SINGING",
             "次の場面です": "DIALOGUE", "補漏の対話です": "DIALOGUE",
             "안녕하세요 반갑습니다": "DIALOGUE"}
    try:
        sys.modules["faster_whisper"] = fake_fw
        tr.extract_chunk = lambda src, start, length, out: \
            out.write_text(f"{src.name}|{start}", encoding="utf-8")
        tr.load_wav_array = lambda path: (
            path.read_text(encoding="utf-8").split("|")[0],
            float(path.read_text(encoding="utf-8").split("|")[1]))
        perf.get_whisper_model = lambda name, log: FakeModel()
        tr.activity_intervals_source = lambda *a, **k: (
            [(0.0, 25.0), (31.0, 37.0), (40.0, 45.0)], "energy")
        at.separate_stems_for_asr = lambda src, work, log, stop=None: {
            "vocals": work / "人声轨.wav",
            "no_vocals": work / "伴奏轨.wav"}
        def fake_classify(src, segs, log=None):
            from app.ai_judge import judge_segment
            for s in segs:
                acoustic = kinds.get(s.text, "UNCERTAIN")
                r = judge_segment(
                    text=s.text, duration=s.end - s.start,
                    acoustic_category=acoustic, acoustic_confidence=0.8,
                    asr_confidence=s.asr_confidence, vad_prob=s.vad_prob,
                    avg_logprob=s.avg_logprob,
                    no_speech_prob=s.no_speech_prob)
                s.set_category(r.category, r.confidence, r.reason_text)
            return segs
        sk.classify_source_segments = fake_classify
        with tempfile.TemporaryDirectory() as tmp:
            work = Path(tmp)
            (work / "人声分离").mkdir()
            logs = []
            segments, lang = tr.transcribe(
                work / "movie.mp4", 60.0, work, "medium", "auto", True,
                logs.append, threading.Event(), lambda *_: None,
                vocal_separation=True, classify_kinds=True,
                dialogue_only=True)
    finally:
        sys.modules.pop("faster_whisper", None)
        for name, fn in saved.items():
            setattr(tr, name, fn)
        perf.get_whisper_model = saved_model
        at.separate_stems_for_asr = saved_stems
        sk.classify_source_segments = saved_classify

    assert lang == "ja"
    kept = [s.text for s in segments]
    # GPT 直译：达标段全判对话（双轨不作门槛），强唱才剔除
    assert kept == ["こんにちは元気ですか", "社長、聞こえますか",
                    "背景の歌声です", "あいまいな声です",
                    "次の場面です", "안녕하세요 반갑습니다",
                    "補漏の対話です"], kept
    review = [s.text for s in segments.review_segments]
    assert review == []
    assert all(s.category == "DIALOGUE" for s in segments)
    assert segments.audit["category_counts"]["SINGING"] == 1
    assert segments.audit["category_counts"]["BACKGROUND"] == 0
    assert segments.audit["vad_engine"] == "energy"
    # auto 先探测（language=None）后锁定 ja；参数固定
    assert calls[0]["language"] is None
    assert all(c["language"] == "ja" for c in calls[1:])
    assert all(c["beam_size"] == 5
               and c["condition_on_previous_text"] is False
               and c["word_timestamps"] is True for c in calls)
    assert any("VAD 覆盖审计" in line for line in logs)
    assert any("UNCERTAIN" in line and "复核" in line for line in logs)


if __name__ == "__main__":
    tests = [(name, fn) for name, fn in sorted(globals().items())
              if name.startswith("test_") and callable(fn)]
    failed = 0
    for name, fn in tests:
        try:
            fn()
            print(f"PASS {name}")
        except Exception as exc:
            failed += 1
            print(f"FAIL {name}: {exc!r}")
    print(f"{len(tests) - failed}/{len(tests)} passed")
    raise SystemExit(1 if failed else 0)
