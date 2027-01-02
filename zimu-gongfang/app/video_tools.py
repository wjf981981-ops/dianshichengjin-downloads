from __future__ import annotations

from pathlib import Path
from typing import Callable

from .backend_log import encoder_backend, log_backend
from .media import (crop_rotate_filters, find_tool, probe, qsv_available,
                    unique_path, video_encoder_args)


def _encoder_args(log, task, bitrate=None):
    use_qsv = qsv_available()
    log_backend(log, task, *encoder_backend(use_qsv))
    return video_encoder_args(use_qsv, bitrate)

LogFn = Callable[[str], None]
ProgressFn = Callable[[float], None]


def parse_time(value: str) -> float | None:
    """接受 秒 / 分:秒 / 时:分:秒.毫秒（毫秒级修剪），空返回 None。"""
    value = (value or "").strip()
    if not value:
        return None
    parts = value.split(":")
    if len(parts) > 3 or any(not p.strip() for p in parts):
        raise RuntimeError(f"时间格式不对：{value}（例 00:01:30.500）")
    try:
        nums = [float(p) for p in parts]
    except ValueError:
        raise RuntimeError(f"时间格式不对：{value}（例 00:01:30.500）")
    if any(num < 0 for num in nums) or \
            (len(nums) > 1 and nums[-1] >= 60) or \
            (len(nums) == 3 and nums[1] >= 60):
        raise RuntimeError(f"时间格式不对：{value}（例 00:01:30.500）")
    total = 0.0
    for num in nums:
        total = total * 60 + num
    return total


def trim_crop_rotate(source: Path, output_dir: Path, start: float | None,
                     end: float | None, crop_ratio: str, rotate: int,
                     runner, log: LogFn, progress: ProgressFn,
                     bitrate_mbps: float | None = None,
                     audio_kbps: int = 192) -> Path:
    """时间裁剪 + 画面裁剪 + 旋转，一次导出。"""
    info = probe(source)
    if not info.has_video:
        raise RuntimeError("先选一个视频文件")
    start = start or 0.0
    if end is not None and end <= start:
        raise RuntimeError("结束时间要比开始时间晚")
    if start >= info.duration:
        raise RuntimeError("开始时间超过视频时长")
    length = (end - start) if end else (info.duration - start)
    output = unique_path(output_dir / f"{source.stem}_裁剪版.mp4")
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
           "-ss", f"{start:.3f}", "-i", str(source), "-t", f"{length:.3f}"]
    filters = crop_rotate_filters(info, crop_ratio, rotate)
    filters.append("format=yuv420p")
    cmd += ["-vf", ",".join(filters), "-map", "0:v:0"]
    if info.has_audio:
        cmd += ["-map", "0:a:0"]
    cmd += _encoder_args(log, "裁剪旋转", bitrate_mbps)
    if info.has_audio:  # 固定 MP4：H.264 视频 + AAC 音频
        cmd += ["-c:a", "aac", "-b:a", f"{audio_kbps}k"]
    cmd += ["-movflags", "+faststart"]
    cmd += [str(output)]
    log("正在裁剪/旋转导出…")
    runner.run_ffmpeg(cmd, length, log, progress)
    return output


FORMATS = ["MP4", "MKV", "MOV", "WebM", "AVI", "GIF"]


