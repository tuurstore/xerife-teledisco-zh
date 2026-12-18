; 与 Xerife TeleDisco 一起安装 WinFsp（云盘无大小限制所需）。
; 仅在尚未安装时安装。Windows 会为 WinFsp 请求管理员权限。
!macro customInstall
  IfFileExists "$PROGRAMFILES32\WinFsp\bin\winfsp-x64.dll" teledisco_winfsp_ok 0
  IfFileExists "$PROGRAMFILES64\WinFsp\bin\winfsp-x64.dll" teledisco_winfsp_ok 0
  IfFileExists "$INSTDIR\resources\vendor\winfsp.msi" 0 teledisco_winfsp_ok
    DetailPrint "Instalando o WinFsp (componente da unidade de disco)..."
    ExecWait '"$SYSDIR\msiexec.exe" /i "$INSTDIR\resources\vendor\winfsp.msi" /passive /norestart' $0
    DetailPrint "WinFsp：代码 $0"
  teledisco_winfsp_ok:
!macroend
