@echo off
setlocal
cd /d "%~dp0"
echo ============================================
echo  Companion-Modul Wacker-VT Jingle Player - Bauen
echo ============================================
where node >nul 2>nul
if errorlevel 1 (
  echo FEHLER: Node.js wurde nicht gefunden. Bitte Node.js 22 LTS installieren: https://nodejs.org
  pause
  exit /b 1
)
where yarn >nul 2>nul
if errorlevel 1 (
  echo yarn fehlt, wird ueber corepack aktiviert ...
  call corepack enable
)
echo.
echo [1/3] Pakete installieren ...
call yarn install
if errorlevel 1 (
  echo FEHLER bei yarn install. Meldungen bitte an Claude schicken.
  pause
  exit /b 1
)
echo.
echo [2/3] Modul bauen und verpacken ...
call yarn package
if errorlevel 1 (
  echo FEHLER beim Bauen. Meldungen bitte an Claude schicken.
  pause
  exit /b 1
)
echo.
echo [3/3] Fertig. Die Paketdatei (.tgz) liegt in diesem Ordner:
dir /b *.tgz
echo.
echo Achtung: Der Dev-Ordner von Companion braucht node_modules UND dist. Nur loeschen, wenn du die .tgz nutzt.
choice /c NJ /n /m "node_modules und .yarn jetzt loeschen (nur wenn du die .tgz nutzt)? (N/J) "
if errorlevel 2 goto :clean
goto :end
:clean
echo Raeume auf ...
if exist "node_modules" rmdir /s /q "node_modules"
if exist ".yarn" rmdir /s /q ".yarn"
echo Aufgeraeumt. Zum erneuten Bauen einfach diese Datei noch einmal starten.
:end
pause
