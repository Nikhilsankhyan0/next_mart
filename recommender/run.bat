@echo off
echo ============================================
echo  NexMart ML Recommender - Windows Launcher
echo ============================================
echo.

REM Try py launcher first (most reliable on Windows)
py -3 app.py
if %errorlevel% equ 0 goto end

REM Try python
python app.py
if %errorlevel% equ 0 goto end

REM Try python3
python3 app.py
if %errorlevel% equ 0 goto end

echo.
echo ERROR: Python not found. Please install Python 3.9+ from https://python.org
echo Make sure to check "Add Python to PATH" during installation!
pause

:end
