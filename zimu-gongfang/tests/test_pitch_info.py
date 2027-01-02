from app.note_editor import note_name as editor_note_name
from app.pitch_info import (KEY_OPTIONS, cents_deviation,
                            current_pitch_text, key_pitch_classes,
                            note_name, parse_key_option, pitch_at,
                            summarize_pitch)
from app.tutorial import TUNE_STEPS


def test_note_name_and_cents():
    assert note_name(60) == "C4"
    assert note_name(62) == "D4"
    assert editor_note_name(69) == "A4"
    assert cents_deviation(60.4) == 40
    assert cents_deviation(59.75) == -25
    assert cents_deviation(60.4, 62) == -160


def test_key_options_24_plus_auto():
    assert len(KEY_OPTIONS) == 25
    assert KEY_OPTIONS[0] == "自动检测"
    assert parse_key_option("自动检测") == ("自动", False)
    assert parse_key_option("C大调") == ("C", False)
    assert parse_key_option("C#小调") == ("C#", True)
    assert key_pitch_classes("C", False) == {0, 2, 4, 5, 7, 9, 11}
    assert key_pitch_classes("A", True) == {9, 11, 0, 2, 4, 5, 7}


def test_summary_and_current_pitch():
    notes = [(i * 0.5, i * 0.5 + 0.5, float(m))
             for i, m in enumerate([60, 62, 64, 65, 67, 69, 71, 72] * 3)]
    summary = summarize_pitch(notes)
    assert summary.key == "C" and not summary.minor
    # C大调与A小调同音集，置信度封顶不假装确定，可手动改原调
    assert summary.confidence == 0.35
    assert summary.range_text == "音域：C4–C5"
    assert pitch_at([(0.0, 1.0, 60.4), (1.0, 2.0, 0)], 0.5) == 60.4
    assert pitch_at([(0.0, 1.0, 60.4)], 1.5) is None
    assert current_pitch_text([(0.0, 1.0, 60.4)], 0.5) == \
        "当前音：C4（+40 音分）"
    assert current_pitch_text([], 0.0) == "当前音：—"


def test_tutorial_covers_three_ways():
    text = " ".join(title + body for title, body in TUNE_STEPS)
    assert "自动修准（锁原调）" in text
    assert "上下拖音符块" in text
    assert "修正强度" in text and "50%" in text
    assert "原调" in text
