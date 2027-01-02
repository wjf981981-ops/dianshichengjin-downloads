"""组装爱飞双产品 Windows 安装包 staging 目录。

用法：python3 installer/build_installer.py [video|tune|all]（默认 all）
- video 爱飞视频工具：main.py，stage-video/，依赖全套（去 sounddevice）
- tune  爱飞修音：tune_main.py，stage-tune/，只留 numpy+sounddevice 等

前置下载（放 installer-build/dl 与 wheels）：
- python.nupkg：nuget.org python 3.12.10（完整 Lib，含 pip，缺 tkinter）
- tcltk.msi：python.org 官方 amd64 tcltk.msi，用 7z 解出 cab 后再解 cab
  到 installer-build/tcltk-cab（文件名以 _ 编码路径）
- ffmpeg-essentials.zip：gyan.dev essentials 静态构建
- wheels/：pip download --platform win_amd64 --python-version 3.12 的依赖包
产物 staging 布局即安装目录布局：根目录放重命名的 pythonw（爱飞视频工具.exe）、
python312.dll、Lib/、DLLs/、tcl/、app/、bin/ffmpeg.exe 等。
"""
from __future__ import annotations

import shutil
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUILD = ROOT / "installer-build"
# 修音实际 import 的第三方包：numpy（autotune/realtime）、
# sounddevice（realtime，+cffi/pycparser）。其余不进修音包。
TUNE_WHEELS = ("numpy-", "sounddevice-", "cffi-", "pycparser-")
VIDEO_SKIP_WHEELS = ("sounddevice-", "cffi-", "pycparser-")  # 实时修音归修音版
PRODUCTS = {
    "video": {"exe": "爱飞视频工具.exe", "entry": "main.py", "icon": "icon.ico",
              "stage": BUILD / "stage-video", "migan": True,
              "checks": ["Lib/site-packages/onnxruntime/__init__.py",
                         "Lib/site-packages/faster_whisper/__init__.py",
                         "Lib/site-packages/cv2/__init__.py",
                         "Lib/site-packages/ctranslate2/__init__.py",
                         "Lib/site-packages/sentencepiece/__init__.py",
                         "models/migan_pipeline_v2.onnx"],
              "absent": ["Lib/site-packages/_sounddevice.py"]},
    "tune": {"exe": "爱飞修音.exe", "entry": "tune_main.py",
             "icon": "icon_tune.ico", "stage": BUILD / "stage-tune",
             "migan": False,
             "checks": ["Lib/site-packages/numpy/__init__.py",
                        "Lib/site-packages/sounddevice.py"],
             "absent": ["Lib/site-packages/cv2",
                        "Lib/site-packages/onnxruntime",
                        "Lib/site-packages/faster_whisper",
                        "Lib/site-packages/ctranslate2",
                        "Lib/site-packages/sentencepiece",
                        "models/migan_pipeline_v2.onnx"]},
}
STAGE = BUILD / "stage-video"  # build() 内按产品重置

SKIP_LIB = {"idlelib", "turtledemo", "lib2to3", "ensurepip", "venv",
            "test", "tests", "__pycache__"}
SKIP_PKG_DIRS = {"tests", "test", "__pycache__", "testing"}


def copy_python() -> None:
    with zipfile.ZipFile(BUILD / "dl" / "python.nupkg") as z:
        for info in z.infolist():
            name = info.filename
            if not name.startswith("tools/") or name.endswith("/"):
                continue
            rel = name[len("tools/"):]
            parts = Path(rel).parts
            if parts[0] in {"include", "libs"}:
                continue
            if len(parts) > 1 and parts[0] == "Lib" and parts[1] in SKIP_LIB:
                continue
            if "__pycache__" in parts:
                continue
            target = STAGE / rel
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(z.read(info))
    # pythonw 改名成软件本体，python.exe 保留给人声分离等子进程用
    shutil.copy(STAGE / "pythonw.exe", STAGE / CFG["exe"])


def copy_tkinter() -> None:
    """把官方 tcltk.msi 解出的文件按原路径放回。"""
    cab = BUILD / "tcltk-cab"
    for src in cab.iterdir():
        name = src.name
        if name.startswith("Lib_idlelib") or name.startswith("Lib_turtledemo"):
            continue
        if name in {"_tkinter.lib"}:
            continue
        if name == "_tkinter.pyd":
            dest = STAGE / "DLLs" / name
        elif name in {"tcl86t.dll", "tk86t.dll", "zlib1.dll"}:
            dest = STAGE / "DLLs" / name
        elif name.startswith("Lib_tkinter_"):
            dest = STAGE / "Lib" / "tkinter" / name[len("Lib_tkinter_"):]
        elif name.startswith("tcl_"):
            # tcl_tcl8.6_encoding_cp936.enc -> tcl/tcl8.6/encoding/cp936.enc
            rest = name[len("tcl_"):]
            head, _, tail = rest.partition("_")
            if head in {"nmake"}:
                continue
            sub, _, fname = tail.partition("_")
            if fname:
                dest = STAGE / "tcl" / head / sub / fname
            else:
                dest = STAGE / "tcl" / head / tail
        else:
            continue
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(src, dest)


