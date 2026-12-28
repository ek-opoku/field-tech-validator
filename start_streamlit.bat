@echo off
setlocal

cd /d "%~dp0"

if not exist "Dashboard.py" (
    echo [ERROR] Dashboard.py not found in %CD%.
    exit /b 1
)

set "PORT=%~1"
if "%PORT%"=="" set "PORT=8501"

set "PYTHON_EXE=python"
if exist ".venv\Scripts\python.exe" set "PYTHON_EXE=.venv\Scripts\python.exe"
if exist "venv\Scripts\python.exe" set "PYTHON_EXE=venv\Scripts\python.exe"

if "%PYTHON_EXE%"=="python" (
    where python >nul 2>&1
    if errorlevel 1 (
        echo [ERROR] Python was not found on PATH. Install Python and run: pip install -r requirements.txt
        exit /b 1
    )
)

echo FieldTech Pro (Original Streamlit App): http://localhost:%PORT%
echo Keep this terminal open. Press Ctrl+C to stop.
echo.

"%PYTHON_EXE%" -m streamlit run Dashboard.py --server.port %PORT% --server.address localhost --browser.gatherUsageStats false
if errorlevel 1 (
    echo.
    echo [ERROR] Streamlit exited with an error. If dependencies are missing, run: "%PYTHON_EXE%" -m pip install -r requirements.txt
    exit /b 1
)

endlocal
