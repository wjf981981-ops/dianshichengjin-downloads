from __future__ import annotations

"""项目缓存与单成品导出。

规矩（用户投诉成品到处是视频后定死）：
- 中间产物（人声轨、识别缓存、ASS/SRT、去水印中间视频、导出临时文件）
  只进用户缓存区的项目目录，绝不在输出目录/桌面建缓存文件夹；
- 成品文件名确定性（源名_字幕版.mp4），重复导出覆盖同一个文件，
  不生成 (2)(3) 增殖；
- 导出先写缓存临时文件，成功后原子移动到输出目录，
  失败不留半成品视频，已有成品也不被失败导出破坏。
"""

import hashlib
import os
import shutil
import sys
import uuid
from pathlib import Path, PureWindowsPath

# 测试/高级用户可指定缓存根目录（projects 层），默认走系统用户缓存区
CACHE_DIR_ENV = "AIFEI_VIDEO_CACHE_DIR"


def cache_root(env: dict | None = None,
               platform: str | None = None) -> Path:
    """项目缓存根目录：Windows %LOCALAPPDATA%\\AifeiVideo\\projects，
    其他平台 ~/.cache/aifei-video/projects。"""
    env = os.environ if env is None else env
    override = (env.get(CACHE_DIR_ENV) or "").strip()
    if override:
        return Path(override).expanduser()
    plat = platform or sys.platform
    if plat.startswith("win"):
        local = (env.get("LOCALAPPDATA") or "").strip()
        if not local:
            home = (env.get("USERPROFILE") or "").strip() or str(Path.home())
            local = str(PureWindowsPath(home) / "AppData" / "Local")
        win_path = PureWindowsPath(local) / "AifeiVideo" / "projects"
        # 真 Windows 上转成可落盘的 Path；其他平台保留 Windows 形式便于核对
        return Path(win_path) if os.name == "nt" else win_path  # type: ignore[return-value]
    home = (env.get("HOME") or "").strip()
    base = Path(home).expanduser() if home else Path.home()
    return base / ".cache" / "aifei-video" / "projects"


def project_key(source: Path, params: str = "") -> str:
    """项目哈希：源文件路径+大小+修改时间+识别参数，同一项目复用缓存。"""
    try:
        stat = source.stat()
        stamp = f"{stat.st_size}|{stat.st_mtime_ns}"
    except OSError:
        stamp = "missing"
    raw = f"{source.resolve()}|{stamp}|{params}"
    return hashlib.sha1(raw.encode("utf-8")).hexdigest()[:16]


def project_cache_dir(source: Path, params: str = "", *,
                      create: bool = True,
                      env: dict | None = None,
                      platform: str | None = None) -> Path:
    """某个源文件的项目缓存目录（用户缓存区内，不在输出目录）。"""
    folder = cache_root(env=env, platform=platform) / project_key(
        source, params)
    if create:
        folder.mkdir(parents=True, exist_ok=True)
    return folder


def deterministic_output_path(output_dir: Path, stem: str,
                              suffix: str = ".mp4") -> Path:
    """成品路径：源名_字幕版.mp4，重复导出覆盖同一文件，不加 (2)(3)。"""
    if not suffix.startswith("."):
        suffix = "." + suffix
    return output_dir / f"{stem}_字幕版{suffix}"


def temp_export_path(cache_dir: Path, stem: str,
                     suffix: str = ".mp4") -> Path:
    """导出临时文件（缓存内）：ffmpeg 先写这里，成功才发布到输出目录。
    保留真后缀让 ffmpeg 认格式，名字带 .exporting 明确不是成品。"""
    if not suffix.startswith("."):
        suffix = "." + suffix
    folder = cache_dir / "导出临时"
    folder.mkdir(parents=True, exist_ok=True)
    return folder / f"{stem}_字幕版.exporting{suffix}"


def discard(path: Path | None) -> None:
    """删掉临时/中间文件（不存在也不报错）。"""
    if path is not None:
        try:
            path.unlink(missing_ok=True)
        except OSError:
            pass


def atomic_publish(temp: Path, final: Path) -> Path:
    """把缓存临时成品原子移动到输出目录的确定性文件名。

    同盘直接 os.replace；跨盘（缓存 C 盘、输出 D 盘）先复制到输出目录
    内的隐藏 .part 暂存文件再 replace，复制失败删暂存、已有成品不动，
    输出目录里永远不会出现半成品视频。
    """
    final.parent.mkdir(parents=True, exist_ok=True)
    if temp.resolve() == final.resolve():
        return final
    try:
        os.replace(temp, final)
        return final
    except OSError:
        pass  # 多半跨盘，走复制+原子替换
    staging = final.parent / f".{final.stem}.part-{os.getpid()}-{uuid.uuid4().hex[:8]}"
    try:
        shutil.copyfile(temp, staging)
        with open(staging, "rb+") as handle:
            os.fsync(handle.fileno())
        os.replace(staging, final)
    except BaseException:
        discard(staging)
        raise
    discard(temp)
    return final
