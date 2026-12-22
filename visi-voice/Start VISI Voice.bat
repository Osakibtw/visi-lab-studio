@echo off
cd /d "%~dp0"
start "" /b cmd /c "timeout /t 2 /nobreak >nul && start "" http://127.0.0.1:4175/"
"C:\Users\Natha\OneDrive\Documents\YT\visi-studio\tools\node-v22.16.0-win-x64\node.exe" "%~dp0node_modules\vite\bin\vite.js" --host 127.0.0.1 --port 4175 --strictPort
pause
