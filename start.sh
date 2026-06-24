#!/bin/bash
echo "============================================"
echo "  NexMart Ecommerce Recommendation System"
echo "  Starting all 3 services..."
echo "============================================"
echo

# Kill any existing instances
lsof -ti:5173 | xargs kill -9 2>/dev/null
lsof -ti:5000 | xargs kill -9 2>/dev/null
lsof -ti:5001 | xargs kill -9 2>/dev/null
sleep 1

# Start ML service
echo "[1/3] Starting ML Service (Python Flask)..."
cd recommender
python app.py &
ML_PID=$!
cd ..
sleep 3

# Start backend
echo "[2/3] Starting Backend (Node.js)..."
cd backend
npm run dev &
BACK_PID=$!
cd ..
sleep 3

# Start frontend
echo "[3/3] Starting Frontend (React)..."
cd frontend
npm run dev &
FRONT_PID=$!
cd ..

echo
echo "============================================"
echo "  All services running!"
echo "  Frontend: http://localhost:5173"
echo "  Backend:  http://localhost:5000/api/v1/health"
echo "  ML API:   http://localhost:5001/health"
echo "============================================"
echo "  Press Ctrl+C to stop all services"
echo

# Wait for any process to exit
wait $ML_PID $BACK_PID $FRONT_PID
