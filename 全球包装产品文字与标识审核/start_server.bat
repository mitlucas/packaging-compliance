@echo off
chcp 65001 >nul
title 全球包装合规审核 - HTTP 服务器

echo ============================================================
echo   全球包装合规审核 v2.0
echo ============================================================
echo.

REM 切换到脚本所在目录
cd /d "%~dp0"

REM 检查 Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
  echo [错误] 未检测到 Python,请先安装 Python 3.x
  echo        下载地址: https://www.python.org/downloads/
  pause
  exit /b 1
)

set PORT=8000

echo [信息] 正在启动 HTTP 服务器,端口 %PORT% ...
echo [信息] 项目目录: %cd%
echo [信息] 访问地址: http://localhost:%PORT%/
echo.
echo [提示] 按 Ctrl+C 停止服务器
echo ============================================================
echo.

python -m http.server %PORT%

pause