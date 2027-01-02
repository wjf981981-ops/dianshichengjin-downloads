from __future__ import annotations

import json
import shutil
import subprocess
import tkinter as tk
from dataclasses import asdict, dataclass
from pathlib import Path
from tkinter import filedialog, messagebox, ttk
from typing import Callable

from .audio_repair import safe_name, templates_dir
from .media import find_tool, probe

LogFn = Callable[[str], None]


@dataclass
class VoiceModel:
    name: str
    pth: str
    index: str = ""


@dataclass
class ConvertParams:
    pitch_shift: int = 0  # 半音
    index_rate: float = 0.75  # 检索比例
    filter_radius: int = 3  # 滤波半径


def models_dir() -> Path:
    folder = templates_dir() / "voice_models"
    folder.mkdir(parents=True, exist_ok=True)
    return folder


def _registry() -> Path:
    return models_dir() / "models.json"


def list_models() -> list[VoiceModel]:
    path = _registry()
    if not path.exists():
        return []
    try:
        return [VoiceModel(**item)
                for item in json.loads(path.read_text(encoding="utf-8"))]
    except Exception:
        return []


def _save_registry(models: list[VoiceModel]) -> None:
    _registry().write_text(
        json.dumps([asdict(m) for m in models], ensure_ascii=False, indent=1),
        encoding="utf-8")


def import_model(pth: Path, index: Path | None = None) -> VoiceModel:
    if pth.suffix.lower() != ".pth" or not pth.exists():
        raise RuntimeError("请选择 .pth 音色模型文件")
    dest = models_dir() / f"{safe_name(pth.stem)}.pth"
    if dest.resolve() != pth.resolve():
        shutil.copy2(pth, dest)
    index_dest = ""
    if index and index.exists():
        target = models_dir() / f"{safe_name(index.stem)}.index"
        if target.resolve() != index.resolve():
            shutil.copy2(index, target)
        index_dest = str(target)
    model = VoiceModel(pth.stem, str(dest), index_dest)
    models = [m for m in list_models() if m.name != model.name] + [model]
    _save_registry(models)
    return model


def delete_model(name: str) -> bool:
    models = list_models()
    kept = [m for m in models if m.name != name]
    if len(kept) == len(models):
        return False
    for model in models:
        if model.name == name:
            for path in (model.pth, model.index):
                if path and Path(path).exists():
                    Path(path).unlink()
    _save_registry(kept)
    return True


def prepare_training_data(source: Path, output_dir: Path, runner,
                          log: LogFn, progress) -> Path:
    """训练数据准备：干声切成 10 秒片段，供外部 RVC 训练用。"""
    info = probe(source)
    if not info.has_audio:
        raise RuntimeError("先选一段干声录音")
    folder = output_dir / f"{source.stem}_训练数据"
    folder.mkdir(parents=True, exist_ok=True)
    cmd = [find_tool("ffmpeg"), "-y", "-v", "error", "-i", str(source),
           "-vn", "-ac", "1", "-ar", "40000", "-f", "segment",
           "-segment_time", "10", str(folder / "片段%04d.wav")]
    log("正在切分干声…")
    runner.run_ffmpeg(cmd, info.duration, log, progress)
    count = len(list(folder.glob("片段*.wav")))
    log(f"已切分 {count} 个片段，放在 {folder}")
    return folder


