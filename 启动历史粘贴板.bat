@echo off
title 历史粘贴板
set ELECTRON_RUN_AS_NODE=
cd /d "%~dp0"
echo 历史粘贴板 v1.0
echo.
echo 正在启动...
C:\Progra~1\nodejs\node.exe "%~dp0node_modules\electron\cli.js" "%~dp0"
