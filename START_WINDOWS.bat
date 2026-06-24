@echo off
title NexMart - Full Stack Ecommerce
echo ============================================
echo   NexMart Ecommerce Recommendation System
echo   Starting all 3 services...
echo ============================================
echo.

echo [1/3] Starting ML Recommendation Service (Python)...
start "NexMart ML Service" cmd /k "cd recommender && python app.py || python -m flask run --port 5001 --app app.py"
timeout /t 3 /nobreak > nul

echo [2/3] Starting Backend API (Node.js)...
start "NexMart Backend" cmd /k "cd backend && npm run dev"
timeout /t 4 /nobreak > nul

echo [3/3] Starting Frontend (React)...
start "NexMart Frontend" cmd /k "cd frontend && npm run dev"
timeout /t 3 /nobreak > nul

echo.
echo ============================================
echo   All services starting!
echo   Frontend: http://localhost:5173
echo   Backend:  http://localhost:5000/api/v1/health
echo   ML API:   http://localhost:5001/health
echo ============================================
echo.
echo Open your browser to: http://localhost:5173
echo.
start "" http://localhost:5173
pause
