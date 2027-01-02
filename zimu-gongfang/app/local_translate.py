from __future__ import annotations

import hashlib
import os
import shutil
import urllib.request
from pathlib import Path
from typing import Callable

LogFn = Callable[[str], None]

# Meta NLLB-200 distilled 1.3B（CTranslate2 int8），中韩日英直译，离线运行
MODEL_FILES = {
    "model.bin": "OpenNMT/nllb-200-distilled-1.3B-ct2-int8",
    "config.json": "OpenNMT/nllb-200-distilled-1.3B-ct2-int8",
    "shared_vocabulary.json": "OpenNMT/nllb-200-distilled-1.3B-ct2-int8",
    "sentencepiece.bpe.model": "facebook/nllb-200-distilled-1.3B",
}
# 已实测下载文件的 SHA256（下载/加载前逐个校验，防损坏与篡改）
MODEL_SHA256 = {
    "model.bin":
        "89dc4b9eb7f4dcd3ff36023c9b1c55fcecb47ddc0df97ab31b068ef9cf194940",
    "config.json":
        "bb11352c2579e31d4251500cd3d813beb6ab083c8a60268db52e9698c1c9cda2",
    "shared_vocabulary.json":
        "af53bfd0e6f726209e7325e45b87ab3b14e5856f7d42d7b9be91de3287c45267",
    "sentencepiece.bpe.model":
        "14bb8dfb35c0ffdea7bc01e56cea38b9e3d5efcdcb9c251d6b40538e1aab555a",
}
LANG_CODES = {"zh": "zho_Hans", "ko": "kor_Hang",
              "ja": "jpn_Jpan", "en": "eng_Latn"}
MIRRORS = ["https://hf-mirror.com", "https://huggingface.co"]


def model_dir() -> Path:
    # sentencepiece/ctranslate2 在 Windows 中文路径下打不开模型，
    # 模型统一放英文路径（%LOCALAPPDATA%\AifeiVideo\models）
    base = os.environ.get("LOCALAPPDATA")
    if base:
        return Path(base) / "AifeiVideo" / "models" / "nllb-1.3b-int8"
    return Path(__file__).resolve().parent.parent / "models" / "nllb-1.3b-int8"


def _legacy_model_dir() -> Path:
    return Path(__file__).resolve().parent.parent / "models" / "nllb-1.3b-int8"


def _sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def _download_resume(url: str, dest: Path, log: LogFn) -> None:
    """断点续传：已有 .part 就带 Range 接着下，不支持则重下。"""
    part = dest.with_suffix(dest.suffix + ".part")
    done = part.stat().st_size if part.exists() else 0
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    if done:
        request.add_header("Range", f"bytes={done}-")
        log(f"续传 {dest.name}（已下 {done // 1048576}MB）…")
    with urllib.request.urlopen(request, timeout=30) as response:
        if done and response.status != 206:  # 服务器不支持续传
            done = 0
        mode = "ab" if done else "wb"
        with part.open(mode) as handle:
            got = done
            shown = 0
            while True:
                block = response.read(1024 * 1024)
                if not block:
                    break
                handle.write(block)
                got += len(block)
                if got - shown >= 50 * 1048576:
                    shown = got
                    log(f"下载 {dest.name}：{got // 1048576}MB…")
    part.replace(dest)


def ensure_model(log: LogFn) -> Path:
    folder = model_dir()
    folder.mkdir(parents=True, exist_ok=True)
    legacy = _legacy_model_dir()
    if legacy != folder and legacy.exists():
        for name in MODEL_FILES:  # 旧中文路径已下载的模型搬过来，不重下
            src, dst = legacy / name, folder / name
            if src.exists() and not dst.exists():
                log(f"迁移已下载模型 {name} 到英文路径…")
                shutil.copy2(src, dst)
    for name, repo in MODEL_FILES.items():
        dest = folder / name
        if dest.exists() and dest.stat().st_size > 1024:
            if _sha256(dest) == MODEL_SHA256[name]:
                continue
            log(f"本地翻译模型文件 {name} 校验不通过，重新下载…")
            dest.unlink()
        log(f"首次使用本地翻译模型，正在下载 {name}（共约 1.3GB，只下一次）…")
        last_error: Exception | None = None
        for base in MIRRORS:
            try:
                _download_resume(f"{base}/{repo}/resolve/main/{name}",
                                 dest, log)
                if _sha256(dest) != MODEL_SHA256[name]:
                    dest.unlink(missing_ok=True)
                    raise RuntimeError(f"{name} 下载后校验不通过")
                last_error = None
                break
            except Exception as exc:  # 换镜像重试（.part 保留续传）
                last_error = exc
        if last_error is not None:
            raise RuntimeError(
                f"本地翻译模型下载失败：{name}（{last_error}）。"
                "请检查网络后重试，已下载部分会续传") from last_error
    return folder


class LocalTranslator:
    def __init__(self, log: LogFn) -> None:
        import ctranslate2
        import sentencepiece

        folder = ensure_model(log)
        self._sp = sentencepiece.SentencePieceProcessor(
            model_file=str(folder / "sentencepiece.bpe.model"))
        try:
            self._translator = ctranslate2.Translator(
                str(folder), device="cuda", compute_type="int8")
            from .backend_log import log_backend
            log_backend(log, "本地翻译", "CUDA", "CTranslate2 int8")
        except Exception as exc:
            self._translator = ctranslate2.Translator(
                str(folder), device="cpu", compute_type="int8")
            from .backend_log import log_backend
            log_backend(log, "本地翻译", "CPU", "CTranslate2 int8",
                        fallback=f"CUDA 不可用（{exc}），改 CPU")

    def translate_batch(self, texts: list[str], source: str,
                        target: str) -> list[str]:
        src = LANG_CODES[source]
        tgt = LANG_CODES[target]
        tokenized = [[src] + self._sp.encode(text, out_type=str)
                     + ["</s>"] for text in texts]
        results = self._translator.translate_batch(
            tokenized, target_prefix=[[tgt]] * len(texts),
            beam_size=4, max_batch_size=32)
        output = []
        for result in results:
            tokens = [t for t in result.hypotheses[0] if t != tgt]
            output.append(self._sp.decode(tokens).strip())
        return output
