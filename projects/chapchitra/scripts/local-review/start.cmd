@echo off
setlocal
cd /d F:\CHAPCHITRA-Local
set TEMP=F:\CHAPCHITRA-Local\tmp
set TMP=F:\CHAPCHITRA-Local\tmp
"F:\CHAPCHITRA-tooling-20261128\node-v22.23.2-win-x64\node.exe" tools\manager.mjs status >nul 2>&1
if errorlevel 1 "F:\CHAPCHITRA-tooling-20261128\node-v22.23.2-win-x64\node.exe" tools\manager.mjs start active 4173
if errorlevel 1 exit /b 1
start "" "http://localhost:4173/"
