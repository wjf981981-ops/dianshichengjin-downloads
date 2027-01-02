"""AI 判断层 + 复核全部确认 + 分轨计数一致。"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.ai_judge import direct_dialogue, judge_segment, text_semantic_scores
from app.models import Segment
from app.pipeline import NoDialogueError, _partition_segments
from app.workbench import confirm_all_review, normalize_segments, track_counts


def test_uncertain_secondary_match_auto_dialogue():
    r = judge_segment(text="社長、聞こえますか", duration=2,
                      acoustic_category="UNCERTAIN",
                      vocals_similarity=0.8, accompaniment_similarity=0.1,
                      asr_confidence=0.8, vad_prob=0.9,
                      avg_logprob=-0.3, no_speech_prob=0.1)
    assert r.category == "DIALOGUE" and r.confidence >= 0.78
    assert "直译" in r.reason_text


def test_dialogue_confidence_threshold_auto_confirm():
    r = judge_segment(text="你听见了吗快走", duration=2,
                      acoustic_category="UNCERTAIN", asr_confidence=0.92)
    assert r.category == "DIALOGUE" and r.confidence >= 0.62


def test_lyric_semantics_not_dialogue():
    # GPT：唱词须强证据才 T2，歌词意象 alone 不够，达标直译
    r = judge_segment(text="愛の夢を歌う星空", duration=4,
                      acoustic_category="UNCERTAIN", asr_confidence=0.9,
                      vad_prob=0.9, avg_logprob=-0.3, no_speech_prob=0.1)
    assert r.category == "DIALOGUE"
    feat = {"frames": 40, "voiced_ratio": 0.8, "sustained": 0.8,
            "jitter": 0.1, "silence": 0.0, "active": 0.9,
            "run_seconds": 1.6, "conf": 0.9}
    r = judge_segment(text="愛の夢を歌う星空", duration=4,
                      acoustic_category="UNCERTAIN", feat=feat,
                      vad_prob=0.9, avg_logprob=-0.3, no_speech_prob=0.1)
    assert r.category == "SINGING"
    strong = judge_segment(text="歌の歌詞です", duration=3,
                           acoustic_category="SINGING",
                           acoustic_confidence=0.85,
                           vocals_similarity=0.9)
    assert strong.category == "SINGING"  # 二次一致不翻强唱词


def test_background_only_in_accompaniment():
    # GPT：双轨不作门槛，达标段伴奏同文也直译；指标不达标才背景
    r = judge_segment(text="背景の歌声です", duration=2,
                      acoustic_category="UNCERTAIN",
                      vocals_similarity=0.1, accompaniment_similarity=0.9,
                      vad_prob=0.9, avg_logprob=-0.3, no_speech_prob=0.1)
    assert r.category == "DIALOGUE"
    r = judge_segment(text="背景の歌声です", duration=2,
                      acoustic_category="UNCERTAIN",
                      vocals_similarity=0.1, accompaniment_similarity=0.9,
                      vad_prob=0.2, avg_logprob=-1.8, no_speech_prob=0.9,
                      asr_confidence=0.2)
    assert r.category == "BACKGROUND"


def test_weak_evidence_stays_uncertain():
    r = judge_segment(text="あいまいな声です", duration=2,
                      acoustic_category="UNCERTAIN",
                      vocals_similarity=0.1, accompaniment_similarity=0.1,
                      asr_confidence=0.5, vad_prob=0.3,
                      avg_logprob=-1.5, no_speech_prob=0.8)
    assert r.category == "UNCERTAIN"
    assert set(r.scores) == {"DIALOGUE", "SINGING", "BACKGROUND"}


def test_acoustic_features_drive_judge():
    speech_feat = {"frames": 20, "voiced_ratio": 0.6, "sustained": 0.2,
                   "jitter": 1.4, "silence": 0.3, "active": 0.8,
                   "run_seconds": 0.2, "conf": 0.8}
    r = judge_segment(text="次の場面です", duration=2,
                      acoustic_category="UNCERTAIN", feat=speech_feat,
                      asr_confidence=0.8)
    assert r.category == "DIALOGUE"
    sing_feat = dict(speech_feat, sustained=0.9, jitter=0.1,
                     silence=0.0, run_seconds=1.8)
    r = judge_segment(text="永遠の愛を", duration=3,
                      acoustic_category="UNCERTAIN", feat=sing_feat,
                      asr_confidence=0.8)
    assert r.category == "SINGING"


def test_text_semantic_scores_dialogue_vs_lyric():
    d = text_semantic_scores("社長、聞こえますか", 2)
    s = text_semantic_scores("愛の夢と星空", 4)
    assert d["dialogue"] > d["singing"]
    assert s["singing"] > s["dialogue"]


def test_confirm_all_review_and_track_counts():
    rows = normalize_segments([
        Segment(0, 1, "对话", kind="speech"),
        Segment(1, 2, "唱词", kind="lyric"),
        Segment(2, 3, "待定一", kind="uncertain"),
        Segment(3, 4, "待定二", kind="uncertain"),
        Segment(4, 5, "背景", kind="background"),
    ], include_background=True)
    assert track_counts(rows) == {"T1": 1, "T2": 1, "R1": 2, "A2": 1}
    assert confirm_all_review(rows) == 2
    assert track_counts(rows) == {"T1": 3, "T2": 1, "R1": 0, "A2": 1}
    assert all(r["track_id"] == "T1" and r["export_enabled"]
               for r in rows if r["kind"] == "speech")


def test_normalize_ignores_stale_track_id():
    rows = normalize_segments([{
        "start": 0, "end": 1, "text": "x", "kind": "speech",
        "track_id": "R1", "classification": "UNCERTAIN"}])
    assert rows[0]["track_id"] == "T1"
    assert rows[0]["classification"] == "DIALOGUE"


def test_no_dialogue_error_carries_track_outputs():
    segs = [Segment(0, 1, "待定", kind="uncertain"),
            Segment(1, 2, "唱词", kind="lyric")]
    usable, review, excluded = _partition_segments(segs, "dialogue")
    assert usable == [] and len(review) == 1 and len(excluded) == 1
    err = NoDialogueError("没有确认对话", outputs=review)
    assert err.outputs == review


def test_gpt_direct_thresholds_boundary():
    base = dict(text="聞こえますか", duration=2,
                acoustic_category="UNCERTAIN")
    ok = judge_segment(**base, vad_prob=0.5, avg_logprob=-1.0,
                       no_speech_prob=0.65)
    assert ok.category == "DIALOGUE"  # 边界值达标直译
    for kw in (dict(vad_prob=0.49, avg_logprob=-0.3, no_speech_prob=0.1),
               dict(vad_prob=0.9, avg_logprob=-1.01, no_speech_prob=0.1),
               dict(vad_prob=0.9, avg_logprob=-0.3, no_speech_prob=0.66)):
        r = judge_segment(**base, asr_confidence=0.3, **kw)
        assert r.category != "DIALOGUE" or r.confidence < 0.82
    hall = judge_segment(text="ご視聴ありがとうございました", duration=2,
                         vad_prob=0.9, avg_logprob=-0.2,
                         no_speech_prob=0.05)
    assert hall.category == "BACKGROUND"  # 幻听不直译


def test_singing_conf_060_074_never_direct_dialogue():
    # GPT十四轮P0：SINGING conf 0.60~0.74 不得直译对话，优先 T2
    perfect = dict(vad_prob=0.95, avg_logprob=-0.2, no_speech_prob=0.05)
    for conf in (0.60, 0.65, 0.70, 0.74, 0.75, 0.9):
        assert not direct_dialogue(
            "聞こえますか", **perfect, acoustic_category="SINGING",
            acoustic_confidence=conf)
        r = judge_segment(text="聞こえますか", duration=2,
                          acoustic_category="SINGING",
                          acoustic_confidence=conf,
                          vocals_similarity=0.95, asr_confidence=0.95,
                          **perfect)
        assert r.category == "SINGING", (conf, r)
    # 0.59 未达拦截线，指标齐全达标仍可直译
    r = judge_segment(text="聞こえますか", duration=2,
                      acoustic_category="SINGING", acoustic_confidence=0.59,
                      **perfect)
    assert r.category == "DIALOGUE" and "直译" in r.reason_text


def test_missing_fields_never_direct():
    # GPT十四轮P0：字段缺失不直通
    full = dict(vad_prob=0.95, avg_logprob=-0.2, no_speech_prob=0.05)
    assert direct_dialogue("聞こえますか", **full)
    for missing in full:
        kw = {k: v for k, v in full.items() if k != missing}
        assert not direct_dialogue("聞こえますか", **kw), missing
        r = judge_segment(text="聞こえますか", duration=2,
                          acoustic_category="UNCERTAIN", **kw)
        assert "直译" not in r.reason_text, missing
    assert not direct_dialogue("聞こえますか")
