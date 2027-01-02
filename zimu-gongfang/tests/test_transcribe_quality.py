from app.models import Segment
from app.transcribe import (compression_ratio, is_hallucination,
                            looks_like_music, postprocess, split_long_segment,
                            split_words, truncate_repetition)


def test_split_words_max_7s_by_pause_and_punct():
    words = []
    t = 0.0
    for i in range(30):
        words.append((t, t + 0.45, f"词{i}"))
        t += 0.5
        if i == 9:
            t += 0.6  # 停顿
    segs = split_words(words, offset=10.0)
    assert len(segs) >= 3
    assert all(s.end - s.start <= 7.0 + 0.5 for s in segs)
    assert segs[0].start == 10.0


def test_split_words_long_no_pause_forced():
    words = [(i * 0.5, i * 0.5 + 0.45, "唱") for i in range(40)]
    segs = split_words(words)
    assert all(s.end - s.start <= 7.0 for s in segs)


def test_truncate_repetition():
    assert truncate_repetition("我爱你我爱你我爱你我爱你") == "我爱你我爱你"
    assert truncate_repetition("我爱你我爱你") == "我爱你我爱你"
    assert truncate_repetition(
        "hello world hello world hello world hello world") == \
        "hello world hello world"


def test_hallucination_thresholds():
    assert is_hallucination("嗯嗯嗯嗯嗯嗯嗯嗯嗯嗯嗯嗯",
                            no_speech_prob=0.9, avg_logprob=-1.1)
    assert not is_hallucination("随便", avg_logprob=-1.8)  # 低logprob不删对话
    assert not is_hallucination("正常对话", no_speech_prob=0.9,
                                avg_logprob=-2.0)
    assert not is_hallucination("唱词置信偏低", no_speech_prob=0.4,
                                avg_logprob=-1.3)
    assert not is_hallucination("正常唱词一句", no_speech_prob=0.2,
                                avg_logprob=-0.4)
    assert compression_ratio("啊" * 100) > 2.6


def test_postprocess_drops_adjacent_duplicate_and_splits():
    segs = [Segment(0, 20, "第一句歌词。第二句歌词。第三句歌词。第四句歌词。"),
            Segment(20.5, 22, "重复幻听"),
            Segment(22.2, 24, "重复幻听")]
    out = postprocess(segs)
    assert all(s.end - s.start <= 7.0 + 0.01 for s in out)
    assert [s.text for s in out].count("重复幻听") == 1


def test_split_long_segment_no_words():
    out = split_long_segment(Segment(0, 21, "长长的一句歌词没有标点一直唱下去啊"))
    assert len(out) >= 3
    assert all(s.end - s.start <= 7.0 + 0.01 for s in out)


def test_looks_like_music():
    import numpy as np
    sr = 16000
    music = (0.3 * np.sin(2 * np.pi * 440 *
                          np.arange(sr * 10) / sr)).astype(np.float32)
    speech = music.copy()
    speech[sr * 2:sr * 4] = 0
    speech[sr * 6:sr * 8] = 0
    assert looks_like_music(music)
    assert not looks_like_music(speech)
