@echo off
setlocal
cd /d F:\CHAPCHITRA-Local
"F:\CHAPCHITRA-tooling-20261128\node-v22.23.2-win-x64\node.exe" "F:\CHAPCHITRA-Local\tools\launch-website.mjs"
if errorlevel 1 (echo See F:\CHAPCHITRA-Local\logs\launcher.log & pause)
