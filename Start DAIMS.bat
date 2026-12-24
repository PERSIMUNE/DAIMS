@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "UV_CACHE_DIR=%CD%\.daims-local\cache"
set "UV_PYTHON_INSTALL_DIR=%CD%\.daims-local\python"
set "UV=.daims-local\uv.exe"
set "PY=.daims-local\env\Scripts\python.exe"
if exist "%UV%" goto python
echo Preparing DAIMS. The first launch needs internet access and may take several minutes.
powershell.exe -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $p=New-Item -ItemType Directory -Force .daims-local; $zip=Join-Path $p.FullName 'uv.zip'; Invoke-WebRequest -UseBasicParsing -Uri 'https://github.com/astral-sh/uv/releases/download/0.10.4/uv-x86_64-pc-windows-msvc.zip' -OutFile $zip; if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne '0f0e22d7507633bfb38d9b42fb6a0341f1f74b8e80b070a31231c354812432a3'){throw 'Download verification failed'}; Expand-Archive -Force -LiteralPath $zip -DestinationPath $p.FullName; Remove-Item -LiteralPath $zip"
if errorlevel 1 goto failed
:python
if exist "%PY%" goto launch
"%UV%" venv --python 3.11 .daims-local\env
if errorlevel 1 goto failed
:launch
"%PY%" launch_local.py %*
if errorlevel 1 goto failed
exit /b 0
:failed
echo Setup stopped. Check internet access and the message above.
pause
exit /b 1
