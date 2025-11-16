@echo off
cls
:: ================= ASCII BANNER ==================
type extra\banner.txt
echo(
echo              ADAM'S ROOMMATE BILL SPLITTER
echo ============================================================
echo(
:: ============== CHECK FOR NODE ===================
where node >nul 2>nul
IF %ERRORLEVEL% NEQ 0 (
    echo Node.js not found. Installing Node.js...
    echo This is required to run the bill splitter server.
    echo(
    echo IMPORTANT: Node.js will install additional tools.
    echo Please wait for ALL installations to complete before closing windows.
    echo(
    pause
    start /wait "" "node\node-v23.11.1-x64.msi"
    echo(
    echo Node.js MSI installation complete.
    echo If additional tool installations are still running, please wait for them to finish.
    echo(
    echo Press any key once ALL installations are complete...
    pause >nul
    
    echo(
    echo Restarting script to apply changes...
    timeout /t 2 >nul
    start "" "%~f0"
    exit
)

echo Node.js already installed.
echo(
:: ============== CHECK FOR NPM INSTALL =============
IF NOT EXIST node_modules (
    echo Installing required Node modules...
    call npm install
    echo Dependencies installed.
) ELSE (
    echo Node modules already installed.
)
echo(
:: ============== START SERVER ======================
echo Starting server...
start "" cmd /k "node server.js"
echo(
echo Server running at: http://localhost:8080
echo Copy/paste that URL into your browser.
echo(
:: ============== QUIT OPTION =======================
:quitloop
set /p userInput=Press Q then Enter to stop server and exit: 
if /I "%userInput%"=="Q" (
    taskkill /F /IM node.exe >nul 2>&1
    echo Server stopped.
    pause
    exit
)
goto quitloop