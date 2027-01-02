from __future__ import annotations

from dataclasses import dataclass

NOTE_NAMES = ("C", "C#", "D", "D#", "E", "F",
              "F#", "G", "G#", "A", "A#", "B")
MAJOR_STEPS = (0, 2, 4, 5, 7, 9, 11)
MINOR_STEPS = (0, 2, 3, 5, 7, 8, 10)


def note_name(midi: float) -> str:
    """MIDI 音高转音名，如 60 -> C4、62 -> D4。"""
    value = int(round(midi))
    return f"{NOTE_NAMES[value % 12]}{value // 12 - 1}"


def cents_deviation(midi: float, target: float | None = None) -> int:
    """相对目标音（默认最近半音）的偏差音分，正=偏高、负=偏低。"""
    reference = round(midi) if target is None else target
    return int(round((midi - reference) * 100))


def format_cents(cents: int) -> str:
    return f"{cents:+d} 音分"


KEY_OPTIONS = (["自动检测"]
               + [f"{name}大调" for name in NOTE_NAMES]
               + [f"{name}小调" for name in NOTE_NAMES])


def parse_key_option(text: str) -> tuple[str, bool]:
    """「自动检测」-> (自动, False)；「C#小调」-> (C#, True)。"""
    text = (text or "").strip()
    if text in ("", "自动", "自动检测"):
        return "自动", False
    if text.endswith("大调"):
        return text[:-2], False
    if text.endswith("小调"):
        return text[:-2], True
    return text, False


def key_pitch_classes(key: str, minor: bool) -> set[int]:
    root = NOTE_NAMES.index(key)
    steps = MINOR_STEPS if minor else MAJOR_STEPS
    return {(root + step) % 12 for step in steps}


@dataclass(frozen=True)
class PitchSummary:
    key: str
    minor: bool
    confidence: float
    low_midi: float | None
    high_midi: float | None

    @property
    def key_text(self) -> str:
        if self.low_midi is None:
            return "原调：未检测到"
        mode = "小调" if self.minor else "大调"
        return f"原调：{self.key}{mode}（置信度 {self.confidence:.0%}）"

    @property
    def range_text(self) -> str:
        if self.low_midi is None or self.high_midi is None:
            return "音域：—"
        return f"音域：{note_name(self.low_midi)}–{note_name(self.high_midi)}"


def summarize_pitch(notes) -> PitchSummary:
    """notes 为 (start, end, midi) 序列；无声帧 midi=0 自动忽略。"""
    voiced = [(float(s), float(e), float(m)) for s, e, m in notes if m]
    if not voiced:
        return PitchSummary("C", False, 0.0, None, None)
    # 按时长加权：帧序列与音符块（每音一块）都能检测，短样例不归零
    histogram = [0.0] * 12
    for start, end, midi in voiced:
        histogram[int(round(midi)) % 12] += max(0.01, end - start)
    total = sum(histogram)
    scores = []
    for root in range(12):
        for minor, steps in [(False, MAJOR_STEPS), (True, MINOR_STEPS)]:
            score = sum(histogram[(root + step) % 12] for step in steps)
            scores.append((score, NOTE_NAMES[root], minor))
    scores.sort(reverse=True)
    best, second = scores[0], scores[1]
    in_scale = best[0] / total
    margin = (best[0] - second[0]) / total
    # 并列调（如只有 C/E/G 分不清 C/G 大调）置信度封顶，不假装确定
    confidence = max(0.0, min(1.0, (in_scale - 0.6) / 0.4 * 0.7
                              + min(1.0, margin / 0.15) * 0.3))
    if margin < 0.02:
        confidence = min(confidence, 0.35)
    midis = [midi for _s, _e, midi in voiced]
    return PitchSummary(best[1], best[2], round(confidence, 3),
                        min(midis), max(midis))


def pitch_at(notes, when: float) -> float | None:
    """播放头时刻的音高；落在无声段返回 None。"""
    for start, end, midi in notes or []:
        if midi and start <= when < end:
            return float(midi)
    return None


def current_pitch_text(notes, when: float) -> str:
    midi = pitch_at(notes, when)
    if midi is None:
        return "当前音：—"
    return (f"当前音：{note_name(midi)}"
            f"（{format_cents(cents_deviation(midi))}）")
