@echo off
cd /d "%~dp0"
if exist package.json (
  call npm.cmd start
) else (
  node backend/school.mjs
)
pause
