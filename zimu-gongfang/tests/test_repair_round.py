import math
import subprocess
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.audio_repair import one_click_repair, safe_name
from app.autotune import autotune, classify_material, detect_notes
from app.media import probe
from app.models import Segment
from app.note_editor import Note, validate_notes
from app.pipeline import Runner
from app.subtitle_editor import replace_all, save_segments, shift_segments
from app.subtitle_style import SubtitleStyle, get_preset, preset_names
from app.subtitles import write_ass
from app.template_library import (apply_genre, core_templates,
                                  generated_audio_templates,
                                  recommend_template)
from app.video_tools import compress_video, resize_speed_video, trim_crop_rotate
from app.voice_effects import build_voice_filter, voice_change, VoiceEffect

LOG = lambda _t: None
PROG = lambda _v: None


def make_video(path: Path, audio: bool = True, seconds: float = 3) -> Path:
    cmd = ["ffmpeg", "-y", "-v", "error", "-f", "lavfi",
           "-i", f"testsrc=size=320x240:rate=15:duration={seconds}"]
    if audio:
        cmd += ["-f", "lavfi", "-i",
                f"sine=frequency=440:duration={seconds}",
                "-map", "0:v", "-map", "1:a", "-c:a", "aac"]
    cmd += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-shortest", str(path)]
    subprocess.run(cmd, check=True)
    return path


def make_tone(path: Path, midi: float, seconds: float = 2.0,
              vibrato: float = 0.0) -> Path:
    import numpy as np
    rate = 44100
    t = np.arange(int(rate * seconds)) / rate
    cents = vibrato * np.sin(2 * math.pi * 5 * t)
    freq = 440 * 2 ** ((midi - 69) / 12) * 2 ** (cents / 1200)
    phase = 2 * math.pi * np.cumsum(freq) / rate
    samples = (0.5 * np.sin(phase) + 0.2 * np.sin(2 * phase)).astype(
        "<i2") if False else (0.5 * np.sin(phase)
                              + 0.2 * np.sin(2 * phase))
    pcm = (samples * 30000).astype("<i2")
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(rate),
         "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", str(path)],
        input=pcm.tobytes(), check=True)
    return path


def median_midi(path: Path) -> float:
    import statistics
    voiced = [m for _s, _e, m in detect_notes(path) if m]
    return statistics.median(voiced)


@pytest.mark.parametrize("audio", [True, False])
def test_trim_crop_rotate(tmp_path, audio):
    source = make_video(tmp_path / "in.mp4", audio=audio)
    out = trim_crop_rotate(source, tmp_path, 0.5, 2.0, "1:1", 90,
                           Runner(), LOG, PROG)
    info = probe(out)
    assert info.has_video and info.has_audio == audio
    assert abs(info.duration - 1.5) < 0.3


@pytest.mark.parametrize("codec", ["H.264", "H.265", "VP9", "MPEG-4"])
def test_compress_codecs(tmp_path, codec):
    source = make_video(tmp_path / "in.mp4", seconds=2)
    out = compress_video(source, tmp_path, None, "均衡压缩", codec,
                         "原分辨率", Runner(), LOG, PROG)
    assert probe(out).has_video and out.stat().st_size > 1000


def test_curve_speed(tmp_path):
    source = make_video(tmp_path / "in.mp4", seconds=3)
    out = resize_speed_video(source, tmp_path, None, None, 1.0,
                             Runner(), LOG, PROG, curve="先慢后快")
    assert abs(probe(out).duration - 3.0) < 0.4


def test_subtitle_style_and_batch_edit(tmp_path):
    assert len(preset_names()) >= 100
    style = get_preset(preset_names()[-1])
    assert isinstance(style, SubtitleStyle)
    segs = [Segment(1.0, 2.0, "你好世界", {"ko": "안녕"})]
    ass = write_ass(tmp_path / "x.ass", segs, "ko", "zh", 1280, 720,
                    style=style)
    assert "Style:" in ass.read_text(encoding="utf-8-sig")
    shifted = shift_segments(segs, 0.5)
    assert shifted[0].start == 1.5
    assert replace_all(segs, "世界", "朋友") == 1
    saved = save_segments(tmp_path / "out.srt", segs)
    assert "你好朋友" in saved.read_text(encoding="utf-8-sig")


