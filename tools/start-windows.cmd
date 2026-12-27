@echo off
setlocal DisableDelayedExpansion
if not exist "%~dp0QingyuBox.html" (
  echo Please extract the entire ZIP before starting Qingyu Box.
  pause
  exit /b 1
)
set "APPFILE=%~dp0QingyuBox.html"
set "APPURL=file:///%APPFILE:\=/%"
for %%B in ("%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" "%LOCALAPPDATA%\Microsoft\Edge\Application\msedge.exe" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe") do (
  if exist "%%~B" (
    start "" "%%~B" "--app=%APPURL%"
    exit /b 0
  )
)
start "" "%APPFILE%"
