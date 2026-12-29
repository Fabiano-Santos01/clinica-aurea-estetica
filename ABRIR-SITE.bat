@echo off
setlocal
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (
  start "AUREA" cmd /c "timeout /t 2 >nul & start http://localhost:8080"
  py -m http.server 8080
  goto :eof
)
where python >nul 2>nul
if %errorlevel%==0 (
  start "AUREA" cmd /c "timeout /t 2 >nul & start http://localhost:8080"
  python -m http.server 8080
  goto :eof
)
echo Python nao foi encontrado. Instale Python ou abra index.html diretamente no navegador.
pause
