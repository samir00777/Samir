@echo off
rem Starts the website and its API. The first start also installs everything, which takes a few minutes.
cd /d "%~dp0"

where pnpm >nul 2>nul
if errorlevel 1 (
  echo pnpm is missing. Install Node.js 24, then run: npm install --global pnpm
  goto failed
)
if not exist node_modules (
  call pnpm install
  if errorlevel 1 goto failed
)
if not exist .venv\Scripts\python.exe call :python
if errorlevel 1 goto failed
if not exist .env copy .env.example .env >nul

echo.
echo The website opens at http://localhost:3000 in a few seconds.
echo Close this window, or press Ctrl and C, to stop it.
echo.
start "" /min cmd /c "ping -n 9 127.0.0.1 >nul & start http://localhost:3000"
call pnpm dev:all
exit /b

:failed
echo.
echo The start did not work. The message above says why.
pause
exit /b 1

rem uv finds Python 3.12 or downloads it. Without uv, Python 3.12 has to be installed already.
:python
where uv >nul 2>nul
if not errorlevel 1 (
  uv venv --python 3.12 .venv && uv pip install --python .venv\Scripts\python.exe -r requirements.txt -r requirements-dev.txt
  exit /b
)
py -3.12 -m venv .venv && .venv\Scripts\python.exe -m pip install -r requirements.txt -r requirements-dev.txt
exit /b
