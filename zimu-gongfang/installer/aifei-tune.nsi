; 爱飞修音 NSIS 安装脚本（Unicode，简体中文，免管理员）
; 编译：NSISDIR=<nsis>/usr/share/nsis makensis installer/aifei.nsi
Unicode True
RequestExecutionLevel user
SetCompressor lzma
SetCompressorDictSize 16

!include "MUI2.nsh"
!include "FileFunc.nsh"
!insertmacro GetSize

Name "爱飞修音"
OutFile "../../爱飞修音-安装程序.exe"
InstallDir "$LOCALAPPDATA\爱飞修音"
InstallDirRegKey HKCU "Software\爱飞修音" "InstallDir"
BrandingText "爱飞修音 1.0.0"

VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "爱飞修音"
VIAddVersionKey "FileDescription" "爱飞修音安装程序"
VIAddVersionKey "FileVersion" "1.0.0.0"
VIAddVersionKey "ProductVersion" "1.0.0.0"

!define MUI_ICON "../assets/icon_tune.ico"
!define MUI_UNICON "../assets/icon_tune.ico"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\爱飞修音.exe"
!define MUI_FINISHPAGE_RUN_PARAMETERS "tune_main.py"
!define MUI_FINISHPAGE_RUN_TEXT "立即打开爱飞修音"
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

Section "爱飞修音" SecMain
  SectionIn RO
  SetOutPath "$INSTDIR"
  File "../installer-build/stage-tune/爱飞修音.exe"
  File "../installer-build/stage-tune/python.exe"
  File "../installer-build/stage-tune/pythonw.exe"
  File "../installer-build/stage-tune/python3.dll"
  File "../installer-build/stage-tune/python312.dll"
  File "../installer-build/stage-tune/vcruntime140.dll"
  File "../installer-build/stage-tune/vcruntime140_1.dll"
  File "../installer-build/stage-tune/tune_main.py"
  File "../installer-build/stage-tune/使用说明.txt"
  File "../installer-build/stage-tune/LICENSE.txt"
  SetOutPath "$INSTDIR\Lib"
  File /r "../installer-build/stage-tune/Lib/*.*"
  SetOutPath "$INSTDIR\DLLs"
  File /r "../installer-build/stage-tune/DLLs/*.*"
  SetOutPath "$INSTDIR\tcl"
  File /r "../installer-build/stage-tune/tcl/*.*"
  SetOutPath "$INSTDIR\app"
  File /r "../installer-build/stage-tune/app/*.*"
  SetOutPath "$INSTDIR\assets"
  File /r "../installer-build/stage-tune/assets/*.*"
  SetOutPath "$INSTDIR\bin"
  File /r "../installer-build/stage-tune/bin/*.*"
  SetOutPath "$INSTDIR\templates"
  File /r "../installer-build/stage-tune/templates/*.*"
  SetOutPath "$INSTDIR"

  WriteUninstaller "$INSTDIR\卸载爱飞修音.exe"
  WriteRegStr HKCU "Software\爱飞修音" "InstallDir" "$INSTDIR"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞修音" "DisplayName" "爱飞修音"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞修音" "DisplayVersion" "1.0.0"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞修音" "Publisher" "爱飞修音"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞修音" "DisplayIcon" "$INSTDIR\assets\icon_tune.ico"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞修音" "UninstallString" '"$INSTDIR\卸载爱飞修音.exe"'
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞修音" "InstallLocation" "$INSTDIR"
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞修音" "NoModify" 1
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞修音" "NoRepair" 1
  ${GetSize} "$INSTDIR" "/S=0K" $0 $1 $2
  IntFmt $0 "0x%08X" $0
  WriteRegDWORD HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞修音" "EstimatedSize" "$0"

  CreateShortcut "$DESKTOP\爱飞修音.lnk" "$INSTDIR\爱飞修音.exe" "tune_main.py" "$INSTDIR\assets\icon_tune.ico" 0 "" "" "爱飞修音"
  CreateDirectory "$SMPROGRAMS\爱飞修音"
  CreateShortcut "$SMPROGRAMS\爱飞修音\爱飞修音.lnk" "$INSTDIR\爱飞修音.exe" "tune_main.py" "$INSTDIR\assets\icon_tune.ico" 0 "" "" "爱飞修音"
  CreateShortcut "$SMPROGRAMS\爱飞修音\使用说明.lnk" "$INSTDIR\使用说明.txt" "" "$INSTDIR\assets\icon_tune.ico" 0
  CreateShortcut "$SMPROGRAMS\爱飞修音\卸载爱飞修音.lnk" "$INSTDIR\卸载爱飞修音.exe" "" "$INSTDIR\assets\icon_tune.ico" 0
SectionEnd

Section "Uninstall"  ; 只删本软件目录/快捷方式/注册表，不动爱飞视频工具与共享模型目录 AifeiVideo
  Delete "$DESKTOP\爱飞修音.lnk"
  RMDir /r "$SMPROGRAMS\爱飞修音"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\爱飞修音"
  DeleteRegKey HKCU "Software\爱飞修音"
  RMDir /r "$INSTDIR"
SectionEnd
