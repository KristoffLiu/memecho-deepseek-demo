# MemEcho + DeepSeek AI 后端 API

这是 MemEcho + DeepSeek AI 聊天机器人的后端 API 服务器，提供安全的服务器端处理和数据持久化。

## 功能特性

- 🔒 **安全**: API 密钥存储在服务器端，不会暴露给客户端
- 💾 **持久化**: 使用 SQLite 数据库存储聊天记录和会话
- 🧠 **记忆管理**: 集成 MemEcho 提供长期记忆功能
- 🤖 **AI 聊天**: 集成 DeepSeek AI 提供智能对话
- 📊 **会话管理**: 支持多会话管理和历史记录
- 🚀 **高性能**: 使用 Express.js 和优化的数据库查询

## 快速开始

### 1. 安装依赖

```bash
cd apps/api
npm install
```

### 2. 配置环境变量

复制 `env.example` 到 `.env` 并填写配置：

```bash
cp env.example .env
```

编辑 `.env` 文件：

```env
# 服务器配置
PORT=3001
NODE_ENV=development

# API 密钥（服务器端安全存储）
MEMECHO_API_KEY=your_memecho_api_key_here
DEEPSEEK_API_KEY=your_deepseek_api_key_here

# 数据库配置
DATABASE_URL=./data/chat.db

# 安全配置
JWT_SECRET=your_jwt_secret_here
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# CORS 配置
CORS_ORIGIN=http://localhost:3000
```

### 3. 启动服务器

开发模式：
```bash
npm run dev
```

生产模式：
```bash
npm run build
npm start
```

服务器将在 `http://localhost:3001` 启动。

## API 文档

### 健康检查

```http
GET /api/health
```

### 会话管理

#### 获取所有会话
```http
GET /api/chat/sessions
```

#### 创建新会话
```http
POST /api/chat/sessions
Content-Type: application/json

{
  "title": "新对话"
}
```

#### 获取会话详情
```http
GET /api/chat/sessions/{sessionId}
```

#### 更新会话标题
```http
PUT /api/chat/sessions/{sessionId}
Content-Type: application/json

{
  "title": "新标题"
}
```

#### 删除会话
```http
DELETE /api/chat/sessions/{sessionId}
```

### 消息管理

#### 获取会话消息
```http
GET /api/chat/sessions/{sessionId}/messages
```

#### 发送消息
```http
POST /api/chat/sessions/{sessionId}/messages
Content-Type: application/json

{
  "content": "你好，我的名字是什么？"
}
```

## 数据库结构

### chat_sessions 表
- `id`: 会话ID (主键)
- `title`: 会话标题
- `created_at`: 创建时间
- `updated_at`: 更新时间
- `memory_lib_id`: MemEcho 记忆库ID

### chat_messages 表
- `id`: 消息ID (主键)
- `session_id`: 会话ID (外键)
- `role`: 角色 ('user' | 'assistant')
- `content`: 消息内容
- `timestamp`: 时间戳
- `user_message_id`: MemEcho 用户消息ID
- `assistant_message_id`: MemEcho 助手消息ID
- `usage`: 使用统计 (JSON)

## 安全特性

- **API 密钥保护**: 所有外部 API 密钥存储在服务器端
- **速率限制**: 防止 API 滥用
- **CORS 配置**: 限制跨域访问
- **输入验证**: 验证所有输入数据
- **错误处理**: 安全的错误响应

## 部署

### Docker 部署

```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY dist ./dist
EXPOSE 3001

CMD ["node", "dist/index.js"]
```

### 环境变量

生产环境需要设置以下环境变量：
- `MEMECHO_API_KEY`: MemEcho API 密钥
- `DEEPSEEK_API_KEY`: DeepSeek API 密钥
- `DATABASE_URL`: 数据库文件路径
- `CORS_ORIGIN`: 允许的跨域来源

## 监控和日志

服务器提供详细的日志记录，包括：
- API 请求和响应
- 错误和异常
- 性能指标
- 数据库操作

## 故障排除

### 常见问题

1. **API 密钥错误**: 检查环境变量配置
2. **数据库连接失败**: 确保数据库文件路径正确
3. **CORS 错误**: 检查 CORS_ORIGIN 配置
4. **速率限制**: 检查请求频率是否超过限制

### 日志查看

```bash
# 查看实时日志
npm run dev

# 查看错误日志
tail -f logs/error.log
```
