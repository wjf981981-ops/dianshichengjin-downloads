from __future__ import annotations

import tkinter as tk
from dataclasses import dataclass
from pathlib import Path
from tkinter import ttk
from typing import Callable

from .audio_repair import available_filters
from .autotune import auto_detect_key, detect_notes, snap_midi
from .media import find_tool, probe, unique_path

LogFn = Callable[[str], None]
ProgressFn = Callable[[float], None]


@dataclass
class Note:
    start: float
    end: float
    midi: float  # 原始音高
    target: float  # 编辑后音高


def detect_note_blocks(source: Path) -> list[Note]:
    """音高检测后合并成音符块。"""
    notes: list[Note] = []
    for start, end, midi in detect_notes(source):
        if not midi:
            continue
        if notes and abs(notes[-1].midi - midi) < 0.6 \
                and start - notes[-1].end < 0.25:
            notes[-1].end = end
            notes[-1].midi = (notes[-1].midi + midi) / 2
            notes[-1].target = notes[-1].midi
        else:
            notes.append(Note(start, end, midi, midi))
    return notes


def validate_notes(notes: list[Note], duration: float) -> list[Note]:
    """校验音符：不重叠、不超长、起止合法；非法直接报错不导出。"""
    ordered = sorted(notes, key=lambda n: n.start)
    cleaned: list[Note] = []
    for note in ordered:
        if note.end <= note.start:
            raise RuntimeError("有音符结束时间不比开始时间晚，请修正后再导出")
        if note.start < 0 or note.end > duration + 0.05:
            raise RuntimeError("有音符超出音频时长，请拖回范围内再导出")
        if not 24 <= note.target <= 96:
            raise RuntimeError("有音符音高超出可处理范围（C1–C7）")
        if cleaned and note.start < cleaned[-1].end - 0.01:
            raise RuntimeError("音符有重叠，请拖开后再导出")
        cleaned.append(note)
    if not cleaned:
        raise RuntimeError("没有检测到音符")
    return cleaned


def export_notes(source: Path, output_dir: Path, notes: list[Note],
                 vibrato: float, runner, log: LogFn,
                 progress: ProgressFn) -> Path:
    """按编辑结果分块（60秒）变调交叉淡化拼接导出。"""
    import tempfile
    from .autotune import CHUNK_SECONDS, _render_chunk
    info = probe(source)
    if not info.has_audio:
        raise RuntimeError("这个文件没有声音轨")
    notes = validate_notes(notes, info.duration)
    segments: list[list[float]] = []
    cursor = 0.0
    for note in notes:
        if note.start > cursor + 0.01:
            segments.append([cursor, note.start, 0.0])
        shift = (note.target - note.midi) * (1 - vibrato * 0.5)
        segments.append([note.start, note.end,
                         max(-12.0, min(12.0, shift))])
        cursor = max(cursor, note.end)
    if cursor < info.duration - 0.01:
        segments.append([cursor, info.duration, 0.0])
    use_rubber = "rubberband" in available_filters()
    log("正在按音符编辑导出…")
    with tempfile.TemporaryDirectory(prefix=".aifei-note-", dir=output_dir) as tmp:
        tmp_dir = Path(tmp)
        chunk_files = []
        starts = list(range(0, int(info.duration) + 1,
                            int(CHUNK_SECONDS)))
        for index, chunk_start in enumerate(starts):
            chunk_end = min(info.duration, chunk_start + CHUNK_SECONDS)
            if chunk_end - chunk_start < 0.05:
                continue
            part = [[max(s, chunk_start), min(e, chunk_end), sh]
                    for s, e, sh in segments
                    if min(e, chunk_end) > max(s, chunk_start)]
            if not part:
                part = [[chunk_start, chunk_end, 0.0]]
            if part[0][0] > chunk_start:
                part.insert(0, [chunk_start, part[0][0], 0.0])
            if part[-1][1] < chunk_end:
                part.append([part[-1][1], chunk_end, 0.0])
            dest = tmp_dir / f"chunk{index:04d}.flac"
            _render_chunk(source, part, chunk_end - chunk_start, dest,
                          runner, log, progress, use_rubber)
            chunk_files.append(dest)
        listing = tmp_dir / "list.txt"
        listing.write_text(
            "".join(f"file '{p.as_posix()}'\n" for p in chunk_files),
            encoding="utf-8")
        joined = tmp_dir / "joined.flac"
        runner.run_ffmpeg(
            [find_tool("ffmpeg"), "-y", "-v", "error", "-f", "concat",
             "-safe", "0", "-i", str(listing), "-c", "copy", str(joined)],
            info.duration, log, progress)
        if info.has_video:
            output = unique_path(output_dir / f"{source.stem}_音符编辑版.mp4")
            cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
                   "-i", str(source), "-i", str(joined),
                   "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
                   "-c:a", "aac", "-b:a", "256k", "-shortest",
                   "-movflags", "+faststart", str(output)]
        else:
            output = unique_path(output_dir / f"{source.stem}_音符编辑版.wav")
            cmd = [find_tool("ffmpeg"), "-y", "-v", "error",
                   "-i", str(joined), "-c:a", "pcm_s16le", str(output)]
        runner.run_ffmpeg(cmd, info.duration, log, progress)
    log(f"音符编辑导出完成：{output.name}")
    return output


