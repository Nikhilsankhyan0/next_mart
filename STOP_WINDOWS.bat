@echo off
echo Stopping NexMart services...
taskkill /F /FI "WINDOWTITLE eq NexMart*" /T 2>nul
echo Done!
pause
