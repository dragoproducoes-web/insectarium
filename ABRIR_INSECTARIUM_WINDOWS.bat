@echo off
cd /d "%~dp0"
title INSECTARIUM
where py >nul 2>nul
if %errorlevel%==0 (
    echo Iniciando INSECTARIUM...
    py -3 servidor_local.py
    goto fim
)
where python >nul 2>nul
if %errorlevel%==0 (
    echo Iniciando INSECTARIUM...
    python servidor_local.py
    goto fim
)
echo.
echo ERRO: Python 3 nao foi encontrado neste computador.
echo Instale Python 3 em https://www.python.org/downloads/windows/
echo Durante a instalacao, marque "Add Python to PATH".
echo Depois execute este arquivo novamente.
echo.
pause
exit /b 1
:fim
echo.
echo INSECTARIUM encerrado.
pause
