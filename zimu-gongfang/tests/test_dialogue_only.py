from app.models import JobOptions, Segment
from app.recognition import filter_dialogue_only, text_similarity
from pathlib import Path


def seg(kind, text="テスト"):
    s = Segment(0.0, 2.0, text)
    s.kind = kind
    return s


def test_default_scope_dialogue():
    o = JobOptions(source=Path("a.mp4"), output_dir=Path("."), targets=["zh"])
    assert o.translate_scope == "dialogue"


def test_filter_drops_lyric_background():
    kept, dropped = filter_dialogue_only(
        [seg("speech"), seg("lyric"), seg("background")])
    assert len(kept) == 1 and dropped["lyric"] == 1
    assert dropped["background"] == 1


def test_uncertain_never_auto_upgraded_by_similarity():
    # R10 人工复核闸门：复核文本再像也不自动变对话
    a = seg("uncertain", "社長ニトロ切れかよ")
    b = seg("uncertain", "歌詞っぽい何か")
    kept, dropped = filter_dialogue_only(
        [a, b], {id(a): "社長、ニトロ切れかよ", id(b): "全然違う音"})
    assert kept == [] and a.kind == "uncertain"
    assert dropped["uncertain"] == 2


def test_similarity():
    assert text_similarity("見せてごらん", "見せてごらんよ") > 0.45
    assert text_similarity("見せてごらん", "abcdef") == 0.0
