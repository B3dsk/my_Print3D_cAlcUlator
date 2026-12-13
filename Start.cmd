@echo off
setlocal
set "app=%LOCALAPPDATA%\B3DPrintStudio\4c12170"
set "src=https://raw.githubusercontent.com/B3dsk/my_Print3D_cAlcUlator/4c12170595b634df99b3f9846844ff9580693ba6"
if not exist "%app%\" mkdir "%app%" || goto fail
for %%F in (style.css catalog.js filament.js calc.js ui.js index.html) do (
    if not exist "%app%\%%F" (
        echo B3D - Stahujem %%F...
        "%SystemRoot%\System32\curl.exe" -fsSL --retry 2 "%src%/%%F" -o "%app%\%%F.part" || goto fail
        move /y "%app%\%%F.part" "%app%\%%F" >nul || goto fail
    )
)
start "" "%app%\index.html"
exit /b 0
:fail
echo B3D - Skontrolujte internetove pripojenie a pristup k priecinku LocalAppData.
pause
exit /b 1
