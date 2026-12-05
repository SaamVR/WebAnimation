@echo off
setlocal
cd /d F:\CHAPCHITRA-Local
set "TEMP=F:\CHAPCHITRA-Local\tmp"
set "TMP=%TEMP%"
"F:\CHAPCHITRA-tooling-20261128\node-v22.23.2-win-x64\node.exe" "F:\CHAPCHITRA-Local\tools\recovery.mjs" ensure
if errorlevel 1 (echo Localhost not healthy. See logs\recovery.log & pause & exit /b 1)
start "" "http://localhost:4173/"