@pytest.mark.parametrize("midi,vibrato", [(69.4, 0), (60.45, 0),
                                          (76.4, 40), (53.4, 0)])
def test_autotune_pitch(tmp_path, midi, vibrato):
    source = make_tone(tmp_path / "tone.wav", midi, vibrato=vibrato)
    before = abs(median_midi(source) - round(midi))
    out = autotune(source, tmp_path, "C", False, 1.0, Runner(), LOG, PROG)
    after = abs(median_midi(out) - round(midi))
    assert after < before and after < 0.15


def test_one_click_melody_each_note_corrected(tmp_path):
    """多音旋律每音偏高40音分：一键修音强度1.0，每音残差≤0.01半音。

    回归真机问题：旧版段中心宽窗均值跨音符边界，中间音几乎没修；
    单音测试测不出，必须用多音旋律逐音验。
    """
    import statistics

    import numpy as np
    rate, notes_midi = 44100, [60.4, 64.4, 67.4, 72.4, 67.4, 64.4]
    chunks = []
    for midi in notes_midi:
        t = np.arange(int(rate * 0.8)) / rate
        freq = 440 * 2 ** ((midi - 69) / 12)
        env = np.minimum(1, np.minimum(t * 20, (0.8 - t) * 20))
        chunks.append((np.sin(2 * np.pi * freq * t)
                       + 0.4 * np.sin(4 * np.pi * freq * t)) * 0.5 * env)
    pcm = (np.concatenate(chunks) * 30000).astype("<i2")
    source = tmp_path / "melody.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(rate),
         "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", str(source)],
        input=pcm.tobytes(), check=True)
    out = one_click_repair(source, tmp_path, "抒情男声混音", Runner(),
                           LOG, PROG, mode="歌声")
    detected = detect_notes(out, segment=0.05)  # 细帧测，粗帧中位数有偏差
    for i, midi in enumerate(notes_midi):
        seg = [m for s, _e, m in detected
               if i * 0.8 + 0.2 <= s < (i + 1) * 0.8 - 0.2 and m > 50]
        assert seg and abs(statistics.median(seg) - round(midi)) <= 0.01


def test_one_click_speech_and_singing(tmp_path):
    speech = make_tone(tmp_path / "s.wav", 60.4, seconds=1.0)
    out = one_click_repair(speech, tmp_path, "人声清晰", Runner(),
                           LOG, PROG, mode="说话")
    assert out.exists()
    with pytest.raises(RuntimeError):
        one_click_repair(tmp_path / "不存在.wav", tmp_path, "人声清晰",
                         Runner(), LOG, PROG, mode="歌声")


def test_templates_120_and_recommend():
    assert len(core_templates()) == 40
    assert len(generated_audio_templates()) == 120
    assert recommend_template(120).startswith("青年男")
    assert recommend_template(205).startswith("青年女")
    params = apply_genre(
        generated_audio_templates()["青年男·中音磁性·录音棚"], "抒情")
    assert params.reverb > 0


def test_safe_name_and_note_validation():
    assert "/" not in safe_name("../../etc/passwd")
    assert safe_name("..\\..\\evil") not in ("..", "")
    with pytest.raises(RuntimeError):
        validate_notes([Note(0, 2, 60, 60), Note(1, 3, 62, 62)], 10)
    with pytest.raises(RuntimeError):
        validate_notes([Note(0, 20, 60, 60)], 10)


def test_voice_echo_applied(tmp_path):
    assert "aecho" in build_voice_filter(VoiceEffect(echo=0.15), LOG)
    source = make_tone(tmp_path / "v.wav", 69.4)
    out = voice_change(source, tmp_path, "电音", Runner(), LOG, PROG)
    assert out.exists() and probe(out).has_audio


def test_classify():
    singing = [(i * 0.1, (i + 1) * 0.1, 60.0) for i in range(50)]
    speech = [(i * 0.1, (i + 1) * 0.1, 55 + (i % 7)) for i in range(50)]
    assert classify_material(singing) == "歌声"
    assert classify_material(speech) == "说话"