class NoteEditorWindow(tk.Toplevel):
    """音符编辑：钢琴卷帘拖动改音高/时间，双击拉回调内音。"""

    def __init__(self, master, source: Path, output_dir: Path, run_task) -> None:
        super().__init__(master)
        self.title("音符编辑")
        self.geometry("1000x560")
        self.source, self.output_dir, self.run_task = source, output_dir, run_task
        self.notes = detect_note_blocks(source)
        self.duration = max((n.end for n in self.notes), default=10.0)
        self.drag: tuple[int, float, float] | None = None
        self._build()
        self._draw()

    def _build(self) -> None:
        bar = ttk.Frame(self)
        bar.pack(fill="x", padx=8, pady=6)
        ttk.Button(bar, text="一键全部修正", command=self._fix_all).pack(side="left")
        ttk.Label(bar, text="颤音保留").pack(side="left", padx=(16, 4))
        self.vibrato = tk.DoubleVar(value=0.5)
        ttk.Scale(bar, from_=0, to=1, variable=self.vibrato,
                  length=160).pack(side="left")
        ttk.Button(bar, text="导出", command=self._export).pack(
            side="left", padx=16)
        self.status = ttk.Label(bar, text=f"检测到 {len(self.notes)} 个音符")
        self.status.pack(side="left", padx=10)
        self.canvas = tk.Canvas(self, bg="#14181f", highlightthickness=0)
        self.canvas.pack(fill="both", expand=True, padx=8, pady=8)
        self.canvas.bind("<ButtonPress-1>", self._press)
        self.canvas.bind("<B1-Motion>", self._move)
        self.canvas.bind("<Double-Button-1>", self._double)
        self.canvas.bind("<Configure>", lambda _e: self._draw())

    def _geometry(self):
        width = max(100, self.canvas.winfo_width())
        height = max(100, self.canvas.winfo_height())
        midis = [n.target for n in self.notes] or [60]
        low, high = min(midis) - 4, max(midis) + 4
        return width, height, low, high

    def _xy(self, note: Note):
        width, height, low, high = self._geometry()
        x0 = note.start / self.duration * width
        x1 = note.end / self.duration * width
        y = height - (note.target - low) / (high - low) * height
        return x0, x1, y

    def _draw(self) -> None:
        self.canvas.delete("all")
        width, height, low, high = self._geometry()
        for midi in range(int(low), int(high) + 1):
            y = height - (midi - low) / (high - low) * height
            color = "#2a3040" if midi % 12 in (0, 2, 4, 5, 7, 9, 11) else "#1d222c"
            self.canvas.create_line(0, y, width, y, fill=color)
        for note in self.notes:
            x0, x1, y = self._xy(note)
            self.canvas.create_rectangle(
                x0, y - 9, max(x1, x0 + 8), y + 9, fill="#f5c542",
                outline="#8a6d1f")

    def _hit(self, event) -> int | None:
        for i, note in enumerate(self.notes):
            x0, x1, y = self._xy(note)
            if x0 - 4 <= event.x <= x1 + 4 and abs(event.y - y) <= 12:
                return i
        return None

    def _press(self, event) -> None:
        index = self._hit(event)
        if index is not None:
            note = self.notes[index]
            self.drag = (index, event.x, event.y)
            self._drag_note = (note.start, note.target)

    def _move(self, event) -> None:
        if not self.drag:
            return
        index, start_x, start_y = self.drag
        width, height, low, high = self._geometry()
        note = self.notes[index]
        orig_start, orig_target = self._drag_note
        if abs(event.y - start_y) > abs(event.x - start_x):
            delta = (start_y - event.y) / height * (high - low)
            note.target = max(24, min(96, round(orig_target + delta)))
        else:
            delta_t = (event.x - start_x) / width * self.duration
            length = note.end - note.start
            low = self.notes[index - 1].end if index else 0.0
            high = (self.notes[index + 1].start
                    if index + 1 < len(self.notes) else self.duration)
            note.start = max(low, min(orig_start + delta_t,
                                      high - length))
            note.end = note.start + length
        self._draw()

    def _double(self, event) -> None:
        index = self._hit(event)
        if index is None:
            return
        key, minor = auto_detect_key(
            [(n.start, n.end, n.midi) for n in self.notes])
        note = self.notes[index]
        note.target = snap_midi(note.midi, key, minor)
        self._draw()

    def _fix_all(self) -> None:
        key, minor = auto_detect_key(
            [(n.start, n.end, n.midi) for n in self.notes])
        for note in self.notes:
            note.target = snap_midi(note.midi, key, minor)
        self.status.configure(
            text=f"已按 {key}{'小调' if minor else '大调'} 全部修正")
        self._draw()

    def _export(self) -> None:
        source, out = self.source, self.output_dir
        notes = list(self.notes)
        vibrato = float(self.vibrato.get())
        out.mkdir(parents=True, exist_ok=True)
        self.run_task(lambda r, log, prog: export_notes(
            source, out, notes, vibrato, r, log, prog))
