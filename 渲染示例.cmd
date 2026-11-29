@echo off
cd /d "%~dp0"
call npm.cmd run demo
if errorlevel 1 (
  pause
  exit /b 1
)
start "" "%~dp0demo-output\watcher.png"
pause
