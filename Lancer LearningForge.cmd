@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est requis. Installe la version LTS depuis nodejs.org puis relance ce fichier.
  pause
  exit /b 1
)
node serve.mjs --open
if errorlevel 1 pause
