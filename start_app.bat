@echo off
cls

:: ================= ASCII BANNER ==================
echo ============================================================
echo    ___    ___    ___    __  __      _        _   _        
echo   / _ \  |   \  | _ )  |  \/  |    /_\      | | | |       
echo  | (_) | | |) | | _ \  | |\/| |   / _ \  _  | |_| |  _    
echo   \___/  |___/  |___/  |_|  |_|  /_/ \_\(_)  \___/  (_)   
echo.
echo              ADAM'S ROOMMATE BILL SPLITTER
echo ============================================================
echo.

:: ============== CHECK FOR NODE ===================
where node >nul 2>nul
IF %ERRORLEVEL% NEQ 0 (
    echo Node.js not found. Installing Node.js...
    echo This is required to run the bill splitter server.

    start /wait "" "node-installer\node-v20.11.1-x64.msi"

    echo Node.js installation complete.
) ELSE (
    echo Node.js already installed.
)

:: ============== CHECK FOR NPM INSTALL =============
IF NOT EXIST node_modules (
    echo Installing required Node modules...
    call npm install
    echo Dependencies installed.
) ELSE (
    echo Node modules already installed.
)

:: ============== START SERVER ======================
echo Starting server...
start "" cmd /k "node server.js"

echo.
echo Server running at: http://localhost:8080
echo Copy/paste that URL into your browser.
echo.

:: ============== QUIT OPTION =======================
:quitloop
set /p userInput=Press Q then Enter to stop server and exit: 
if /I "%userInput%"=="Q" (
    taskkill /F /IM node.exe >nul 2>&1
    echo Server stopped.
    exit
)
goto quitloop
