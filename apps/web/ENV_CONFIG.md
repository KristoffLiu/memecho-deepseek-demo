# 前端环境变量配置

## 环境变量说明

### API 配置
- `API_BASE_URL`: 后端 API 的基础 URL（默认: `http://localhost:3001/api`）

### 服务器配置
- `PORT`: 前端开发服务器端口（默认: `3000`）

### 注意
前端不再需要直接配置 API 密钥，所有 API 调用都通过后端进行，更安全。

## 使用方法

### 1. 创建 .env 文件
在 `apps/web` 目录下创建 `.env` 文件：

```env
# API 配置
API_BASE_URL=http://localhost:3001/api

# 服务器配置
PORT=3000
```

### 2. 启动开发服务器

#### 使用默认配置
```bash
pnpm run dev:web
```

#### 使用自定义配置
```bash
# 设置环境变量后启动
PORT=8080 API_BASE_URL=http://localhost:3001/api pnpm run dev:web
```

### 3. 不同环境配置

#### 开发环境
```env
API_BASE_URL=http://localhost:3001/api
PORT=3000
```

#### 生产环境
```env
API_BASE_URL=https://api.yourdomain.com/api
PORT=80
```

#### Docker 环境
```env
API_BASE_URL=http://api:3001/api
PORT=3000
```

## 注意事项

1. **环境变量命名**：
   - `API_BASE_URL` 通过 Vite 的 `define` 配置映射到 `import.meta.env.VITE_API_BASE_URL`
   - `PORT` 是 Vite 内置支持的服务器端口配置
2. **API 密钥安全**：不建议在前端直接使用 API 密钥，应该通过后端代理
3. **端口冲突**：确保设置的端口没有被其他服务占用
4. **CORS 配置**：如果 API 和前端运行在不同端口，确保后端配置了正确的 CORS 设置
