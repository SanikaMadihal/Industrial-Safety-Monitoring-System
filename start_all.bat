@echo off
setlocal
set "ROOT=%~dp0"
set "VENV_ACTIVATE=%ROOT%.venv\Scripts\activate.bat"

if not exist "%VENV_ACTIVATE%" (
    echo [ERROR] Virtual environment not found at "%VENV_ACTIVATE%"
    echo Create it first: python -m venv .venv ^&^& .venv\Scripts\activate ^&^& pip install -r backend\requirements.txt
    pause
    exit /b 1
)

echo Starting Smart Factory Safety System (EdgeGuard)...

start "FastAPI Backend" /D "%ROOT%backend" cmd /k "call ""%VENV_ACTIVATE%"" && uvicorn main:app --reload --host 0.0.0.0 --port 8000"

timeout /t 3 /nobreak >nul

start "Sensor Simulator" /D "%ROOT%backend" cmd /k "call ""%VENV_ACTIVATE%"" && python simulator.py"

start "PPE Detection" /D "%ROOT%backend" cmd /k "call ""%VENV_ACTIVATE%"" && python ppe_detection.py"

start "React Dashboard" /D "%ROOT%frontend" cmd /k "npm start"

echo All services launched in separate windows!
endlocal
