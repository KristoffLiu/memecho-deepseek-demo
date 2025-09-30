# MemEcho + DeepSeek AI 聊天机器人

一个结合了 MemEcho 记忆管理功能的 DeepSeek AI 聊天机器人，采用前后端分离架构，提供安全的服务器端处理和完整的数据持久化。

## 技术栈

### 前端
- **框架**: React 18 + TypeScript + Vite
- **UI 组件**: Lepton React UI
- **状态管理**: React Hooks
- **HTTP 客户端**: Fetch API

### 后端
- **框架**: Express.js + TypeScript
- **数据库**: SQLite3
- **AI 服务**: DeepSeek API + MemEcho API
- **安全**: Helmet + CORS + Rate Limiting

### 开发工具
- **构建工具**: Turbo + pnpm
- **代码质量**: ESLint + Prettier
- **类型检查**: TypeScript

## 项目特性

- 🔒 **安全架构**: API 密钥存储在服务器端，客户端无法访问
- 💾 **数据持久化**: 使用 SQLite 数据库存储聊天记录和会话
- 🧠 **记忆管理**: 通过 MemEcho SDK 实现对话记忆的长期存储
- 🤖 **智能对话**: 集成 DeepSeek AI 提供强大的对话能力
- 📚 **会话管理**: 支持多会话管理和历史记录查看
- 💻 **现代化界面**: 基于 Lepton React UI 的美观界面
- 📱 **响应式设计**: 支持桌面和移动设备
- 🌙 **深色模式**: 支持明暗主题切换
- ⚡ **高性能**: 前后端分离，优化加载速度

## 快速开始

### 环境要求

- Node.js 18+
- pnpm 8+

### 1. 克隆项目

```bash
git clone <repository-url>
cd memecho-deepseek-demo
```

### 2. 安装依赖

```bash
pnpm install
```

### 3. 配置后端

进入后端目录并配置环境变量：

```bash
cd apps/api
cp env.example .env
```

编辑 `.env` 文件，填入您的 API 密钥：

```env
# 服务器配置
PORT=3001
NODE_ENV=development

# API 密钥（服务器端安全存储）
MEMECHO_API_KEY=your_memecho_api_key_here
DEEPSEEK_API_KEY=your_deepseek_api_key_here

# 数据库配置
DATABASE_URL=./data/chat.db

# CORS 配置
CORS_ORIGIN=http://localhost:3000
```

### 4. 启动后端服务

```bash
# 开发模式
pnpm --filter api dev

# 或进入 api 目录
cd apps/api
npm run dev
```

后端服务将在 `http://localhost:3001` 启动。

### 5. 配置前端

在 `apps/web` 目录下创建 `.env` 文件：

```env
VITE_API_BASE_URL=http://localhost:3001/api
```

### 6. 启动前端

```bash
# 开发模式
pnpm --filter web dev

# 或进入 web 目录
cd apps/web
npm run dev
```

前端应用将在 `http://localhost:3000` 启动。

## 项目结构

```
memecho-deepseek-demo/
├── apps/
│   ├── web/                 # React 前端应用
│   │   ├── src/
│   │   │   ├── components/  # React 组件
│   │   │   ├── pages/       # 页面组件
│   │   │   ├── services/    # API 客户端
│   │   │   └── types/       # TypeScript 类型
│   │   └── package.json
│   └── api/                 # Express 后端应用
│       ├── src/
│       │   ├── database/    # 数据库模型
│       │   ├── services/    # 业务服务
│       │   ├── routes/      # API 路由
│       │   └── index.ts     # 服务器入口
│       └── package.json
├── packages/
│   └── memecho-sdk/         # MemEcho SDK
│       └── packages/
│           └── typescript/  # TypeScript SDK
├── turbo.json              # Turbo 配置
├── pnpm-workspace.yaml     # pnpm 工作空间配置
└── README.md
```

## 使用说明

1. **配置 API 密钥**: 在后端环境变量中设置 MemEcho 和 DeepSeek 的 API 密钥
2. **启动服务**: 先启动后端服务，再启动前端应用
3. **开始对话**: 在聊天界面输入消息，AI 会基于记忆提供智能回复
4. **管理会话**: 支持创建、切换、删除多个对话会话
5. **查看历史**: 所有对话记录都会持久化保存

## API 文档

### 健康检查
```http
GET /api/health
```

### 会话管理
```http
GET /api/chat/sessions              # 获取所有会话
POST /api/chat/sessions             # 创建新会话
GET /api/chat/sessions/{id}         # 获取会话详情
PUT /api/chat/sessions/{id}         # 更新会话标题
DELETE /api/chat/sessions/{id}      # 删除会话
```

### 消息管理
```http
GET /api/chat/sessions/{id}/messages    # 获取会话消息
POST /api/chat/sessions/{id}/messages   # 发送消息
```

## 开发指南

### 添加新功能

1. **后端**: 在 `apps/api/src` 下添加相应的服务和路由
2. **前端**: 在 `apps/web/src` 下添加相应的组件和服务
3. **类型**: 更新 TypeScript 类型定义
4. **测试**: 添加相应的测试用例
5. **文档**: 更新 API 文档

### 构建和部署

```bash
# 构建所有应用
pnpm build

# 构建特定应用
pnpm --filter web build
pnpm --filter api build
```

### 数据库管理

数据库文件位于 `apps/api/data/chat.db`，包含以下表：
- `chat_sessions`: 聊天会话
- `chat_messages`: 聊天消息

## 安全特性

- **API 密钥保护**: 所有外部 API 密钥存储在服务器端
- **输入验证**: 验证所有输入数据
- **速率限制**: 防止 API 滥用
- **CORS 配置**: 限制跨域访问
- **错误处理**: 安全的错误响应

## 部署

### Docker 部署

```bash
# 构建镜像
docker build -t memecho-deepseek-api ./apps/api
docker build -t memecho-deepseek-web ./apps/web

# 运行容器
docker run -p 3001:3001 memecho-deepseek-api
docker run -p 3000:3000 memecho-deepseek-web
```

### 环境变量

生产环境需要设置以下环境变量：
- `MEMECHO_API_KEY`: MemEcho API 密钥
- `DEEPSEEK_API_KEY`: DeepSeek API 密钥
- `DATABASE_URL`: 数据库文件路径
- `CORS_ORIGIN`: 允许的跨域来源

## 故障排除

### 常见问题

1. **API 密钥错误**: 检查后端环境变量配置
2. **数据库连接失败**: 确保数据库文件路径正确
3. **CORS 错误**: 检查 CORS_ORIGIN 配置
4. **前端无法连接后端**: 检查 VITE_API_BASE_URL 配置

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 联系方式

- 项目链接: [https://github.com/your-username/memecho-deepseek-demo](https://github.com/your-username/memecho-deepseek-demo)
- 问题反馈: [Issues](https://github.com/your-username/memecho-deepseek-demo/issues)

## 致谢

- [MemEcho](https://memecho.cloud/) - 提供记忆管理服务
- [DeepSeek](https://www.deepseek.com/) - 提供 AI 对话能力
- [Lepton React UI](https://lepton-ui.com/) - 提供 UI 组件
- [React](https://reactjs.org/) - 前端框架
- [Express.js](https://expressjs.com/) - 后端框架
- [SQLite](https://www.sqlite.org/) - 数据库
