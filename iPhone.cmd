@echo off
cd /d "%~dp0"
echo Trusted private Wi-Fi only. Python 3 required.
where py >nul 2>nul && (py -3 mobile.py) || python mobile.py
pause
