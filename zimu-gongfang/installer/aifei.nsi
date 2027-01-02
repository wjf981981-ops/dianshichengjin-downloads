; 爱飞视频工具 NSIS 安装脚本（Unicode，简体中文，免管理员）
; 编译：NSISDIR=<nsis>/usr/share/nsis makensis installer/aifei.nsi
Unicode True
RequestExecutionLevel user
SetCompressor lzma
SetCompressorDictSize 16

!include "MUI2.nsh"
!include "FileFunc.nsh"
!insertmacro GetSize

Name "爱飞视频工具"
OutFile "../../爱飞视频工具-安装程序.exe"
InstallDir "$LOCALAPPDATA\爱飞视频工具"
InstallDirRegKey HKCU "Software\爱飞视频工具" "InstallDir"
BrandingText "爱飞视频工具 1.0.0"

VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "爱飞视频工具"
VIAddVersionKey "FileDescription" "爱飞视频工具安装程序"
VIAddVersionKey "FileVersion" "1.0.0.0"
VIAddVersionKey "ProductVersion" "1.0.0.0"

!define MUI_ICON "../assets/icon.ico"
!define MUI_UNICON "../assets/icon.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\爱飞视频工具.exe"
!define MUI_FINISHPAGE_RUN_PARAMETERS "main.py"
!define MUI_FINISHPAGE_RUN_TEXT "立即打开爱飞视频工具"
!define MUI_FINISHPAGE_LINK "查看使用说明"
!define MUI_FINISHPAGE_LINK_LOCATION "$INSTDIR\使用说明.txt"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH

!insertmacro MUI_LANGUAGE "SimpChinese"

Section "爱飞视频工具" SecMain
  SectionIn RO
  SetOutPath "$INSTDIR"
  File "../installer-build/stage-video/爱飞视频工具.exe"
  File "../installer-build/stage-video/python.exe"
  File "../installer-build/stage-video/pythonw.exe"
  File "../installer-build/stage-video/python3.dll"
  File "../installer-build/stage-video/python312.dll"
  File "../installer-build/stage-video/vcruntime140.dll"
  File "../installer-build/stage-video/vcruntime140_1.dll"
  File "../installer-build/stage-video/main.py"
  File "../installer-build/stage-video/使用说明.txt"
  File "../installer-build/stage-video/LICENSE.txt"
  SetOutPath "$INSTDIR\Lib"
  File /r "../installer-build/stage-video/Lib/*.*"
  SetOutPath "$INSTDIR\DLLs"
  File /r "../installer-build/stage-video/DLLs/*.*"
  SetOutPath "$INSTDIR\tcl"
  File /r "../installer-build/stage-video/tcl/*.*"
  SetOutPath "$INSTDIR\app"
  File /r "../installer-build/stage-video/app/*.*"
  SetOutPath "$INSTDIR\assets"
  File /r "../installer-build/stage-video/assets/*.*"
  SetOutPath "$INSTDIR\bin"
  File /r "../installer-build/stage-video/bin/*.*"
  SetOutPath "$INSTDIR\templates"
  File /r "../installer-build/stage-video/templates/*.*"
  SetOutPath "$INSTDIR\models"
  File /r "../installer-build/stage-video/models/*.*"
  SetOutPath "$INSTDIR"

  WriteUninstaller "$INSTDIR\卸载爱飞视频工具.exe"
  WriteRegStr HKCU "Software\爱飞视频工具" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞视频工具" "DisplayName" "爱飞视频工具"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞视频工具" "DisplayVersion" "1.0.0"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞视频工具" "Publisher" "爱飞视频工具"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞视频工具" "DisplayIcon" "$INSTDIR\assets\icon.ico"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞视频工具" "UninstallString" '"$INSTDIR\卸载爱飞视频工具.exe"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞视频工具" "InstallLocation" "$INSTDIR"
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞视频工具" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞视频工具" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞视频工具" "EstimatedSize" "$0"

  CreateShortcut "$DESKTOP\爱飞视频工具.lnk" "$INSTDIR\爱飞视频工具.exe" "main.py" "$INSTDIR\assets\icon.ico" 0 "" "" "爱飞视频工具"
  CreateDirectory "$SMPROGRAMS\爱飞视频工具"
  CreateShortcut "$SMPROGRAMS\爱飞视频工具\爱飞视频工具.lnk" "$INSTDIR\爱飞视频工具.exe" "main.py" "$INSTDIR\assets\icon.ico" 0 "" "" "爱飞视频工具"
  CreateShortcut "$SMPROGRAMS\爱飞视频工具\使用说明.lnk" "$INSTDIR\使用说明.txt" "" "$INSTDIR\assets\icon.ico" 0
  CreateShortcut "$SMPROGRAMS\爱飞视频工具\卸载爱飞视频工具.lnk" "$INSTDIR\卸载爱飞视频工具.exe" "" "$INSTDIR\assets\icon.ico" 0
SectionEnd

Section "Uninstall"  ; 只删本软件目录/快捷方式/注册表，不动爱飞修音与共享模型目录 AifeiVideo
  Delete "$DESKTOP\爱飞视频工具.lnk"
  RMDir /r "$SMPROGRAMS\爱飞视频工具"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞视频工具"
  DeleteRegKey HKCU "Software\爱飞视频工具"
  RMDir /r "$INSTDIR"
SectionEnd
