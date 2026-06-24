@echo off
echo ============================================
echo  Fix Flask on Windows - NexMart
echo ============================================
echo.
echo This script installs Flask using the correct Python path.
echo.

REM Get Python executable path
for /f "tokens=*" %%i in ('where python') do set PYTHON_PATH=%%i
echo Found Python at: %PYTHON_PATH%
echo.

REM Install using the full path to pip
echo Installing packages with correct Python...
"%PYTHON_PATH%" -m pip install flask==3.0.3 flask-cors==4.0.1 scikit-learn==1.5.0 pandas==2.2.2 numpy==1.26.4 scipy==1.13.0 python-dotenv==1.0.1
echo.
echo ============================================
echo  Done! Now run: python -m flask run --port 5001
echo  OR double-click run.bat
echo ============================================
pause
