#!/bin/bash

# MemEcho + DeepSeek AI 开发环境启动脚本

echo "🚀 启动 MemEcho + DeepSeek AI 开发环境..."

# 检查是否存在 .env 文件
if [ ! -f .env ]; then
    echo "⚠️  未找到 .env 文件，正在创建示例文件..."
    cat > .env << EOF
# MemEcho + DeepSeek AI 聊天机器人开发环境变量

# API 密钥
MEMECHO_API_KEY=your_memecho_api_key_here
DEEPSEEK_API_KEY=your_deepseek_api_key_here

# 数据库配置（Docker 数据库）
DATABASE_URL=postgresql://memecho:memecho_password@localhost:5432/memecho_chat

# Redis 配置（Docker Redis）
REDIS_URL=redis://localhost:6379

# 安全配置
JWT_SECRET=dev_jwt_secret
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=1000

# 服务器配置
PORT=3001
NODE_ENV=development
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

echo "🐳 启动数据库服务..."
docker-compose -f docker-compose.dev.yml up -d

echo "⏳ 等待数据库启动..."
sleep 5

echo "🔍 检查数据库状态..."
docker-compose -f docker-compose.dev.yml ps

echo "✅ 数据库启动完成！"
echo ""
echo "📋 现在您可以启动开发服务器："
echo ""
echo "1. 启动后端 API 服务器："
echo "   pnpm --filter api dev"
echo ""
echo "2. 启动前端开发服务器："
echo "   pnpm --filter web dev"
echo ""
echo "🌐 访问地址："
echo "   前端: http://localhost:3000"
echo "   API: http://localhost:3001/api/health"
echo ""
echo "🛑 停止数据库："
echo "   docker-compose -f docker-compose.dev.yml down"