def copy_wheels(product: str) -> None:
    site = STAGE / "Lib" / "site-packages"
    for wheel in sorted((BUILD / "wheels").glob("*.whl")):
        if wheel.name.startswith("onnxruntime-"):
            continue  # 与 onnxruntime-directml 同模块，只留 DirectML 版
        if product == "tune" and not wheel.name.startswith(TUNE_WHEELS):
            continue
        if product == "video" and wheel.name.startswith(VIDEO_SKIP_WHEELS):
            continue
        with zipfile.ZipFile(wheel) as z:
            for info in z.infolist():
                parts = Path(info.filename).parts
                if info.filename.endswith("/") or "__pycache__" in parts:
                    continue
                if any(p in SKIP_PKG_DIRS for p in parts[1:]):
                    continue
                target = site / info.filename
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(z.read(info))


def copy_ffmpeg() -> None:
    with zipfile.ZipFile(BUILD / "dl" / "ffmpeg-essentials.zip") as z:
        for info in z.infolist():
            base = Path(info.filename).name
            if base in {"ffmpeg.exe", "ffprobe.exe"}:
                target = STAGE / "bin" / base
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(z.read(info))
            elif base == "LICENSE":
                target = STAGE / "bin" / "ffmpeg-LICENSE.txt"
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(z.read(info))


def copy_app() -> None:
    for name in [CFG["entry"], "使用说明.txt"]:
        shutil.copy(ROOT / name, STAGE / name)
    shutil.copytree(ROOT / "app", STAGE / "app",
                    ignore=shutil.ignore_patterns("__pycache__"))
    (STAGE / "assets").mkdir(exist_ok=True)
    shutil.copy(ROOT / "assets" / CFG["icon"], STAGE / "assets" / CFG["icon"])
    # templates 两套都带（视频=字幕样式，修音=修音模板/音色模型），
    # 装在 %LOCALAPPDATA% 下可写；卸载只删自己目录，不动共享模型目录
    shutil.copytree(ROOT / "templates", STAGE / "templates",
                    ignore=shutil.ignore_patterns("__pycache__"))
    (STAGE / "models").mkdir(exist_ok=True)
    # RNNoise AI 降噪模型两套都带（300KB）
    shutil.copy(ROOT / "models" / "rnnoise-cb.rnnn",
                STAGE / "models" / "rnnoise-cb.rnnn")
    if CFG["migan"]:
        shutil.copy(ROOT / "models" / "migan_pipeline_v2.onnx",
                    STAGE / "models" / "migan_pipeline_v2.onnx")


CFG: dict = PRODUCTS["video"]


def build(product: str) -> None:
    global STAGE, CFG
    CFG = PRODUCTS[product]
    STAGE = CFG["stage"]
    if STAGE.exists():
        shutil.rmtree(STAGE)
    STAGE.mkdir(parents=True)
    copy_python()
    copy_tkinter()
    copy_wheels(product)
    copy_ffmpeg()
    copy_app()
    total = sum(p.stat().st_size for p in STAGE.rglob("*") if p.is_file())
    count = sum(1 for p in STAGE.rglob("*") if p.is_file())
    print(f"[{product}] stage: {count} files, {total / 1048576:.0f} MB")
    checks = [CFG["exe"], "python312.dll", "Lib/tkinter/__init__.py",
              "DLLs/_tkinter.pyd", "DLLs/tcl86t.dll", "tcl/tcl8.6/init.tcl",
              "tcl/tk8.6/tk.tcl", "bin/ffmpeg.exe", "bin/ffprobe.exe",
              "Lib/site-packages/pip/__init__.py", CFG["entry"],
              f"assets/{CFG['icon']}"] + CFG["checks"]
    bad = 0
    for check in checks:
        ok = (STAGE / check).exists()
        bad += not ok
        print(("OK  " if ok else "MISS"), check)
    for absent in CFG["absent"]:
        ok = not (STAGE / absent).exists()
        bad += not ok
        print(("OK  " if ok else "LEAK"), "absent:", absent)
    if bad:
        raise SystemExit(f"[{product}] {bad} checks failed")


def main() -> None:
    which = sys.argv[1] if len(sys.argv) > 1 else "all"
    for product in (PRODUCTS if which == "all" else [which]):
        build(product)


if __name__ == "__main__":
    main()
