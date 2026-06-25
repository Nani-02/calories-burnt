#!/bin/bash
echo "Starting Calories Burnt Prediction System..."

# Start backend in background
echo "Starting FastAPI Backend..."
cd backend
source venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
cd ..

# Start frontend in foreground
echo "Starting React Frontend..."
cd frontend
npm run dev

# Cleanup when frontend stops
kill $BACKEND_PID
