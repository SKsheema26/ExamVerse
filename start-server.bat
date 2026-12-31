@echo off
title ExamVerse Backend Server
cd /d "%~dp0server"
echo Starting ExamVerse API Server on http://localhost:5000...
cmd /c npm start
pause
