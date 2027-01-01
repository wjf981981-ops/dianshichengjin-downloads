@echo off
chcp 65001 >nul
cd /d "%~dp0"
set HF_ENDPOINT=https://hf-mirror.com
where winget >nul 2>nul
if errorlevel 1 (
  echo 没找到 winget，请先在微软商店安装「应用安装程序」，再重新双击本文件。
  pause
  exit /b 1
)
py -3.12 --version >nul 2>nul
if errorlevel 1 (
  echo 正在安装 Python 3.12...
  winget install -e --id Python.Python.3.12 --accept-source-agreements --accept-package-agreements
)
where ffmpeg >nul 2>nul
if errorlevel 1 (
  echo 正在安装 ffmpeg...
  winget install -e --id Gyan.FFmpeg --accept-source-agreements --accept-package-agreements
)
rem 刷新当前窗口 PATH，拿到刚装好的程序
for /f "tokens=2*" %%a in ('reg query "HKCU\Environment" /v Path 2^>nul') do set "USERPATH=%%b"
for /f "tokens=2*" %%a in ('reg query "HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\Environment" /v Path 2^>nul') do set "SYSPATH=%%b"
set "PATH=%SYSPATH%;%USERPATH%;%PATH%"
py -3.12 --version >nul 2>nul
if errorlevel 1 (
  echo Python 没装好，请重启电脑后再双击本文件。
  pause
  exit /b 1
)
where ffmpeg >nul 2>nul
if errorlevel 1 (
  echo ffmpeg 没装好，请重启电脑后再双击本文件。
  pause
  exit /b 1
)
if not exist ".venv\Scripts\python.exe" (
  py -3.12 -m venv .venv
  if errorlevel 1 (
    echo 创建运行环境失败，请检查后重试。
    pause
    exit /b 1
  )
)
.venv\Scripts\python.exe -m pip install --upgrade pip
.venv\Scripts\python.exe -m pip install -r requirements.txt
if errorlevel 1 (
  echo 安装失败，请检查网络后重新双击本文件。
  pause
  exit /b 1
)
echo 安装完成，正在启动...
start "" .venv\Scripts\pythonw.exe main.py