class VoiceManagerWindow(tk.Toplevel):
    """音色模型管理：导入/删除模型、转换参数、训练数据准备。"""

    def __init__(self, master, source: Path | None, output_dir: Path,
                 run_task) -> None:
        super().__init__(master)
        self.title("音色转换")
        self.geometry("720x560")
        self.source, self.output_dir, self.run_task = source, output_dir, run_task
        self._build()
        self._refresh()

    def _build(self) -> None:
        ttk.Label(self, text="音色模型").pack(anchor="w", padx=10, pady=(10, 2))
        self.listbox = tk.Listbox(self, height=8)
        self.listbox.pack(fill="x", padx=10)
        bar = ttk.Frame(self)
        bar.pack(fill="x", padx=10, pady=6)
        ttk.Button(bar, text="导入模型", command=self._import).pack(side="left")
        ttk.Button(bar, text="删除模型", command=self._delete).pack(
            side="left", padx=8)
        self.hint = ttk.Label(self, text="")
        self.hint.pack(anchor="w", padx=10)

        params = ttk.LabelFrame(self, text="转换参数")
        params.pack(fill="x", padx=10, pady=10)
        self.pitch_var = tk.IntVar(value=0)
        self.index_var = tk.DoubleVar(value=0.75)
        self.radius_var = tk.IntVar(value=3)
        for row, (label, var, lo, hi) in enumerate([
                ("音高偏移（半音）", self.pitch_var, -12, 12),
                ("检索比例", self.index_var, 0, 1),
                ("滤波半径", self.radius_var, 0, 7)]):
            ttk.Label(params, text=label).grid(row=row, column=0, padx=8, pady=4)
            ttk.Scale(params, from_=lo, to=hi, variable=var,
                      length=260).grid(row=row, column=1)
            value = ttk.Label(params, text=str(var.get()), width=6)
            value.grid(row=row, column=2)
            var.trace_add("write", lambda *_a, v=var, lab=value:
                          lab.configure(text=f"{v.get():.2f}" if isinstance(
                              v.get(), float) else str(v.get())))
        ttk.Button(self, text="开始转换", command=self._convert).pack(pady=6)

        train = ttk.LabelFrame(self, text="训练自己的音色")
        train.pack(fill="x", padx=10, pady=6)
        ttk.Label(train, text="准备 10 分钟以上干净干声（无伴奏、无混响），"
                              "切分好的片段导入 RVC 训练，训好的 .pth "
                              "模型在上方导入使用").pack(
            anchor="w", padx=8, pady=4)
        ttk.Button(train, text="切分干声做训练数据",
                   command=self._prepare).pack(anchor="w", padx=8, pady=6)

    def _refresh(self) -> None:
        self.models = list_models()
        self.listbox.delete(0, "end")
        for model in self.models:
            self.listbox.insert("end", model.name)
        self.hint.configure(
            text="" if self.models else
            "还没有音色模型：点「导入模型」选择你的 .pth 模型文件"
            "（可同时选 .index 检索文件）")

    def _selected(self) -> VoiceModel | None:
        selection = self.listbox.curselection()
        return self.models[selection[0]] if selection else None

    def _import(self) -> None:
        pth = filedialog.askopenfilename(
            parent=self, title="选择音色模型（.pth）",
            filetypes=[("音色模型", "*.pth"), ("所有文件", "*.*")])
        if not pth:
            return
        index = filedialog.askopenfilename(
            parent=self, title="选择检索文件（.index，可取消）",
            filetypes=[("检索文件", "*.index"), ("所有文件", "*.*")])
        if not messagebox.askyesno(
                "音色转换",
                ".pth 模型加载可能执行模型内代码。\n"
                "只导入你自己训练或已授权、来源可信的模型。继续导入？",
                parent=self):
            return
        try:
            import_model(Path(pth), Path(index) if index else None)
        except Exception as exc:
            messagebox.showerror("音色转换", str(exc), parent=self)
            return
        self._refresh()

    def _delete(self) -> None:
        model = self._selected()
        if model and delete_model(model.name):
            self._refresh()

    def collect_params(self) -> ConvertParams:
        return ConvertParams(int(self.pitch_var.get()),
                             float(self.index_var.get()),
                             int(self.radius_var.get()))

    def _convert(self) -> None:
        model = self._selected()
        if model is None:
            messagebox.showinfo(
                "音色转换", "先导入并选中一个音色模型", parent=self)
            return
        if self.source is None:
            messagebox.showinfo("音色转换", "先在主界面选择文件", parent=self)
            return
        from .voice_convert import convert_voice
        source, out, params = self.source, self.output_dir, self.collect_params()
        out.mkdir(parents=True, exist_ok=True)
        self.run_task(lambda r, log, prog: convert_voice(
            source, out, Path(model.pth), r, log, prog,
            index_path=Path(model.index) if model.index else None,
            params=params))

    def _prepare(self) -> None:
        if self.source is None:
            messagebox.showinfo("音色转换", "先在主界面选择干声文件", parent=self)
            return
        source, out = self.source, self.output_dir
        out.mkdir(parents=True, exist_ok=True)
        self.run_task(lambda r, log, prog: prepare_training_data(
            source, out, r, log, prog))