def convert_format(source: Path, output_dir: Path, fmt: str, runner,
                   log: LogFn, progress: ProgressFn,
                   bitrate_mbps: float | None = None,
                   audio_kbps: int = 192) -> Path:
    """视频格式转换。"""
    info = probe(source)
    if not info.has_video:
        raise RuntimeError("先选一个视频文件")
    fmt = fmt.upper()
    suffix = {"MP4": ".mp4", "MKV": ".mkv", "MOV": ".mov",
              "WEBM": ".webm", "AVI": ".avi", "GIF": ".gif"}[fmt]
    output = output_dir / f"{source.stem}{suffix}"
    if output.resolve() == source.resolve():
        output = output_dir / f"{source.stem}_转换{suffix}"
    output = unique_path(output)
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source)]
    if fmt == "GIF":
        cmd += ["-filter_complex",
                "[0:v]fps=12,scale='min(720,iw)':-2:flags=lanczos,"
                "split[a][b];[a]palettegen[p];[b][p]paletteuse[v]",
                "-map", "[v]", "-an", str(output)]
    elif fmt == "WEBM":
        cmd += ["-map", "0:v:0"]
        if info.has_audio:
            cmd += ["-map", "0:a:0"]
        cmd += ["-c:v", "libvpx-vp9",
                "-b:v", f"{bitrate_mbps:g}M" if bitrate_mbps else "0",
                "-crf", "32",
                "-deadline", "good", "-cpu-used", "4"]
        if info.has_audio:
            cmd += ["-c:a", "libopus", "-b:a", f"{audio_kbps}k"]
        cmd.append(str(output))
    elif fmt == "AVI":
        cmd += ["-map", "0:v:0"]
        if info.has_audio:
            cmd += ["-map", "0:a:0"]
        cmd += ["-c:v", "mpeg4", "-q:v", "3"]
        if info.has_audio:
            cmd += ["-c:a", "libmp3lame", "-b:a", f"{audio_kbps}k"]
        cmd.append(str(output))
    else:  # MP4 / MKV / MOV
        cmd += ["-map", "0:v:0"]
        if info.has_audio:
            cmd += ["-map", "0:a:0"]
        if info.video_codec == "h264":
            cmd += ["-c:v", "copy"]
        else:
            cmd += _encoder_args(log, "格式转换", bitrate_mbps)
        if info.has_audio:
            cmd += ["-c:a", "aac", "-b:a", f"{audio_kbps}k"]
        if fmt in {"MP4", "MOV"}:
            cmd += ["-movflags", "+faststart"]
        cmd.append(str(output))
    log(f"正在转换格式为 {fmt}…")
    runner.run_ffmpeg(cmd, info.duration, log, progress)
    return output


def compress_video(source: Path, output_dir: Path, target_mb: float | None,
                   level: str, codec: str, resolution: str, runner,
                   log: LogFn, progress: ProgressFn) -> Path:
    """压缩视频：可填目标大小（MB），或选压缩程度；H.265 压得更小。"""
    from .media import RESOLUTIONS, target_size

    info = probe(source)
    if not info.has_video or info.duration <= 0:
        raise RuntimeError("先选一个视频文件")
    audio_kbps = 128
    if target_mb is not None and target_mb <= 0:
        raise RuntimeError("目标大小要填大于 0 的 MB")
    if target_mb:
        total_kbps = target_mb * 8 * 1024 / info.duration
        video_kbps = max(200.0, total_kbps - audio_kbps)
    else:
        video_kbps = {"轻度压缩": 8000.0, "均衡压缩": 4000.0,
                      "强力压缩": 1500.0}[level]
    ext = {"VP9": "webm", "VP8": "webm", "ProRes": "mov",
           "DNxHD": "mov", "MJPEG": "mov", "WMV": "wmv",
           "Theora": "ogv"}.get(codec, "mp4")
    output = unique_path(output_dir / f"{source.stem}_压缩版.{ext}")
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
           "-map", "0:v:0"]
    if info.has_audio:
        cmd += ["-map", "0:a:0"]
    if resolution in RESOLUTIONS:
        out_w, out_h = target_size(info.width, info.height, resolution)
        cmd += ["-vf", f"scale={out_w}:{out_h}:force_original_aspect_ratio="
                       f"decrease:flags=lanczos,pad={out_w}:{out_h}:"
                       f"(ow-iw)/2:(oh-ih)/2:black,format=yuv420p"]
    rate = f"{video_kbps:.0f}k"
    buf = f"{video_kbps * 2:.0f}k"
    codec_args = {
        "H.264": ["-c:v", "libx264", "-preset", "medium", "-b:v", rate,
                  "-maxrate", rate, "-bufsize", buf],
        "H.265": ["-c:v", "libx265", "-preset", "medium", "-b:v", rate,
                  "-maxrate", rate, "-bufsize", buf, "-tag:v", "hvc1"],
        "AV1": ["-c:v", "libsvtav1", "-preset", "8", "-b:v", rate,
                "-maxrate", rate, "-bufsize", buf],
        "VP9": ["-c:v", "libvpx-vp9", "-b:v", rate, "-maxrate", rate,
                "-bufsize", buf, "-deadline", "good", "-cpu-used", "2",
                "-row-mt", "1"],
        "MPEG-4": ["-c:v", "mpeg4", "-b:v", rate, "-maxrate", rate,
                   "-bufsize", buf],
        "ProRes": ["-c:v", "prores_ks", "-profile:v", "3",
                   "-pix_fmt", "yuv422p10le"],
        "VP8": ["-c:v", "libvpx", "-b:v", rate, "-maxrate", rate,
                "-bufsize", buf, "-deadline", "good", "-cpu-used", "2"],
        "DNxHD": ["-c:v", "dnxhd", "-profile:v", "dnxhr_hq",
                  "-pix_fmt", "yuv422p"],
        "MJPEG": ["-c:v", "mjpeg", "-q:v", "3"],
        "WMV": ["-c:v", "wmv2", "-b:v", rate, "-maxrate", rate,
                "-bufsize", buf],
        "Theora": ["-c:v", "libtheora", "-b:v", rate, "-maxrate", rate,
                   "-bufsize", buf],
    }
    cmd += codec_args.get(codec, codec_args["H.264"])
    if info.has_audio:
        audio_codec = {"VP9": "libopus", "VP8": "libopus",
                       "ProRes": "pcm_s16le", "DNxHD": "pcm_s16le",
                       "MJPEG": "pcm_s16le", "WMV": "wmav2",
                       "Theora": "libvorbis"}.get(codec, "aac")
        cmd += ["-c:a", audio_codec, "-b:a", f"{audio_kbps}k"]
    if ext == "mp4":
        cmd += ["-movflags", "+faststart"]
    cmd += [str(output)]
    log(f"正在压缩（视频码率约 {video_kbps:.0f} kbps）…")
    runner.run_ffmpeg(cmd, info.duration, log, progress)
    size_mb = output.stat().st_size / 1024 / 1024
    log(f"压缩完成：{size_mb:.1f} MB")
    return output


