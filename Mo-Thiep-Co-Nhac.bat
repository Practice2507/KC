@echo off
title Thiep 21/11 - Co Nhac YouTube 1:26
cd /d "%~dp0"
start "" "http://localhost:8765/index.html"
python -m http.server 8765
