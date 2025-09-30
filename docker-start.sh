#!/bin/bash

# MemEcho + DeepSeek AI 聊天机器人 Docker 启动脚本

echo "🐳 启动 MemEcho + DeepSeek AI 聊天机器人..."

# 检查是否存在 .env 文件
if [ ! -f .env ]; then
    echo "⚠️  未找到 .env 文件，正在创建示例文件..."
    cat > .env << EOF
# MemEcho + DeepSeek AI 聊天机器人环境变量

# API 密钥
MEMECHO_API_KEY=your_memecho_api_key_here
DEEPSEEK_API_KEY=your_deepseek_api_key_here

# 数据库配置
DATABASE_URL=postgresql://memecho:memecho_password@postgres:5432/memecho_chat

# Redis 配置
REDIS_URL=redis://redis:6379

# 安全配置
JWT_SECRET=your_jwt_secret_here_change_this_in_production
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# 服务器配置
PORT=3001
NODE_ENV=production
CORS_ORIGIN=http://localhost:3000
EOF
    echo "✅ 已创建 .env 文件，请编辑其中的 API 密钥"
    echo "📝 请编辑 .env 文件，设置正确的 API 密钥后重新运行此脚本"
    exit 1
fi

# 检查 API 密钥是否已设置
if grep -q "your_memecho_api_key_here" .env || grep -q "your_deepseek_api_key_here" .env; then
    echo "⚠️  请先在 .env 文件中设置正确的 API 密钥"
    echo "📝 编辑 .env 文件，将 your_memecho_api_key_here 和 your_deepseek_api_key_here 替换为真实的 API 密钥"
    exit 1
fi

echo "🔧 构建 Docker 镜像..."
docker-compose build

echo "🚀 启动服务..."
docker-compose up -d

echo "⏳ 等待服务启动..."
sleep 10

echo "🔍 检查服务状态..."
docker-compose ps

echo "✅ 服务启动完成！"
echo "🌐 前端访问: http://localhost:3000"
echo "🔗 API 文档: http://localhost:3001/api/health"
echo ""
echo "📊 查看日志:"
echo "  docker-compose logs -f"
echo ""
echo "🛑 停止服务:"
echo "  docker-compose down"
