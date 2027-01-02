from __future__ import annotations

import queue
import threading
import tkinter as tk
from pathlib import Path
from tkinter import filedialog, messagebox, ttk

from .pipeline import Runner


class ShellMixin:
    """两套软件共用的窗口外壳：底部开始/停止/进度/日志固定，
    中间内容可滚动，任务线程与消息轮询。子类设 app_name/icon_file。"""

    app_name = "爱飞"
    icon_file = "icon.ico"
    start_text = "开始"
    tutorial_steps: list = []

    def _init_shell(self, title: str, geometry: str,
                    minsize: tuple[int, int]) -> None:
        self.title(title)
        try:
            icon = (Path(__file__).resolve().parent.parent
                    / "assets" / self.icon_file)
            if icon.exists():
                self.iconbitmap(default=str(icon))
        except Exception:
            pass
        self.geometry(geometry)
        self.minsize(*minsize)
        self.runner = Runner()
        self.messages: queue.Queue = queue.Queue()

    def _build_shell(self) -> ttk.Frame:
        """建固定底部与滚动区，返回可往里放控件的 body。"""
        pad = {"padx": 10, "pady": 6}
        top = ttk.Frame(self)
        top.pack(side="top", fill="x", padx=10, pady=(6, 0))
        ttk.Button(top, text="教程", command=self._open_tutorial).pack(
            side="right")
        bottom = ttk.Frame(self)
        bottom.pack(side="bottom", fill="x", **pad)
        self.start_btn = ttk.Button(bottom, text=self.start_text,
                                    command=self._start)
        self.start_btn.pack(side="left")
        self.stop_btn = ttk.Button(bottom, text="停止",
                                   command=self.runner.stop,
                                   state="disabled")
        self.stop_btn.pack(side="left", padx=8)
        self.progress = ttk.Progressbar(bottom, maximum=1.0)
        self.progress.pack(side="left", fill="x", expand=True, padx=8)
        self.eta_label = ttk.Label(bottom, text="")
        self.eta_label.pack(side="left", padx=4)
        self.log = tk.Text(self, height=3, state="disabled")
        self.log.pack(side="bottom", fill="x", padx=10, pady=(0, 4))
        scroll = tk.Canvas(self, highlightthickness=0)
        scrollbar = ttk.Scrollbar(self, orient="vertical",
                                  command=scroll.yview)
        scroll.configure(yscrollcommand=scrollbar.set)
        scrollbar.pack(side="right", fill="y")
        scroll.pack(side="left", fill="both", expand=True)
        body = ttk.Frame(scroll)
        window_id = scroll.create_window((0, 0), window=body, anchor="nw")
        state = {}
        def _body_cfg(_e):
            region = scroll.bbox("all")
            if state.get("region") != region:
                state["region"] = region
                scroll.configure(scrollregion=region)
        def _scroll_cfg(e):
            if state.get("width") != e.width:
                state["width"] = e.width
                scroll.itemconfigure(window_id, width=e.width)
        body.bind("<Configure>", _body_cfg)
        scroll.bind("<Configure>", _scroll_cfg)
        def _wheel(e):
            # 下拉框/日志/输入框上的滚轮不劫持，避免界面卡和误滚
            if e.widget.winfo_class() in {"TCombobox", "Text", "TEntry",
                                          "Listbox"}:
                return
            scroll.yview_scroll(-1 if e.delta > 0 else 1, "units")
        scroll.bind_all("<MouseWheel>", _wheel)
        self.body = body
        return body

    def _open_tutorial(self) -> None:
        from .tutorial import open_tutorial
        open_tutorial(self, f"{self.app_name}教程", self.tutorial_steps)

    def _build_source_rows(self, body, source_label: str,
                           pick_command, output_default: str) -> None:
        pad = {"padx": 10, "pady": 6}
        top = ttk.Frame(body)
        top.pack(fill="x", **pad)
        ttk.Label(top, text=source_label).grid(row=0, column=0, sticky="w")
        self.source_var = tk.StringVar()
        ttk.Entry(top, textvariable=self.source_var).grid(
            row=0, column=1, sticky="ew", padx=8)
        ttk.Button(top, text="选择文件", command=pick_command).grid(
            row=0, column=2)
        ttk.Label(top, text="输出文件夹").grid(
            row=1, column=0, sticky="w", pady=6)
        self.output_var = tk.StringVar(value=output_default)
        ttk.Entry(top, textvariable=self.output_var).grid(
            row=1, column=1, sticky="ew", padx=8)
        ttk.Button(top, text="选择文件夹",
                   command=self._pick_output).grid(row=1, column=2)
        top.columnconfigure(1, weight=1)

    def _pick_output(self) -> None:
        path = filedialog.askdirectory(title="选择输出文件夹")
        if path:
            self.output_var.set(path)

    def _source_path(self) -> Path | None:
        path = Path(self.source_var.get().strip())
        if not path.exists():
            messagebox.showwarning(self.app_name, "先选择文件")
            return None
        return path

    def _out_dir(self) -> Path:
        out = Path(self.output_var.get().strip())
        out.mkdir(parents=True, exist_ok=True)
        return out

    def _run_task(self, fn) -> None:
        self.runner = Runner()
        self.stop_btn.configure(command=self.runner.stop)
        self.start_btn.configure(state="disabled")
        self.stop_btn.configure(state="normal")
        self.progress.configure(value=0)
        self._task_started = __import__("time").monotonic()
        if hasattr(self, "eta_label"):
            self.eta_label.configure(text="预计剩余 计算中")

        def work() -> None:
            try:
                result = fn(self.runner,
                            lambda text: self.messages.put(("log", text)),
                            lambda value: self.messages.put(
                                ("progress", value)))
                outputs = result if isinstance(result, list) else [result]
                self.messages.put(("done", outputs))
            except Exception as exc:
                self.messages.put(("error", exc))

        threading.Thread(target=work, daemon=True).start()

    def _log(self, text: str) -> None:
        # 日志批量刷新节流：攒 100ms 一次写入，不逐行堵 UI
        if not hasattr(self, "_log_buffer"):
            self._log_buffer: list[str] = []
            self._log_after = None
        self._log_buffer.append(text)
        if self._log_after is None:
            self._log_after = self.after(250, self._flush_log)

    def _flush_log(self) -> None:
        self._log_after = None
        if not self._log_buffer:
            return
        text = "\n".join(self._log_buffer) + "\n"
        self._log_buffer.clear()
        self.log.configure(state="normal")
        self.log.insert("end", text)
        self.log.see("end")
        self.log.configure(state="disabled")

    def _poll(self) -> None:
        try:
            while True:
                kind, payload = self.messages.get_nowait()
                if kind == "log":
                    self._log(str(payload))
                elif kind == "progress":
                    value = float(payload)
                    if abs(value - float(self.progress.cget("value"))) > 0.002:
                        self.progress.configure(value=value)
                    if hasattr(self, "eta_label"):
                        from .perf import EtaTracker, format_eta
                        tracker = EtaTracker()
                        tracker.start = getattr(
                            self, "_task_started", tracker.start)
                        self.eta_label.configure(
                            text=format_eta(tracker.remaining(value)))
                elif kind == "mark":
                    self._on_mark(payload)
                elif kind == "preview":
                    self._on_preview(payload)
                elif kind == "preview_error":
                    self._on_preview_error(payload)
                elif kind == "done":
                    self.start_btn.configure(state="normal")
                    self.stop_btn.configure(state="disabled")
                    # QC 状态闭环：弹窗读 .qc.status，与日志同一判定
                    from .master_qc import completion_verdict
                    level, text = completion_verdict(payload)
                    self._log(text.replace("\n", "：", 1))
                    show = {"FAIL": messagebox.showerror,
                            "REVIEW": messagebox.showwarning}.get(
                                level, messagebox.showinfo)
                    self._on_done(payload)  # 先上轨显示计数，再弹窗
                    show(self.app_name, text)
                elif kind == "error":
                    self.start_btn.configure(state="normal")
                    self.stop_btn.configure(state="disabled")
                    self._log(str(payload))
                    # 带分轨 outputs 的错误（对话0句）照样上轨显示
                    outputs = getattr(payload, "outputs", None)
                    if outputs is not None:
                        self._on_done(outputs)
                    messagebox.showerror(self.app_name, str(payload))
        except queue.Empty:
            pass
        self.after(120, self._poll)

    def _on_mark(self, payload) -> None:  # 视频工具覆写（水印框）
        pass

    def _on_done(self, outputs) -> None:  # 修音覆写（修后波形轨道）
        pass

    def _on_preview(self, payload) -> None:  # 视频工具覆写
        pass

    def _on_preview_error(self, payload) -> None:
        pass
