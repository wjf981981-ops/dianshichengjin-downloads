from __future__ import annotations

import hashlib
import json
import math
import statistics
import subprocess
import tempfile
from pathlib import Path
from typing import Callable

from .audio_repair import available_filters
from .media import find_tool, probe, unique_path

LogFn = Callable[[str], None]
ProgressFn = Callable[[float], None]
KEYS = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
MAJOR = [0, 2, 4, 5, 7, 9, 11]
MINOR = [0, 2, 3, 5, 7, 8, 10]
RATE = 22050
CHUNK_SECONDS = 60.0  # 长音频分段渲染，避免超大滤镜图/整段载入
CROSSFADE = 0.03


def _yin_pitch(frame, sample_rate: int) -> float:
    return _yin_pitch_conf(frame, sample_rate)[0]


def _yin_pitch_conf(frame, sample_rate: int) -> tuple[float, float]:
    """YIN 差分函数测基频：CMNDF + 首个阈值谷 + 抛物线插值。

    返回 (Hz, 置信度0~1)；无声或周期性弱返回 (0, 0)。
    """
    import numpy as np
    frame = np.asarray(frame, dtype=np.float64)
    frame = frame - frame.mean()
    if float(np.sqrt((frame ** 2).mean())) < 0.008:
        return 0.0, 0.0
    min_lag, max_lag = sample_rate // 800, sample_rate // 55
    if len(frame) <= max_lag + 2:
        return 0.0, 0.0
    size = 1 << int(math.ceil(math.log2(len(frame) * 2)))
    spectrum = np.fft.rfft(frame, size)
    corr = np.fft.irfft(spectrum * np.conj(spectrum), size)[:max_lag + 1]
    energy = np.cumsum(frame ** 2)
    total = energy[-1]
    taus = np.arange(max_lag + 1)
    head = energy[np.maximum(len(frame) - taus - 1, 0)]
    tail = total - np.concatenate(([0.0], energy[taus[1:] - 1]))
    diff = np.maximum(head + tail - 2 * corr, 0.0)
    diff[0] = 0.0
    cmndf = np.ones(max_lag + 1)
    running = np.cumsum(diff[1:])
    cmndf[1:] = diff[1:] * taus[1:] / np.maximum(running, 1e-12)
    window = cmndf[min_lag:max_lag]
    below = np.where(window < 0.12)[0]
    if len(below):  # 首个低于阈值的谷 = 真周期（防倍频）
        lag = min_lag + int(below[0])
        while lag + 1 < max_lag and cmndf[lag + 1] < cmndf[lag]:
            lag += 1
    else:
        lag = min_lag + int(np.argmin(window))
        if cmndf[lag] > 0.35:  # 周期性太弱，不是有声段
            return 0.0, 0.0
    if 0 < lag < max_lag:  # 抛物线插值细化
        a, b, c = cmndf[lag - 1], cmndf[lag], cmndf[lag + 1]
        denom = a - 2 * b + c
        shift = 0.5 * (a - c) / denom if abs(denom) > 1e-12 else 0.0
        lag = lag + max(-1.0, min(1.0, shift))
    confidence = max(0.0, min(1.0, 1.0 - float(cmndf[int(round(lag))])))
    return sample_rate / lag, confidence


def _smooth_track(midis: list[float],
                  confidences: list[float] | None = None) -> list[float]:
    """轨迹平滑：局部连续性纠八度误检，不误伤真实宽音域跳跃。

    规则：只纠「孤立」八度跳变——本帧与前后邻居中位数差约±12半音、
    且邻居彼此一致（持续的新音高说明是真跳跃，保留）；低置信孤立
    跳变点用邻居中位数替代；超出人声合理音域（MIDI 36~96）才拉回。
    不再用全局中位数参照，宽音域旋律的高低音都不会被移八度。
    """
    fixed = list(midis)
    conf = confidences or [1.0] * len(fixed)
    for i, midi in enumerate(fixed):
        if not midi:
            continue
        while midi > 96:
            midi -= 12
        while midi < 36:
            midi += 12
        fixed[i] = midi
    out = list(fixed)
    for i in range(len(fixed)):
        if not fixed[i]:
            continue
        neighbours = [fixed[j] for j in range(max(0, i - 3),
                                              min(len(fixed), i + 4))
                      if j != i and fixed[j]]
        if len(neighbours) < 2:
            continue
        median = statistics.median(neighbours)
        spread = max(neighbours) - min(neighbours)
        diff = fixed[i] - median
        if spread < 3.0 and abs(abs(diff) - 12) < 1.5:
            out[i] = fixed[i] - 12 if diff > 0 else fixed[i] + 12
        elif spread < 3.0 and abs(diff) > 2.5 and conf[i] < 0.6:
            out[i] = median  # 低置信孤立跳变点
    return out


