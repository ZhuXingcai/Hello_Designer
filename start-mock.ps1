# Design Terminology Clipboard - Mock Mode (PowerShell)
# Starts both server and client without requiring PostgreSQL or Gemini API key.

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Design Terminology Clipboard - Mock Mode" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Starting in MOCK mode (no PostgreSQL or Gemini API needed)" -ForegroundColor Green
Write-Host ""
Write-Host "  Server: http://localhost:3000" -ForegroundColor Yellow
Write-Host "  Client: http://localhost:5173" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop." -ForegroundColor Gray
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Set environment variable
$env:USE_MOCK = "true"

# Start server as a background job
$serverJob = Start-Job -ScriptBlock {
    Set-Location $using:PSScriptRoot
    $env:USE_MOCK = "true"
    Set-Location server
    npx tsx src/index.ts
}

Write-Host "[Mock] Server starting..." -ForegroundColor DarkGray

# Wait briefly for server to initialize
Start-Sleep -Seconds 2

Write-Host "[Mock] Starting client dev server..." -ForegroundColor DarkGray

# Start client in foreground
try {
    Set-Location "$PSScriptRoot\client"
    npx vite
}
finally {
    # Cleanup: stop server job when client exits
    Write-Host ""
    Write-Host "[Mock] Shutting down..." -ForegroundColor DarkGray
    Stop-Job $serverJob -ErrorAction SilentlyContinue
    Remove-Job $serverJob -ErrorAction SilentlyContinue
    Write-Host "[Mock] Done." -ForegroundColor Green
}
