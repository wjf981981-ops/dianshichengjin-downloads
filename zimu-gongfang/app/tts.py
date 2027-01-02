from __future__ import annotations
"""文本朗读：本地系统语音合成，不联网、不装额外包。

Windows 用系统自带 SAPI（PowerShell System.Speech，中文系统自带
中文语音）；macOS 用 say；Linux 用 espeak-ng/espeak（装了才有）。
文本与输出路径走环境变量传给子进程，不拼进命令字符串，
文本里带引号/分号也不会变成命令。无可用引擎时 available()
返回 None，界面隐藏入口，不留假按钮。
"""
import os
import shutil
import subprocess
import sys
from pathlib import Path

_PS_SPEAK = (
    "Add-Type -AssemblyName System.Speech; "
    "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
    "if ($env:AIFEI_TTS_OUT) { $s.SetOutputToWaveFile($env:AIFEI_TTS_OUT) }; "
    "$s.Speak($env:AIFEI_TTS_TEXT); $s.Dispose()")


def available() -> str | None:
    """可用引擎名（sapi/say/espeak），没有返回 None。"""
    if sys.platform.startswith("win"):
        return "sapi" if (shutil.which("powershell")
                          or shutil.which("pwsh")) else None
    if sys.platform == "darwin":
        return "say" if shutil.which("say") else None
    return "espeak" if (shutil.which("espeak-ng")
                        or shutil.which("espeak")) else None


def _command(text: str, out: Path | None) -> tuple[list[str], dict]:
    engine = available()
    if engine is None:
        raise RuntimeError("这台电脑没有可用的本地朗读引擎")
    env = dict(os.environ, AIFEI_TTS_TEXT=text,
               AIFEI_TTS_OUT=str(out) if out else "")
    if engine == "sapi":
        shell = shutil.which("powershell") or shutil.which("pwsh")
        return ([shell, "-NoProfile", "-NonInteractive",
                 "-Command", _PS_SPEAK], env)
    if engine == "say":
        cmd = ["say"]
        if out:
            cmd += ["-o", str(out), "--data-format=LEI16@22050"]
        return cmd + [text], env
    exe = shutil.which("espeak-ng") or shutil.which("espeak")
    cmd = [exe, "-v", "cmn"]
    if out:
        cmd += ["-w", str(out)]
    return cmd + [text], env


def speak(text: str) -> subprocess.Popen:
    """开始朗读（后台进程，调用方可 terminate 停止）。"""
    text = (text or "").strip()
    if not text:
        raise RuntimeError("先输入要朗读的文字")
    cmd, env = _command(text, None)
    return subprocess.Popen(cmd, env=env, stdout=subprocess.DEVNULL,
                            stderr=subprocess.PIPE, text=True,
                            encoding="utf-8", errors="replace")


def synthesize_to_wav(text: str, out: Path) -> Path:
    """朗读合成保存为 wav 文件，失败抛错不留空文件冒充成品。"""
    text = (text or "").strip()
    if not text:
        raise RuntimeError("先输入要朗读的文字")
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    cmd, env = _command(text, out)
    result = subprocess.run(cmd, env=env, capture_output=True,
                            text=True, encoding="utf-8",
                            errors="replace", timeout=600)
    if result.returncode != 0 or not out.exists() \
            or out.stat().st_size == 0:
        out.unlink(missing_ok=True)
        raise RuntimeError("朗读合成失败："
                           + (result.stderr or "").strip()[-300:])
    return out


class TtsMixin:
    """文本朗读面板（宿主须有 messages 队列）：本地引擎可用才建入口。"""

    def _build_tts(self, body, pad) -> None:
        if not available():
            return
        import tkinter as tk
        from tkinter import ttk
        frame = ttk.LabelFrame(body, text="文本朗读")
        frame.pack(fill="x", **pad)
        self.tts_var = tk.StringVar()
        ttk.Entry(frame, textvariable=self.tts_var).grid(
            row=0, column=0, padx=6, pady=6, sticky="ew")
        frame.columnconfigure(0, weight=1)
        for col, (text, cmd) in enumerate(
                (("朗读", self._tts_speak), ("停止", self._tts_stop),
                 ("保存为音频", self._tts_save)), start=1):
            ttk.Button(frame, text=text, command=cmd).grid(
                row=0, column=col, padx=4, pady=6)

    def _tts_text(self) -> str:
        return self.tts_var.get().strip() if hasattr(self, "tts_var") else ""

    def _tts_speak(self) -> None:
        from tkinter import messagebox
        self._tts_stop()
        try:
            self._tts_proc = speak(self._tts_text())
        except Exception as exc:
            messagebox.showwarning("爱飞视频工具", str(exc))

    def _tts_stop(self) -> None:
        proc = getattr(self, "_tts_proc", None)
        if proc is not None and proc.poll() is None:
            proc.terminate()
        self._tts_proc = None

    def _tts_save(self) -> None:
        import threading
        from tkinter import filedialog, messagebox
        text = self._tts_text()
        if not text:
            messagebox.showwarning("爱飞视频工具", "先输入要朗读的文字")
            return
        path = filedialog.asksaveasfilename(
            title="保存朗读音频", defaultextension=".wav",
            filetypes=[("音频", "*.wav")])
        if not path:
            return

        def work() -> None:
            try:
                synthesize_to_wav(text, Path(path))
                self.messages.put(("log", f"朗读音频已保存：{path}"))
            except Exception as exc:
                self.messages.put(("error", str(exc)))

        threading.Thread(target=work, daemon=True).start()
