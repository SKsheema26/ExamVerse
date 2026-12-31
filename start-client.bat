@echo off
title ExamVerse Frontend Client
cd /d "%~dp0client"
echo Starting ExamVerse React Client on http://localhost:3000...
cmd /c npm run dev
pause
