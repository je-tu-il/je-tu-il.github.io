@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "APP_TITLE=je-tu-il.github.io"
title %APP_TITLE%

echo ========================================================
echo   %APP_TITLE%
echo ========================================================
echo.
where python >nul 2>nul
if errorlevel 1 (
  echo Python est absent : la version simple du site va s'ouvrir, sans la scene 3D.
  start "" "%~dp0index.html"
  exit /b 0
)
echo Le site s'ouvre sur http://127.0.0.1:8377/
echo Fermez cette fenetre pour l'arreter.
start "" "http://127.0.0.1:8377/"
python -m http.server 8377 --bind 127.0.0.1
