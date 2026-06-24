@echo off
echo Starting NexMart ML Recommendation Service...
echo.
python -m flask run --host=0.0.0.0 --port=5001 --app app.py
pause