def _cache_file(source: Path, cache_dir: Path) -> Path:
    stat = source.stat()
    key = hashlib.sha1(
        f"{source.resolve()}|{stat.st_size}|{int(stat.st_mtime)}"
        .encode()).hexdigest()[:16]
    return cache_dir / f"音高缓存-{key}.json"


def detect_notes(source: Path, segment: float = 0.1,
                 cache_dir: Path | None = None
                 ) -> list[tuple[float, float, float]]:
    """流式解码逐帧测音高（不整段载入内存），结果可缓存续跑。

    返回 [(开始秒, 结束秒, MIDI音高)]，无声段音高为 0。
    """
    if cache_dir is not None:
        cache = _cache_file(source, cache_dir)
        if cache.exists():
            try:
                data = json.loads(cache.read_text(encoding="utf-8"))
                return [(float(a), float(b), float(c)) for a, b, c in data]
            except Exception:
                pass
    import numpy as np
    hop = max(1, int(segment * RATE))
    window = 2048
    cmd = [find_tool("ffmpeg"), "-v", "error", "-i", str(source),
           "-vn", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"]
    process = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    assert process.stdout is not None
    buffer = np.zeros(0, dtype=np.float32)
    midis: list[float] = []
    confidences: list[float] = []
    while True:
        raw = process.stdout.read(hop * 4 * 16)
        if raw:
            buffer = np.concatenate(
                [buffer, np.frombuffer(raw, dtype=np.float32)])
        while len(buffer) >= window:
            hz, conf = _yin_pitch_conf(buffer[:window], RATE)
            midis.append(69 + 12 * math.log2(hz / 440) if hz > 0 else 0.0)
            confidences.append(conf)
            buffer = buffer[hop:]
        if not raw:
            break
    process.wait()
    if buffer.size > hop:  # 尾帧
        frame = np.pad(buffer, (0, max(0, window - len(buffer))))
        hz, conf = _yin_pitch_conf(frame[:window], RATE)
        midis.append(69 + 12 * math.log2(hz / 440) if hz > 0 else 0.0)
        confidences.append(conf)
    midis = _smooth_track(midis, confidences)
    notes = [(i * segment, (i + 1) * segment, midi)
             for i, midi in enumerate(midis)]
    if cache_dir is not None:
        cache_dir.mkdir(parents=True, exist_ok=True)
        tmp = _cache_file(source, cache_dir).with_suffix(".tmp")
        tmp.write_text(json.dumps(notes), encoding="utf-8")
        tmp.replace(_cache_file(source, cache_dir))
    return notes


def median_f0_hz(source: Path, cache_dir: Path | None = None) -> float:
    """实测 F0 中位数（Hz），无有声段返回 0。"""
    voiced = [m for _s, _e, m in detect_notes(source, cache_dir=cache_dir)
              if m]
    if not voiced:
        return 0.0
    return 440 * 2 ** ((statistics.median(voiced) - 69) / 12)


def classify_material(notes: list[tuple[float, float, float]]) -> str:
    """保守判断歌声/说话/不确定：长持续音多=歌声，少=说话，中间=不确定。"""
    voiced = [m for _s, _e, m in notes if m]
    if len(voiced) < 10:
        return "不确定"
    runs, current = [], 0
    last = 0.0
    for _s, _e, midi in notes:
        if midi and last and abs(midi - last) < 0.7:
            current += 1
        elif midi:
            if current:
                runs.append(current)
            current = 1
        else:
            if current:
                runs.append(current)
            current = 0
        last = midi
    if current:
        runs.append(current)
    long_ratio = (sum(r for r in runs if r >= 5) / max(1, sum(runs))
                  if runs else 0.0)
    if long_ratio >= 0.55:
        return "歌声"
    if long_ratio <= 0.35:
        return "说话"
    return "不确定"  # 介于之间不猜：默认不修音准，用户可手动选歌声


def snap_midi(midi: float, key: str, minor: bool) -> float:
    scale = MINOR if minor else MAJOR
    root = KEYS.index(key)
    allowed = {(root + step) % 12 for step in scale}
    candidates = [m for m in range(int(midi) - 2, int(midi) + 3)
                  if m % 12 in allowed]
    return float(min(candidates, key=lambda m: abs(m - midi)))


def auto_detect_key(notes: list[tuple[float, float, float]]
                    ) -> tuple[str, bool]:
    histogram = [0.0] * 12
    for _s, _e, midi in notes:
        if midi:
            histogram[int(round(midi)) % 12] += 1
    best, best_score = ("C", False), -1.0
    for root in range(12):
        for minor, scale in [(False, MAJOR), (True, MINOR)]:
            score = sum(histogram[(root + step) % 12] for step in scale)
            if score > best_score:
                best, best_score = (KEYS[root], minor), score
    return best


def _segments(notes, key: str, minor: bool,
              strength: float) -> list[list[float]]:
    """修正量按音符算：同一音符内修正量恒定，颤音起伏原样保留。

    先按音高跳变把帧切成音符（相邻帧差 >0.7 半音或无声断开），
    中心音高只用本音符内的帧取中位数——旧版用 ±3 帧宽窗均值，
    跨音符边界会把相邻音混进来，snap 到错误音级、修正量甚至反向，
    这是真机「部分音几乎没修」的根因。长音每 2 秒切一截重算中心，
    跟得上慢漂移。段间不再平滑修正量（会稀释），靠渲染交叉淡化过渡。
    """
    runs: list[list[tuple[float, float, float]]] = []
    for note in notes:
        start, end, midi = note
        if (runs and midi and runs[-1][-1][2]
                and abs(midi - runs[-1][-1][2]) <= 0.7
                and end - runs[-1][0][0] <= 2.0):
            runs[-1].append(note)
        else:
            runs.append([note])
    segments: list[list[float]] = []
    for run in runs:
        voiced = [m for _s, _e, m in run if m]
        shift = 0.0
        if voiced:
            centre = statistics.median(voiced)
            shift = (snap_midi(centre, key, minor) - centre) * strength
            shift = max(-3.0, min(3.0, shift))
        start, end = run[0][0], run[-1][1]
        if segments and abs(segments[-1][2] - shift) < 0.06:
            segments[-1][1] = end
        else:
            segments.append([start, end, shift])
    return segments


def _pitch_filter(shift: float, use_rubber: bool) -> str:
    if abs(shift) < 0.03:
        return "anull"
    factor = 2 ** (shift / 12)
    if use_rubber:
        return f"rubberband=pitch={factor:.5f}:formant=preserved"
    return (f"asetrate=48000*{factor:.5f},aresample=48000,"
            f"atempo={1 / factor:.5f}")


def _render_chunk(source: Path, segments: list[list[float]],
                  duration: float, dest: Path, runner, log: LogFn,
                  progress: ProgressFn, use_rubber: bool) -> None:
    """一段（≤60秒）渲染：段间 30ms 交叉淡化拼接，不咔哒。"""
    xf = CROSSFADE
    # 输入定位：只解码本块附近，长音频不每块从头解码
    seek = max(0.0, segments[0][0] - 1.0)
    segments = [[s - seek, e - seek, sh] for s, e, sh in segments]
    filters = [f"[0:a]asplit={len(segments)}"
               + "".join(f"[a{i}]" for i in range(len(segments)))]
    # 时长守恒：每段只向两侧各扩展 xf/2，相邻段重叠区正好 xf，
    # acrossfade 吃掉 xf 后总时长 = 各段时长之和，不累计增长。
    for i, (start, end, shift) in enumerate(segments):
        ext_start = max(0.0, start - (xf / 2 if i else 0.0))
        ext_end = end + (xf / 2 if i < len(segments) - 1 else 0.0)
        filters.append(
            f"[a{i}]atrim=start={ext_start:.4f}:end={ext_end:.4f},"
            f"asetpts=PTS-STARTPTS,aresample=48000,"
            f"{_pitch_filter(shift, use_rubber)},"
            f"aformat=channel_layouts=stereo[s{i}]")
    if len(segments) == 1:
        filters.append("[s0]anull[a]")
    else:
        current = "[s0]"
        for i in range(1, len(segments)):
            label = "[a]" if i == len(segments) - 1 else f"[x{i}]"
            filters.append(
                f"{current}[s{i}]acrossfade=d={xf}:c1=tri:c2=tri{label}")
            current = label
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
           "-ss", f"{seek:.3f}", "-i", str(source),
           "-filter_complex", ";".join(filters), "-map", "[a]",
           "-c:a", "flac" if dest.suffix == ".flac" else "pcm_s16le",
           str(dest)]
    runner.run_ffmpeg(cmd, duration, log, progress)