def atempo_chain(speed: float) -> str:
    parts = []
    remaining = speed
    while remaining > 2.0:
        parts.append("atempo=2.0")
        remaining /= 2.0
    while remaining < 0.5:
        parts.append("atempo=0.5")
        remaining /= 0.5
    parts.append(f"atempo={remaining:.4f}")
    return ",".join(parts)


def concat_videos(sources: list[Path], output_dir: Path, runner,
                  log: LogFn, progress: ProgressFn) -> Path:
    """拼接多个视频：统一到第一个的宽高和帧率后合并。"""
    if len(sources) < 2:
        raise RuntimeError("至少选两个视频拼接")
    infos = [probe(s) for s in sources]
    if any(not i.has_video for i in infos):
        raise RuntimeError("选的文件里有不是视频的")
    first = infos[0]
    width, height = first.width // 2 * 2, first.height // 2 * 2
    fps = first.fps or 25.0
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error"]
    for source in sources:
        cmd += ["-i", str(source)]
    filters = []
    for i, info in enumerate(infos):
        filters.append(
            f"[{i}:v]scale={width}:{height}:force_original_aspect_ratio=decrease,"
            f"pad={width}:{height}:(ow-iw)/2:(oh-ih)/2:black,"
            f"fps={fps:.3f},setsar=1,format=yuv420p[v{i}]")
        if info.has_audio:
            filters.append(f"[{i}:a]aresample=48000,aformat=channel_layouts=stereo[a{i}]")
        else:
            filters.append(
                f"anullsrc=r=48000:cl=stereo,atrim=0:{info.duration:.3f}[a{i}]")
    joined = "".join(f"[v{i}][a{i}]" for i in range(len(sources)))
    filters.append(f"{joined}concat=n={len(sources)}:v=1:a=1[v][a]")
    output = unique_path(output_dir / "拼接视频.mp4")
    cmd += ["-filter_complex", ";".join(filters), "-map", "[v]", "-map", "[a]",
            *_encoder_args(log, "拼接", None),
            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
            str(output)]
    log(f"正在拼接 {len(sources)} 个视频…")
    runner.run_ffmpeg(cmd, sum(i.duration for i in infos), log, progress)
    return output


CURVE_FACTORS = {
    "先慢后快": (0.5, 1.0, 1.8),
    "先快后慢": (1.8, 1.0, 0.5),
    "中间慢两头快": (1.6, 0.5, 1.6),
    "中间快两头慢": (0.6, 1.8, 0.6),
}


