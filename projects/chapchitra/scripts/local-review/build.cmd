@echo off
setlocal
cd /d F:\CHAPCHITRA-FinalLocal-20261128\projects\chapchitra
set "TEMP=F:\CHAPCHITRA-Local\tmp"
set "TMP=%TEMP%"
set "npm_config_cache=F:\CHAPCHITRA-Local\cache"
set "PLAYWRIGHT_BROWSERS_PATH=F:\CHAPCHITRA-tooling-20261128\pw-browsers"
set "PATH=F:\CHAPCHITRA-tooling-20261128\node-v22.23.2-win-x64;%PATH%"
git diff --quiet || exit /b 1
git diff --cached --quiet || exit /b 1
for /f "delims=" %%I in ('git status --porcelain -- src artwork-sources') do (echo Uncommitted source: %%I & exit /b 1)
for /f %%I in ('git rev-parse HEAD') do set "CC_SHA=%%I"
node --check src/app.mjs || exit /b 1
node --check src/catalog.mjs || exit /b 1
node --check src/components.mjs || exit /b 1
node --test tests/*.test.mjs > "F:\CHAPCHITRA-Local\logs\native-%CC_SHA%.log" 2>&1 || exit /b 1
node scripts/build.mjs > "F:\CHAPCHITRA-Local\logs\build-%CC_SHA%.log" 2>&1 || exit /b 1
node F:\CHAPCHITRA-Local\tools\manager.mjs stage %CC_SHA% || exit /b 1
echo Staged %CC_SHA%. Run isolated QA before activation.
