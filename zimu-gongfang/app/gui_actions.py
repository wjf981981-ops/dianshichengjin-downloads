from __future__ import annotations

import threading
from pathlib import Path
from tkinter import filedialog, messagebox

from .audio_tools import (add_audio, concat_audios, convert_audio,
                          extract_audio, separate_vocals, trim_speed_audio)
from .media import AUDIO_EXTS, VIDEO_EXTS
from .pipeline import Runner
from .subtitle_io import export_subtitles, read_subtitles
from .video_tools import (compress_video, concat_videos, convert_format,
                          parse_time, resize_speed_video, trim_crop_rotate)


class ActionsMixin:
    """音频/视频工具按钮动作（与主界面分文件）。"""

    def _extract_audio(self) -> None:
        source = self._source_path()
        if source is None:
            return
        out = Path(self.output_var.get().strip())
        out.mkdir(parents=True, exist_ok=True)
        fmt = self.extract_fmt.get()
        self._run_task(lambda r, log, prog: extract_audio(
            source, out, fmt, r, log, prog))

    def _pick_audio(self) -> None:
        exts = " ".join(f"*{e}" for e in sorted(AUDIO_EXTS))
        path = filedialog.askopenfilename(
            title="选择要添加的音频",
            filetypes=[("音频", exts), ("所有文件", "*.*")])
        if path:
            self.add_audio_var.set(path)

    def _add_audio(self) -> None:
        source = self._source_path()
        if source is None:
            return
        audio = Path(self.add_audio_var.get().strip())
        if not audio.exists():
            messagebox.showwarning("爱飞视频工具", "先选择要添加的音频文件")
            return
        out = Path(self.output_var.get().strip())
        out.mkdir(parents=True, exist_ok=True)
        mode = self.add_mode.get()
        self._run_task(lambda r, log, prog: add_audio(
            source, audio, out, mode, r, log, prog))

    def _separate(self) -> None:
        source = self._source_path()
        if source is None:
            return
        out = Path(self.output_var.get().strip())
        out.mkdir(parents=True, exist_ok=True)
        four = self.four_stems.get()
        self._run_task(lambda r, log, prog: separate_vocals(
            source, out, four, r, log, prog))

    def _pick_subtitle(self) -> None:
        path = filedialog.askopenfilename(
            title="选择外挂字幕文件",
            filetypes=[("字幕", "*.srt *.ass *.ssa *.vtt"), ("所有文件", "*.*")])
        if path:
            self.ext_sub_var.set(path)

    def _bitrates(self) -> tuple[float | None, int]:
        text = self.vbitrate_var.get()
        video = None if text == "高质量自动" else float(text.split()[0])
        return video, int(self.abitrate_var.get().rstrip("k"))

    def _rotate_degrees(self) -> int:
        return {"不旋转": 0, "90°": 90, "180°": 180, "270°": 270}[self.rotate_var.get()]

    def _trim(self) -> None:
        source = self._source_path()
        if source is None:
            return
        try:
            start = parse_time(self.trim_start.get())
            end = parse_time(self.trim_end.get())
        except RuntimeError as exc:
            messagebox.showwarning("爱飞视频工具", str(exc))
            return
        out = Path(self.output_var.get().strip())
        out.mkdir(parents=True, exist_ok=True)
        crop, rotate = self.crop_var.get(), self._rotate_degrees()
        vbr, abr = self._bitrates()
        self._run_task(lambda r, log, prog: trim_crop_rotate(
            source, out, start, end, crop, rotate, r, log, prog, vbr, abr))

    def _convert(self) -> None:
        source = self._source_path()
        if source is None:
            return
        out = Path(self.output_var.get().strip())
        out.mkdir(parents=True, exist_ok=True)
        fmt = self.format_var.get()
        vbr, abr = self._bitrates()
        self._run_task(lambda r, log, prog: convert_format(
            source, out, fmt, r, log, prog, vbr, abr))

    def _compress(self) -> None:
        source = self._source_path()
        if source is None:
            return
        text = self.compress_mb.get().strip()
        try:
            target = float(text) if text else None
        except ValueError:
            messagebox.showwarning("爱飞视频工具", "目标大小填数字，单位 MB")
            return
        out = Path(self.output_var.get().strip())
        out.mkdir(parents=True, exist_ok=True)
        level, codec = self.compress_level.get(), self.compress_codec.get()
        resolution = self.resolution_var.get()
        self._run_task(lambda r, log, prog: compress_video(
            source, out, target, level, codec, resolution, r, log, prog))


    def _out_dir(self) -> Path:
        out = Path(self.output_var.get().strip())
        out.mkdir(parents=True, exist_ok=True)
        return out

    def _concat_videos(self) -> None:
        exts = " ".join(f"*{e}" for e in sorted(VIDEO_EXTS))
        paths = filedialog.askopenfilenames(
            title="按顺序选择要拼接的视频",
            filetypes=[("视频", exts), ("所有文件", "*.*")])
        if len(paths) < 2:
            return
        sources = [Path(p) for p in paths]
        out = self._out_dir()
        self._run_task(lambda r, log, prog: concat_videos(
            sources, out, r, log, prog))

    def _resize_speed(self) -> None:
        source = self._source_path()
        if source is None:
            return
        try:
            width = int(self.custom_w.get()) if self.custom_w.get().strip() else None
            height = int(self.custom_h.get()) if self.custom_h.get().strip() else None
            speed = float(self.video_speed.get())
        except ValueError:
            messagebox.showwarning("爱飞视频工具", "宽高填整数，速度填数字")
            return
        out = self._out_dir()
        curve = self.curve_var.get()
        self._run_task(lambda r, log, prog: resize_speed_video(
            source, out, width, height, speed, r, log, prog, curve=curve))

    def _convert_audio(self) -> None:
        source = self._source_path()
        if source is None:
            return
        fmt, out = self.audio_fmt.get(), self._out_dir()
        self._run_task(lambda r, log, prog: convert_audio(
            source, out, fmt, r, log, prog))

    def _concat_audios(self) -> None:
        exts = " ".join(f"*{e}" for e in sorted(AUDIO_EXTS))
        paths = filedialog.askopenfilenames(
            title="按顺序选择要拼接的音频",
            filetypes=[("音频", exts), ("所有文件", "*.*")])
        if len(paths) < 2:
            return
        sources = [Path(p) for p in paths]
        out = self._out_dir()
        self._run_task(lambda r, log, prog: concat_audios(
            sources, out, r, log, prog))

    def _trim_speed_audio(self) -> None:
        source = self._source_path()
        if source is None:
            return
        try:
            start = parse_time(self.audio_start.get())
            end = parse_time(self.audio_end.get())
            speed = float(self.audio_speed.get())
        except (RuntimeError, ValueError) as exc:
            messagebox.showwarning("爱飞视频工具", str(exc))
            return
        out = self._out_dir()
        self._run_task(lambda r, log, prog: trim_speed_audio(
            source, out, start, end, speed, r, log, prog))

    def _import_subtitle(self) -> None:
        self._pick_subtitle()
        path = Path(self.ext_sub_var.get().strip())
        if not path.exists():
            return
        try:
            segments = read_subtitles(path, path)
        except Exception as exc:
            messagebox.showerror("爱飞视频工具", str(exc))
            return
        self.sub_source_var.set("已有字幕")
        self._log(f"已导入字幕 {len(segments)} 句，点开始翻译添加")

    def _export_subtitle(self) -> None:
        source = self._source_path()
        if source is None:
            return
        external = (Path(self.ext_sub_var.get().strip())
                    if self.ext_sub_var.get().strip() else None)
        fmt, out = self.export_fmt.get(), self._out_dir()

        def job(runner, log, prog):
            result = export_subtitles(source, external, out, fmt, log)
            prog(1.0)
            return result

        self._run_task(job)


    def _batch_edit(self) -> None:
        path = filedialog.askopenfilename(
            title="选择要批量编辑的字幕",
            filetypes=[("字幕", "*.srt *.ass *.ssa *.vtt"), ("所有文件", "*.*")])
        if not path:
            return
        from .subtitle_editor import SubtitleEditor
        try:
            SubtitleEditor(self, Path(path))
        except Exception as exc:
            messagebox.showerror("爱飞视频工具", str(exc))
