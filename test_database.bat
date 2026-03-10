@echo off
echo ================================
echo RapidRx Database Connection Test
echo ================================
echo.

cd /d "%~dp0backend"

if not exist ".env" (
    echo ERROR: .env file not found!
    echo Please create backend/.env file from .env.example
    echo.
    pause
    exit /b 1
)

echo Activating virtual environment...
if exist "venv\Scripts\activate.bat" (
    call venv\Scripts\activate.bat
) else (
    echo WARNING: Virtual environment not found at backend/venv
    echo Using system Python...
)

echo.
echo Running database connection test...
echo.

python test_db_connection.py

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ================================
    echo SUCCESS: Database is connected!
    echo ================================
) else (
    echo.
    echo ================================
    echo FAILED: Database connection error
    echo ================================
)

echo.
pause
