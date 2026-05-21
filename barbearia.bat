@echo off
title Barbearia Online — Dev Server
cd /d "%~dp0"

echo.
echo  ================================================
echo   BARBEARIA ONLINE
echo   Iniciando servidor de desenvolvimento...
echo  ================================================
echo.

:: Abre o navegador apos 3 segundos (tempo do Vite subir)
start "" cmd /c "ping 127.0.0.1 -n 4 > nul && start http://localhost:3090"

npm run dev
