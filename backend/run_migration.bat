@echo off
echo =========================================
echo Database Migration Script: SQLite to MySQL
echo =========================================
echo.

echo [1/3] Installing PyMySQL...
.venv\Scripts\python.exe -m pip install pymysql
if %errorlevel% neq 0 (
    echo Failed to install pymysql.
    pause
    exit /b %errorlevel%
)

echo.
echo [2/3] Running Django migrations to create schema in MySQL...
.venv\Scripts\python.exe manage.py migrate
if %errorlevel% neq 0 (
    echo Migration failed. Check backend/.env and ensure MySQL is running.
    pause
    exit /b %errorlevel%
)

echo.
echo [3/3] Transferring data from SQLite...
.venv\Scripts\python.exe mysql_migration_helper.py
if %errorlevel% neq 0 (
    echo Data transfer failed.
    pause
    exit /b %errorlevel%
)

echo.
echo =========================================
echo Migration completed successfully!
echo =========================================
pause