def autotune(source: Path, output_dir: Path, key: str, minor: bool,
             strength: float, runner, log: LogFn,
             progress: ProgressFn) -> Path:
    """自动修音准：流式测音高→分段变调交叉淡化→分块拼接。

    长音频按 60 秒分块渲染、音高分析带缓存，不整段载入内存。
    失败直接报错，不假装已修。
    """
    info = probe(source)
    if not info.has_audio:
        raise RuntimeError("这个文件没有声音轨")
    output_dir.mkdir(parents=True, exist_ok=True)
    notes = detect_notes(source, cache_dir=output_dir / ".音高缓存")
    voiced = [n for n in notes if n[2]]
    if len(voiced) < 3:
        raise RuntimeError("没检测到人声/旋律音高，无法自动修音准")
    if key == "自动":
        key, minor = auto_detect_key(notes)
        log(f"自动检测调式：{key}{'小调' if minor else '大调'}")
    segments = _segments(notes, key, minor, strength)
    if segments and segments[-1][1] < info.duration:
        segments.append([segments[-1][1], info.duration, 0.0])
    use_rubber = "rubberband" in available_filters()
    if not use_rubber:
        log("当前 ffmpeg 没有 rubberband，音准修正改用备用变调方式")
    log(f"正在自动修音准（{key}{'小调' if minor else '大调'}，"
        f"强度 {strength:.0%}）…")
    with tempfile.TemporaryDirectory(prefix=".aifei-tune-", dir=output_dir) as tmp:
        tmp_dir = Path(tmp)
        chunk_files: list[Path] = []
        starts = list(range(0, int(info.duration) + 1, int(CHUNK_SECONDS)))
        for index, chunk_start in enumerate(starts):
            chunk_end = min(info.duration, chunk_start + CHUNK_SECONDS)
            if chunk_end - chunk_start < 0.05:
                continue
            part = []
            for start, end, shift in segments:
                lo, hi = max(start, chunk_start), min(end, chunk_end)
                if hi > lo:
                    part.append([lo, hi, shift])
            if not part:
                part = [[chunk_start, chunk_end, 0.0]]
            if part[0][0] > chunk_start:
                part.insert(0, [chunk_start, part[0][0], 0.0])
            if part[-1][1] < chunk_end:
                part.append([part[-1][1], chunk_end, 0.0])
            dest = tmp_dir / f"chunk{index:04d}.flac"
            base = index / max(1, len(starts))
            _render_chunk(
                source, part, chunk_end - chunk_start, dest, runner, log,
                lambda v, b=base: progress(b + v / max(1, len(starts))),
                use_rubber)
            chunk_files.append(dest)
        if not chunk_files:
            raise RuntimeError("音准修正失败：没有生成音频")
        joined = tmp_dir / "joined.flac"
        # concat 滤镜拼接（demuxer 流拷贝拼 FLAC 会产生坏文件）
        inputs: list[str] = []
        for chunk in chunk_files:
            inputs += ["-i", str(chunk)]
        labels = "".join(f"[{i}:a]" for i in range(len(chunk_files)))
        runner.run_ffmpeg(
            [find_tool("ffmpeg"), "-y", "-v", "error", *inputs,
             "-filter_complex",
             f"{labels}concat=n={len(chunk_files)}:v=0:a=1[a]",
             "-map", "[a]", "-c:a", "flac", str(joined)],
            info.duration, log, progress)
        if info.has_video:
            output = unique_path(output_dir / f"{source.stem}_音准修正版.mp4")
            cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
                   "-i", str(source), "-i", str(joined),
                   "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
                   "-c:a", "aac", "-b:a", "256k",
                   "-movflags", "+faststart", str(output)]
        else:
            output = unique_path(output_dir / f"{source.stem}_音准修正版.wav")
            cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
                   "-i", str(joined), "-c:a", "pcm_s16le", str(output)]
        runner.run_ffmpeg(cmd, info.duration, log, progress)
    log(f"音准修正完成：{output.name}")
    return output
