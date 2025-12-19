@echo off
setlocal
cd /d "%~dp0"
echo.
echo Starting local server at http://localhost:8000
echo (Press Ctrl+C to stop)
echo.
WHERE py >NUL 2>&1
IF %ERRORLEVEL% EQU 0 (
  py -m http.server 8000
) ELSE (
  python -m http.server 8000
)
