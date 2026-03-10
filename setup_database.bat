@echo off
setlocal enabledelayedexpansion

echo ============================================
echo RapidRx Database Setup and Connection Test
echo ============================================
echo.

:: Check if MySQL is installed
where mysql >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] MySQL is not installed or not in PATH
    echo Please install MySQL 8.0+ from https://dev.mysql.com/downloads/mysql/
    pause
    exit /b 1
)

:: Check if MySQL service is running
sc query MySQL80 | find "RUNNING" >nul
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] MySQL service is not running
    echo Starting MySQL service...
    net start MySQL80
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to start MySQL service
        echo Please start it manually from Services
        pause
        exit /b 1
    )
)

echo [OK] MySQL is installed and running
echo.

:: Get MySQL credentials
echo Enter your MySQL root password:
set /p MYSQL_PASSWORD=Password: 

echo.
echo Testing MySQL connection...
mysql -u root -p%MYSQL_PASSWORD% -e "SELECT 1;" >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Invalid MySQL password or connection failed
    echo.
    echo Troubleshooting:
    echo 1. Make sure you entered the correct password
    echo 2. Check if MySQL is configured to allow root login
    echo 3. Try connecting via MySQL Workbench first
    pause
    exit /b 1
)

echo [OK] MySQL connection successful
echo.

:: Create database
echo Creating 'rapidrx' database...
mysql -u root -p%MYSQL_PASSWORD% -e "CREATE DATABASE IF NOT EXISTS rapidrx CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" 2>nul
if %ERRORLEVEL% EQU 0 (
    echo [OK] Database 'rapidrx' created successfully
) else (
    echo [WARNING] Database might already exist
)

:: Check if schema is loaded
echo.
echo Checking database schema...
mysql -u root -p%MYSQL_PASSWORD% rapidrx -e "SHOW TABLES;" > temp_tables.txt 2>nul
for /f %%i in ("temp_tables.txt") do set size=%%~zi
if %size% LSS 10 (
    echo [INFO] Database is empty. Loading schema...
    if exist "database\schema.sql" (
        mysql -u root -p%MYSQL_PASSWORD% rapidrx < database\schema.sql
        echo [OK] Schema loaded successfully
        
        echo.
        echo Load sample data? (Y/N)
        set /p LOAD_SAMPLE=Choice: 
        if /i "!LOAD_SAMPLE!"=="Y" (
            if exist "database\sample_data.sql" (
                mysql -u root -p%MYSQL_PASSWORD% rapidrx < database\sample_data.sql
                echo [OK] Sample data loaded
            )
        )
    ) else (
        echo [WARNING] schema.sql not found in database folder
    )
) else (
    echo [OK] Database schema already exists
)
del temp_tables.txt 2>nul

:: Update .env file
echo.
echo Updating backend/.env file...
cd backend

if not exist ".env" (
    copy .env.example .env >nul
    echo [OK] Created .env file from template
)

:: Update DATABASE_URL in .env
powershell -Command "(Get-Content .env) -replace 'DATABASE_URL=.*', 'DATABASE_URL=mysql+pymysql://root:%MYSQL_PASSWORD%@localhost:3306/rapidrx' | Set-Content .env"
echo [OK] Updated DATABASE_URL in .env

:: Check Python and venv
echo.
echo Checking Python environment...
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to create virtual environment
        pause
        exit /b 1
    )
    echo [OK] Virtual environment created
)

:: Activate venv and install dependencies
echo.
echo Installing Python dependencies...
call venv\Scripts\activate.bat
pip install -q -r requirements.txt
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install dependencies
    pause
    exit /b 1
)
echo [OK] Dependencies installed

:: Test database connection
echo.
echo ============================================
echo Testing Backend Database Connection
echo ============================================
echo.
python test_db_connection.py

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ============================================
    echo SUCCESS! Everything is configured properly
    echo ============================================
    echo.
    echo Next steps:
    echo 1. Start backend: cd backend ^& python main.py
    echo 2. Open API docs: http://localhost:8000/docs
    echo 3. Setup frontend: cd frontend ^& npm install ^& npm run dev
    echo 4. Open app: http://localhost:3000
    echo.
    echo Default login credentials ^(from sample data^):
    echo   Username: admin / Password: password123
    echo   Username: user1 / Password: password123
) else (
    echo.
    echo ============================================
    echo SETUP INCOMPLETE - Please check errors above
    echo ============================================
)

echo.
pause
