@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 20 or newer & pause & exit /b 1)
node server.mjs
pause
