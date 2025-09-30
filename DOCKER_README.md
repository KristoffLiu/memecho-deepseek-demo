# 🐳 Docker 部署指南

MemEcho + DeepSeek AI 聊天机器人现在支持完整的 Docker 化部署，包括 PostgreSQL 数据库和 Redis 缓存。

## 📋 系统要求

- Docker Desktop (Windows/Mac) 或 Docker Engine (Linux)
- Docker Compose
- 至少 2GB 可用内存
- 至少 1GB 可用磁盘空间

## 🚀 快速开始

### 1. 克隆项目

```bash
git clone <your-repo-url>
cd memecho-deepseek-demo
```

### 2. 配置环境变量

创建 `.env` 文件：

```bash
# 复制示例文件
cp .env.docker .env

# 编辑 .env 文件，设置您的 API 密钥
notepad .env  # Windows
# 或
nano .env     # Linux/Mac
```

在 `.env` 文件中设置：

```env
# API 密钥（必需）
MEMECHO_API_KEY=your_actual_memecho_api_key
DEEPSEEK_API_KEY=your_actual_deepseek_api_key

# 其他配置（可选）
JWT_SECRET=your_secure_jwt_secret
```

### 3. 启动服务

```bash
# 使用启动脚本（推荐）
./docker-start.sh

# 或手动启动
docker-compose up -d
```

### 4. 访问应用

- **前端**: http://localhost:3000
- **API 健康检查**: http://localhost:3001/api/health
- **API 文档**: http://localhost:3001/api/chat

## 🏗️ 服务架构

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   前端 (Nginx)   │    │   后端 (Node.js) │    │  PostgreSQL DB  │
│   Port: 3000    │◄──►│   Port: 3001    │◄──►│   Port: 5432    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │   Redis Cache   │
                       │   Port: 6379    │
                       └─────────────────┘
```

## 📊 服务管理

### 查看服务状态

```bash
docker-compose ps
```

### 查看日志

```bash
# 查看所有服务日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f api
docker-compose logs -f web
docker-compose logs -f postgres
```

### 重启服务

```bash
# 重启所有服务
docker-compose restart

# 重启特定服务
docker-compose restart api
```

### 停止服务

```bash
# 停止服务（保留数据）
docker-compose down

# 停止服务并删除数据
docker-compose down -v
```

## 🔧 开发模式

### 本地开发

如果您想在本地开发，可以只启动数据库服务：

```bash
# 只启动数据库和 Redis
docker-compose up -d postgres redis

# 在本地运行前端和后端
pnpm --filter web dev
pnpm --filter api dev
```

### 热重载开发

修改 `docker-compose.yml` 中的服务配置，添加卷挂载：

```yaml
api:
  build:
    context: ./apps/api
    dockerfile: Dockerfile.dev  # 开发版 Dockerfile
  volumes:
    - ./apps/api/src:/app/src
  environment:
    - NODE_ENV=development
```

## 🗄️ 数据持久化

### 数据库数据

PostgreSQL 数据存储在 Docker 卷中：

```bash
# 查看卷
docker volume ls

# 备份数据
docker-compose exec postgres pg_dump -U memecho memecho_chat > backup.sql

# 恢复数据
docker-compose exec -T postgres psql -U memecho memecho_chat < backup.sql
```

### Redis 数据

Redis 数据也持久化存储：

```bash
# 查看 Redis 数据
docker-compose exec redis redis-cli

# 备份 Redis 数据
docker-compose exec redis redis-cli BGSAVE
```

## 🔒 安全配置

### 生产环境

在生产环境中，请确保：

1. **更改默认密码**：
   ```env
   POSTGRES_PASSWORD=your_secure_password
   JWT_SECRET=your_very_secure_jwt_secret
   ```

2. **使用 HTTPS**：
   - 配置 SSL 证书
   - 更新 CORS_ORIGIN 为您的域名

3. **限制网络访问**：
   ```yaml
   # 在 docker-compose.yml 中
   postgres:
     ports: []  # 不暴露端口到主机
   redis:
     ports: []  # 不暴露端口到主机
   ```

### 环境变量安全

- 不要在代码中硬编码 API 密钥
- 使用 `.env` 文件管理环境变量
- 在生产环境中使用 Docker Secrets 或环境变量注入

## 🐛 故障排除

### 常见问题

1. **端口冲突**：
   ```bash
   # 检查端口占用
   netstat -an | findstr :3000
   netstat -an | findstr :3001
   ```

2. **数据库连接失败**：
   ```bash
   # 检查数据库日志
   docker-compose logs postgres
   
   # 检查数据库连接
   docker-compose exec postgres psql -U memecho -d memecho_chat
   ```

3. **API 密钥错误**：
   ```bash
   # 检查环境变量
   docker-compose exec api env | grep API_KEY
   ```

4. **内存不足**：
   ```bash
   # 检查 Docker 资源使用
   docker stats
   ```

### 重置所有数据

```bash
# 停止并删除所有容器和卷
docker-compose down -v

# 删除所有镜像
docker-compose down --rmi all

# 重新构建和启动
docker-compose up -d --build
```

## 📈 性能优化

### 数据库优化

1. **连接池配置**：
   ```typescript
   // 在 postgres.ts 中调整
   max: 20,                    // 最大连接数
   idleTimeoutMillis: 30000,   // 空闲超时
   connectionTimeoutMillis: 2000, // 连接超时
   ```

2. **索引优化**：
   ```sql
   -- 在 init.sql 中添加更多索引
   CREATE INDEX idx_messages_content ON chat_messages USING gin(to_tsvector('english', content));
   ```

### 缓存优化

1. **Redis 配置**：
   ```yaml
   redis:
     command: redis-server --maxmemory 256mb --maxmemory-policy allkeys-lru
   ```

2. **应用缓存**：
   ```typescript
   // 在服务中添加缓存逻辑
   const cacheKey = `session:${sessionId}:messages`
   const cached = await redis.get(cacheKey)
   ```

## 📚 更多资源

- [Docker 官方文档](https://docs.docker.com/)
- [Docker Compose 文档](https://docs.docker.com/compose/)
- [PostgreSQL 文档](https://www.postgresql.org/docs/)
- [Redis 文档](https://redis.io/docs/)
