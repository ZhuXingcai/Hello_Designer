@echo off
echo ============================================
echo   Design Terminology Clipboard - Mock Mode
echo ============================================
echo.
echo Starting in MOCK mode (no PostgreSQL or Gemini API needed)
echo.
echo   Server: http://localhost:3000
echo   Client: http://localhost:5173
echo.
echo Press Ctrl+C to stop both servers.
echo ============================================
echo.

set USE_MOCK=true

:: Start server in background
start "DTC Server (Mock)" cmd /c "cd server && npx tsx src/index.ts"

:: Wait a moment for server to start
timeout /t 2 /nobreak > nul

:: Start client in foreground
cd client
npx vite
