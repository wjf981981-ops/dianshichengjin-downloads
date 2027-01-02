from __future__ import annotations

import tkinter as tk
from tkinter import ttk


class BuildMixin:
    """主窗口视频区+音频区控件构建（与 gui.py 分文件）。"""

    def _build_video_audio(self, parent, pad):
        video = ttk.LabelFrame(parent, text="视频")
        video.pack(fill="x", **pad)
        ttk.Label(video, text="画面裁剪").grid(row=0, column=0, padx=6, pady=6)
        self.crop_var = tk.StringVar(value="原画面")
        ttk.Combobox(video, textvariable=self.crop_var, width=8, state="readonly",
                     values=["原画面", "16:9", "9:16", "1:1", "4:3", "3:4"]).grid(
            row=0, column=1, padx=4)
        ttk.Label(video, text="旋转").grid(row=0, column=2, padx=(12, 4))
        self.rotate_var = tk.StringVar(value="不旋转")
        ttk.Combobox(video, textvariable=self.rotate_var, width=8, state="readonly",
                     values=["不旋转", "90°", "180°", "270°"]).grid(row=0, column=3)
        ttk.Label(video, text="开始 时:分:秒.毫秒").grid(row=0, column=4, padx=(12, 4))
        self.trim_start = tk.StringVar()
        ttk.Entry(video, textvariable=self.trim_start, width=14).grid(row=0, column=5)
        ttk.Label(video, text="结束").grid(row=0, column=6, padx=(8, 4))
        self.trim_end = tk.StringVar()
        ttk.Entry(video, textvariable=self.trim_end, width=14).grid(row=0, column=7)
        ttk.Button(video, text="裁剪旋转导出", command=self._trim).grid(
            row=0, column=8, padx=10)
        ttk.Label(video, text="转换格式").grid(row=1, column=0, padx=6, pady=6)
        self.format_var = tk.StringVar(value="MP4")
        ttk.Combobox(video, textvariable=self.format_var, width=8, state="readonly",
                     values=["MP4", "MKV", "MOV", "WebM", "AVI", "GIF"]).grid(
            row=1, column=1, padx=4)
        ttk.Button(video, text="转换", command=self._convert).grid(
            row=1, column=2, padx=6)
        ttk.Label(video, text="视频码率").grid(row=1, column=3, padx=(16, 4))
        self.vbitrate_var = tk.StringVar(value="高质量自动")
        ttk.Combobox(video, textvariable=self.vbitrate_var, width=11,
                     state="readonly",
                     values=["高质量自动", "2 Mbps", "5 Mbps", "8 Mbps",
                             "12 Mbps", "20 Mbps", "40 Mbps"]).grid(row=1, column=4)
        ttk.Label(video, text="音频码率").grid(row=1, column=5, padx=(12, 4))
        self.abitrate_var = tk.StringVar(value="192k")
        ttk.Combobox(video, textvariable=self.abitrate_var, width=7,
                     state="readonly",
                     values=["128k", "192k", "256k", "320k"]).grid(row=1, column=6)

        ttk.Label(video, text="压缩").grid(row=2, column=0, padx=6, pady=6)
        self.compress_level = tk.StringVar(value="均衡压缩")
        ttk.Combobox(video, textvariable=self.compress_level, width=9,
                     state="readonly",
                     values=["轻度压缩", "均衡压缩", "强力压缩"]).grid(row=2, column=1)
        ttk.Label(video, text="目标大小 MB").grid(row=2, column=2, padx=(12, 4))
        self.compress_mb = tk.StringVar()
        ttk.Entry(video, textvariable=self.compress_mb, width=8).grid(row=2, column=3)
        ttk.Label(video, text="编码").grid(row=2, column=4, padx=(12, 4))
        self.compress_codec = tk.StringVar(value="H.264")
        ttk.Combobox(video, textvariable=self.compress_codec, width=8,
                     state="readonly", values=["H.264", "H.265", "AV1", "VP9", "VP8", "MPEG-4",
                             "ProRes", "DNxHD", "MJPEG", "WMV", "Theora"]).grid(row=2, column=5)
        ttk.Button(video, text="压缩视频", command=self._compress).grid(
            row=2, column=6, padx=10)

        ttk.Button(video, text="拼接视频（多选）", command=self._concat_videos).grid(
            row=3, column=0, columnspan=2, padx=6, pady=6)
        ttk.Label(video, text="宽").grid(row=3, column=2, padx=(12, 4))
        self.custom_w = tk.StringVar()
        ttk.Entry(video, textvariable=self.custom_w, width=7).grid(row=3, column=3)
        ttk.Label(video, text="高").grid(row=3, column=4, padx=(8, 4))
        self.custom_h = tk.StringVar()
        ttk.Entry(video, textvariable=self.custom_h, width=7).grid(row=3, column=5)
        ttk.Label(video, text="速度").grid(row=3, column=6, padx=(12, 4))
        self.video_speed = tk.StringVar(value="1.0")
        ttk.Combobox(video, textvariable=self.video_speed, width=6,
                     values=["0.25", "0.5", "0.75", "1.0", "1.25", "1.5",
                             "2.0", "3.0", "4.0"]).grid(row=3, column=7)
        self.curve_var = tk.StringVar(value="匀速")
        ttk.Combobox(video, textvariable=self.curve_var, width=13,
                     state="readonly",
                     values=["匀速", "先慢后快", "先快后慢", "中间慢两头快",
                             "中间快两头慢"]).grid(row=3, column=8, padx=6)
        ttk.Button(video, text="调整宽高速度", command=self._resize_speed).grid(
            row=3, column=9, padx=10)

        audio = ttk.LabelFrame(parent, text="音频")
        audio.pack(fill="x", **pad)
        ttk.Button(audio, text="视频转音频", command=self._extract_audio).grid(
            row=0, column=0, padx=6, pady=6)
        self.extract_fmt = tk.StringVar(value="MP3")
        ttk.Combobox(audio, textvariable=self.extract_fmt, width=7, state="readonly",
                     values=["MP3", "WAV", "FLAC"]).grid(row=0, column=1, padx=6)
        ttk.Button(audio, text="分离人声和伴奏", command=self._separate).grid(
            row=0, column=2, padx=6)
        self.four_stems = tk.BooleanVar(value=False)
        ttk.Checkbutton(audio, text="四轨（人声/鼓/贝斯/其他）",
                        variable=self.four_stems).grid(row=0, column=3, padx=6)
        ttk.Label(audio, text="要添加的音频").grid(row=1, column=0, padx=6, pady=6)
        self.add_audio_var = tk.StringVar()
        ttk.Entry(audio, textvariable=self.add_audio_var).grid(
            row=1, column=1, columnspan=2, sticky="ew", padx=6)
        ttk.Button(audio, text="选择音频", command=self._pick_audio).grid(
            row=1, column=3, padx=6)
        self.add_mode = tk.StringVar(value="replace")
        ttk.Radiobutton(audio, text="替换原声", value="replace",
                        variable=self.add_mode).grid(row=1, column=4, padx=6)
        ttk.Radiobutton(audio, text="与原声混音", value="mix",
                        variable=self.add_mode).grid(row=1, column=5, padx=6)
        ttk.Button(audio, text="添加到视频", command=self._add_audio).grid(
            row=1, column=6, padx=6)
        audio.columnconfigure(1, weight=1)
        ttk.Label(audio, text="转换格式").grid(row=2, column=0, padx=6, pady=6)
        self.audio_fmt = tk.StringVar(value="MP3")
        ttk.Combobox(audio, textvariable=self.audio_fmt, width=7, state="readonly",
                     values=["MP3", "WAV", "FLAC", "AAC", "OGG"]).grid(row=2, column=1)
        ttk.Button(audio, text="转换音频", command=self._convert_audio).grid(
            row=2, column=2, padx=6)
        ttk.Button(audio, text="拼接音频（多选）", command=self._concat_audios).grid(
            row=2, column=3, padx=6)
        ttk.Label(audio, text="裁剪开始").grid(row=3, column=0, padx=6, pady=6)
        self.audio_start = tk.StringVar()
        ttk.Entry(audio, textvariable=self.audio_start, width=14).grid(row=3, column=1)
        ttk.Label(audio, text="结束").grid(row=3, column=2, padx=(8, 4))
        self.audio_end = tk.StringVar()
        ttk.Entry(audio, textvariable=self.audio_end, width=14).grid(row=3, column=3)
        ttk.Label(audio, text="速度").grid(row=3, column=4, padx=(12, 4))
        self.audio_speed = tk.StringVar(value="1.0")
        ttk.Combobox(audio, textvariable=self.audio_speed, width=6,
                     values=["0.25", "0.5", "0.75", "1.0", "1.25", "1.5",
                             "2.0", "3.0", "4.0"]).grid(row=3, column=5)
        ttk.Button(audio, text="裁剪调速音频", command=self._trim_speed_audio).grid(
            row=3, column=6, padx=6)

        return audio
