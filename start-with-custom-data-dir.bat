@echo off
REM CogniNote Custom Data Directory Startup Script
REM Set data storage path to D drive
set COGNOTE_DATA_DIR=D:\CogniNote-Data
set PORT=3002

echo Starting CogniNote...
echo Data will be saved to: %COGNOTE_DATA_DIR%
echo Server will run on port: %PORT%

REM Start application
node server.js

pause