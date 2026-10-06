#!/usr/bin/env bash
set -e

PROJECT_DIR="/home/ng/Desktop/phase_08_project"

# Ensure MongoDB is running
if ! nc -z 127.0.0.1 27018; then
  echo "[MongoDB] Starting local mongod on port 27018..."
  mkdir -p "$PROJECT_DIR/server/data/db"
  mongod --dbpath "$PROJECT_DIR/server/data/db" --port 27018 --bind_ip 127.0.0.1 --nounixsocket --logpath "$PROJECT_DIR/server/data/mongod.log" --fork
fi

# Stop any old server/vite instances
fuser -k 5000/tcp 2>/dev/null || true
fuser -k 5173/tcp 2>/dev/null || true
fuser -k 5174/tcp 2>/dev/null || true
pkill -9 -f "server/server.js" || true
pkill -9 -f "node.*vite" || true
sleep 1

# Start Backend Express API
echo "[Backend] Starting server on port 5000..."
cd "$PROJECT_DIR/server"
node server.js > /tmp/collabsphere_server.log 2>&1 &
SERVER_PID=$!

# Wait for backend to be ready
echo "[Backend] Waiting for API readiness..."
for i in {1..20}; do
  if curl -s http://127.0.0.1:5000/api/health > /dev/null 2>&1; then
    echo "[Backend] API ready at http://127.0.0.1:5000"
    break
  fi
  sleep 0.5
done

# Start Frontend Vite Dev Server
echo "[Frontend] Starting Vite on port 5173..."
cd "$PROJECT_DIR/client"
npx vite --host 127.0.0.1 --port 5173 > /tmp/collabsphere_vite.log 2>&1 &
VITE_PID=$!

# Wait for frontend to be ready
echo "[Frontend] Waiting for Vite readiness..."
VITE_PORT=5173
for i in {1..20}; do
  if curl -s http://127.0.0.1:5173 > /dev/null 2>&1; then
    VITE_PORT=5173
    echo "[Frontend] Vite ready at http://127.0.0.1:5173"
    break
  elif curl -s http://127.0.0.1:5174 > /dev/null 2>&1; then
    VITE_PORT=5174
    echo "[Frontend] Vite ready at http://127.0.0.1:5174"
    break
  fi
  sleep 0.5
done

echo "========================================="
echo "🎉 CollabSphere is running!"
echo "👉 Frontend URL: http://localhost:$VITE_PORT"
echo "👉 Backend API:  http://localhost:5000/api"
echo "========================================="

# Launch browser
if [ -n "$DISPLAY" ] || [ -n "$WAYLAND_DISPLAY" ]; then
  echo "[Browser] Opening CollabSphere in default browser..."
  xdg-open "http://localhost:$VITE_PORT" > /dev/null 2>&1 || firefox "http://localhost:$VITE_PORT" > /dev/null 2>&1 &
fi

# Keep processes alive
wait $VITE_PID $SERVER_PID
