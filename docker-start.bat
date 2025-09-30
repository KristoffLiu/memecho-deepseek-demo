@echo off
echo 🐳 启动 MemEcho + DeepSeek AI 聊天机器人...

REM 检查是否存在 .env 文件
if not exist .env (
    echo ⚠️  未找到 .env 文件，正在创建示例文件...
    (
        echo # MemEcho + DeepSeek AI 聊天机器人环境变量
        echo.
        echo # API 密钥
        echo MEMECHO_API_KEY=your_memecho_api_key_here
        echo DEEPSEEK_API_KEY=your_deepseek_api_key_here
        echo.
        echo # 数据库配置
        echo DATABASE_URL=postgresql://memecho:memecho_password@postgres:5432/memecho_chat
        echo.
        echo # Redis 配置
        echo REDIS_URL=redis://redis:6379
        echo.
        echo # 安全配置
        echo JWT_SECRET=your_jwt_secret_here_change_this_in_production
        echo RATE_LIMIT_WINDOW_MS=900000
        echo RATE_LIMIT_MAX_REQUESTS=100
        echo.
        echo # 服务器配置
        echo PORT=3001
        echo NODE_ENV=production
        echo CORS_ORIGIN=http://localhost:3000
    ) > .env
    echo ✅ 已创建 .env 文件，请编辑其中的 API 密钥
    echo 📝 请编辑 .env 文件，设置正确的 API 密钥后重新运行此脚本
    pause
    exit /b 1
)

REM 检查 API 密钥是否已设置
findstr /C:"your_memecho_api_key_here" .env >nul
if %errorlevel% equ 0 (
    echo ⚠️  请先在 .env 文件中设置正确的 API 密钥
    echo 📝 编辑 .env 文件，将 your_memecho_api_key_here 和 your_deepseek_api_key_here 替换为真实的 API 密钥
    pause
    exit /b 1
)

findstr /C:"your_deepseek_api_key_here" .env >nul
if %errorlevel% equ 0 (
    echo ⚠️  请先在 .env 文件中设置正确的 API 密钥
    echo 📝 编辑 .env 文件，将 your_memecho_api_key_here 和 your_deepseek_api_key_here 替换为真实的 API 密钥
    pause
    exit /b 1
)

echo 🔧 构建 Docker 镜像...
docker-compose build

echo 🚀 启动服务...
docker-compose up -d

echo ⏳ 等待服务启动...
timeout /t 10 /nobreak >nul

echo 🔍 检查服务状态...
docker-compose ps

echo ✅ 服务启动完成！
echo 🌐 前端访问: http://localhost:3000
echo 🔗 API 文档: http://localhost:3001/api/health
echo.
echo 📊 查看日志:
echo   docker-compose logs -f
echo.
echo 🛑 停止服务:
echo   docker-compose down
echo.
pause
