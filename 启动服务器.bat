@echo off
echo ===================================
echo 五子棋游戏服务器
echo ===================================
echo.
echo 正在启动服务器...
echo 服务器地址: http://localhost:8000
echo.
echo 按 Ctrl+C 停止服务器
echo ===================================
echo.

python -m http.server 8000
