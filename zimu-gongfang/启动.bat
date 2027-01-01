@echo off
chcp 65001 >nul
cd /d "%~dp0"
set HF_ENDPOINT=https://hf-mirror.com
if exist ".venv\Scripts\pythonw.exe" (
  start "" .venv\Scripts\pythonw.exe main.py
) else (
  echo 请先双击「安装并启动.bat」
  pause
)