def curve_speeds(curve: str, base_speed: float) -> list[float]:
    """三段倍速：归一化使总时长 = 原时长 / base_speed。"""
    factors = CURVE_FACTORS[curve]
    scale = sum(1.0 / f for f in factors) / 3.0
    return [base_speed * f * scale for f in factors]


def _curve_speed(source, output_dir, width, height, speed, curve, info,
                 runner, log, progress) -> Path:
    """分三段不同倍速拼接：视频 setpts、音频 atempo，音画同步。"""
    speeds = curve_speeds(curve, speed)
    third = info.duration / 3.0
    scale = ""
    if width or height:
        w = (width or info.width) // 2 * 2
        h = (height or info.height) // 2 * 2
        if w < 16 or h < 16:
            raise RuntimeError("宽高太小")
        scale = f"scale={w}:{h}:flags=lanczos,"
    filters = [f"[0:v]split=3[v0][v1][v2]"]
    if info.has_audio:
        filters.append("[0:a]asplit=3[a0][a1][a2]")
    for i, seg_speed in enumerate(speeds):
        start, end = third * i, third * (i + 1)
        filters.append(
            f"[v{i}]trim=start={start:.3f}:end={end:.3f},setpts=PTS-STARTPTS,"
            f"setpts=PTS/{seg_speed:.4f},{scale}format=yuv420p,fps=30[vs{i}]")
        if info.has_audio:
            filters.append(
                f"[a{i}]atrim=start={start:.3f}:end={end:.3f},"
                f"asetpts=PTS-STARTPTS,{atempo_chain(seg_speed)}[as{i}]")
    if info.has_audio:
        joined = "".join(f"[vs{i}][as{i}]" for i in range(3))
        filters.append(f"{joined}concat=n=3:v=1:a=1[v][a]")
    else:
        filters.append("[vs0][vs1][vs2]concat=n=3:v=1:a=0[v]")
    output = unique_path(output_dir / f"{source.stem}_曲线变速版.mp4")
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
           "-filter_complex", ";".join(filters), "-map", "[v]"]
    if info.has_audio:
        cmd += ["-map", "[a]"]
    cmd += _encoder_args(log, "曲线变速", None)
    if info.has_audio:
        cmd += ["-c:a", "aac", "-b:a", "192k"]
    cmd += ["-movflags", "+faststart", str(output)]
    log(f"正在{curve}变速（三段倍速 "
        + "/".join(f"{s:.2f}" for s in speeds) + "）…")
    runner.run_ffmpeg(cmd, info.duration / speed, log, progress)
    return output


def resize_speed_video(source: Path, output_dir: Path, width: int | None,
                       height: int | None, speed: float, runner,
                       log: LogFn, progress: ProgressFn,
                       curve: str = "匀速") -> Path:
    """调整视频宽高和速度（声音同步变速不变调，可曲线变速）。"""
    info = probe(source)
    if not info.has_video:
        raise RuntimeError("先选一个视频文件")
    if not 0.1 <= speed <= 8:
        raise RuntimeError("速度填 0.1 到 8 之间")
    if curve in CURVE_FACTORS:
        return _curve_speed(source, output_dir, width, height, speed, curve,
                            info, runner, log, progress)
    filters = []
    if width or height:
        w = (width or info.width) // 2 * 2
        h = (height or info.height) // 2 * 2
        if w < 16 or h < 16:
            raise RuntimeError("宽高太小")
        filters.append(f"scale={w}:{h}:flags=lanczos")
    if speed != 1.0:
        filters.append(f"setpts=PTS/{speed:.4f}")
    filters.append("format=yuv420p")
    output = unique_path(output_dir / f"{source.stem}_宽高速度版.mp4")
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
           "-vf", ",".join(filters), "-map", "0:v:0"]
    if info.has_audio:
        cmd += ["-map", "0:a:0"]
        if speed != 1.0:
            cmd += ["-af", atempo_chain(speed)]
    cmd += _encoder_args(log, "宽高速度", None)
    if info.has_audio:
        cmd += ["-c:a", "aac", "-b:a", "192k"]
    cmd += ["-movflags", "+faststart", str(output)]
    log("正在调整宽高/速度…")
    runner.run_ffmpeg(cmd, info.duration / speed, log, progress)
    return output
