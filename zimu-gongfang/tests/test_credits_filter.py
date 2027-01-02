"""片尾声明/感谢类剔除对话：41段复核回归。

真机 v4-p0 的 18 句 DIALOGUE 里 8 句是声明/告别/感谢观看，
修正后只留 10 句真对话；单独 감사합니다/만나요 是真对话不误杀。
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.credits_filter import find_credits_segments, is_credits_phrase
from app.models import Segment
from app.recognition import apply_source_gate


def _seg(start, end, text, category="DIALOGUE"):
    seg = Segment(start, end, text)
    seg.category = category
    return seg


def test_credits_phrase_single():
    assert is_credits_phrase("자막 제공 및 자막 제공 및")
    assert is_credits_phrase("시청해주셔서 감사합니다.")
    assert is_credits_phrase("다음 영상에서")
    assert is_credits_phrase("포함하고 있습니다.")
    assert not is_credits_phrase("감사합니다.")   # 真对话谢谢
    assert not is_credits_phrase("만나요.")       # 单独见面
    assert not is_credits_phrase("かわいいなあ。")


def test_credits_sequence_fragments():
    # 자막 제공 배달의민족 被切四段，前三段 SINGING，족 是 DIALOGUE
    segs = [_seg(60.0, 62.8, "자막 제공", "SINGING"),
            _seg(62.8, 67.04, "배달", "SINGING"),
            _seg(67.04, 71.28, "의민", "SINGING"),
            _seg(71.28, 73.4, "족")]
    hits = find_credits_segments(segs)
    assert id(segs[3]) in hits
    # 광고를 포함하고 있습니다 被切 광/고를/포함하고 있습니다
    segs2 = [_seg(77.3, 80.34, "자막 제공 및 자막 제공 및"),
             _seg(80.34, 83.93, "광"), _seg(83.93, 87.52, "고를"),
             _seg(87.52, 89.98, "포함하고 있습니다.")]
    hits2 = find_credits_segments(segs2)
    assert all(id(s) in hits2 for s in segs2)
    # 다음 영상에서 만나요 两段
    segs3 = [_seg(90.0, 93.18, "다음 영상에서"),
             _seg(93.18, 98.62, "만나요.")]
    assert all(id(s) in find_credits_segments(segs3) for s in segs3)


def test_gate_removes_credits_keeps_dialogue():
    dialogue = [_seg(9.36, 10.76, "9時まで勝負だ姫!"),
                _seg(71.28, 73.4, "족"),
                _seg(90.0, 93.18, "다음 영상에서"),
                _seg(93.18, 98.62, "만나요."),
                _seg(174.23, 175.53, "시청해주셔서 감사합니다."),
                _seg(213.27, 215.91, "かわいいなあ。")]
    context = [_seg(60.0, 62.8, "자막 제공", "SINGING"),
               _seg(62.8, 67.04, "배달", "SINGING"),
               _seg(67.04, 71.28, "의민", "SINGING")] + dialogue
    passed, held = apply_source_gate(dialogue, "ko", context)
    assert [s.text for s in passed] == ["9時まで勝負だ姫!",
                                         "かわいいなあ。"]
    assert len(held) == 4
    assert all(s.category == "BACKGROUND" for s in held)
    assert all("片尾声明" in s.review_reason for s in held)
