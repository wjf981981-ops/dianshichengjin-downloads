from __future__ import annotations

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
LANG_CODES = {"zh": "zho_Hans", "ko": "kor_Hang",
              "ja": "jpn_Jpan", "en": "eng_Latn"}
MIRRORS = ["https://hf-mirror.com", "https://huggingface.co"]


def model_dir() -> Path:
    return Path(__file__).resolve().parent.parent / "models" / "nllb-1.3b-int8"


def ensure_model(log: LogFn) -> Path:
    folder = model_dir()
    folder.mkdir(parents=True, exist_ok=True)
    for name, repo in MODEL_FILES.items():
        dest = folder / name
        if dest.exists() and dest.stat().st_size > 1024:
            continue
        log(f"首次使用本地翻译模型，正在下载 {name}（共约 1.3GB，只下一次）…")
        last_error: Exception | None = None
        for base in MIRRORS:
            try:
                tmp = dest.with_suffix(dest.suffix + ".part")
                urllib.request.urlretrieve(
                    f"{base}/{repo}/resolve/main/{name}", tmp)
                tmp.replace(dest)
                last_error = None
                break
            except Exception as exc:  # 换镜像重试
                last_error = exc
        if last_error is not None:
            raise RuntimeError(f"本地翻译模型下载失败：{name}") from last_error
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
            log("本地翻译模型已加载（显卡加速）")
        except Exception:
            self._translator = ctranslate2.Translator(
                str(folder), device="cpu", compute_type="int8")
            log("本地翻译模型已加载")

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
