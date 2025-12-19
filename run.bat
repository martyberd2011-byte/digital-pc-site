@echo off
echo Starting Digital PC local server...
echo Open http://localhost:8000 in your browser if it doesn't open automatically.
start "" "http://localhost:8000"
where python >nul 2>nul
if %errorlevel%==0 (
    python -m http.server 8000
) else (
    echo Python not found. Please install Python or use another local server.
    pause
)
