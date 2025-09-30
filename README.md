# MemEcho + DeepSeek AI 聊天机器人

一个结合了 MemEcho 记忆管理功能的 DeepSeek AI 聊天机器人，基于 React TypeScript 构建的现代化 Monorepo 项目。

## 项目结构

```
memecho-deepseek-demo/
├── apps/
│   └── web/                    # Vite React 应用
├── packages/
│   └── lepton-react-ui/        # lepton-react-ui 共享组件库 (Git Submodule)
├── scripts/                    # 设置脚本
├── package.json               # 根 package.json
├── pnpm-workspace.yaml        # pnpm 工作空间配置
├── turbo.json                 # Turbo 配置
├── tsconfig.json              # TypeScript 配置
└── README.md
```

## 技术栈

### 前端
- **框架**: Vite + React 18
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **UI 组件库**: lepton-react-ui (自定义)

### 后端
- **运行时**: Node.js + Express
- **数据库**: PostgreSQL
- **缓存**: Redis
- **AI 聊天**: DeepSeek API 集成
- **记忆管理**: MemEcho SDK

### 部署
- **容器化**: Docker + Docker Compose
- **数据库**: PostgreSQL (Docker)
- **缓存**: Redis (Docker)
- **反向代理**: Nginx

### 开发工具
- **Monorepo 管理**: Turbo
- **包管理器**: pnpm
- **版本控制**: Git Submodules
- **代码质量**: ESLint + TypeScript

## 快速开始

### 方式一：Docker 部署（推荐）

#### 1. 克隆项目

```bash
git clone <repository-url>
cd memecho-deepseek-demo
```

#### 2. 配置环境变量

```bash
# Windows
docker-start.bat

# Linux/Mac
./docker-start.sh
```

按照提示编辑 `.env` 文件，设置您的 API 密钥。

#### 3. 启动服务

```bash
docker-compose up -d
```

#### 4. 访问应用

- **前端**: http://localhost:3000
- **API 健康检查**: http://localhost:3001/api/health

> 📖 详细的 Docker 部署指南请查看 [DOCKER_README.md](./DOCKER_README.md)

### 方式二：本地开发（推荐）

#### 1. 克隆项目

```bash
git clone <repository-url>
cd memecho-deepseek-demo
```

#### 2. 初始化 Git Submodules

```bash
git submodule init
git submodule update
```

#### 3. 安装依赖

```bash
pnpm install
```

#### 4. 构建共享库

```bash
cd packages/lepton-react-ui
pnpm install
pnpm run build
cd ../..
```

#### 5. 启动数据库（Docker）

```bash
# Windows
dev-start.bat

# Linux/Mac
./dev-start.sh

# 或使用 pnpm 脚本
pnpm run dev:db
```

#### 6. 配置环境变量

**后端环境变量**（根目录 `.env` 文件）：
```env
MEMECHO_API_KEY=your_memecho_api_key
DEEPSEEK_API_KEY=your_deepseek_api_key
DATABASE_URL=postgresql://memecho:memecho_password@localhost:5432/memecho_chat
```

**前端环境变量**（`apps/web/.env` 文件，可选）：
```env
# API 配置
API_BASE_URL=http://localhost:3001/api

# 服务器配置
PORT=3000
```

> 🔒 **安全说明**：前端不再需要配置 API 密钥，所有 API 调用都通过后端进行，确保安全性。

> 📖 详细的前端环境变量配置请查看 [apps/web/ENV_CONFIG.md](./apps/web/ENV_CONFIG.md)

#### 7. 启动开发服务器

```bash
# 启动后端 API 服务器
pnpm run dev:api

# 启动前端开发服务器（新终端）
pnpm run dev:web

# 或使用自定义配置启动前端
PORT=8080 API_BASE_URL=http://localhost:3001/api pnpm run dev:web
```

#### 8. 访问应用

- **前端**: http://localhost:3000
- **API 健康检查**: http://localhost:3001/api/health

#### 9. 停止服务

```bash
# 停止数据库
pnpm run dev:db:down

# 或使用 Docker Compose
docker-compose -f docker-compose.dev.yml down
```

### 方式三：完全本地开发

如果您不想使用 Docker 数据库，可以：

1. 安装 PostgreSQL 和 Redis 到本地
2. 修改 `.env` 文件中的数据库连接字符串
3. 按照方式二的步骤 6-8 启动服务

## 可用脚本

### 根目录脚本

- `pnpm run dev` - 启动所有应用的开发服务器
- `pnpm run build` - 构建所有应用和包
- `pnpm run preview` - 预览构建结果
- `pnpm run lint` - 运行 ESLint 检查
- `pnpm run test` - 运行测试
- `pnpm run type-check` - 运行 TypeScript 类型检查
- `pnpm run clean` - 清理构建文件

### Web 应用脚本

```bash
cd apps/web
pnpm run dev      # 启动开发服务器
pnpm run build    # 构建生产版本
pnpm run preview  # 预览构建结果
pnpm run lint     # 运行 ESLint
```

### lepton-react-ui 库脚本

```bash
cd packages/lepton-react-ui
pnpm run build    # 构建库
pnpm run dev      # 监听模式构建
pnpm run lint     # 运行 ESLint
pnpm run type-check # 类型检查
```

## 开发指南

### 添加新的 UI 组件

1. 在 `packages/lepton-react-ui/src/components/` 中创建组件文件
2. 在 `packages/lepton-react-ui/src/index.ts` 中导出组件
3. 运行 `pnpm run build` 构建库
4. 在应用中使用 `import { ComponentName } from 'lepton-react-ui'`

### 添加新的应用

1. 在 `apps/` 目录下创建新应用
2. 在根目录的 `package.json` 中添加 workspace 配置
3. 在 `turbo.json` 中配置构建管道

## Git Submodules 管理

### 更新 lepton-ui 库

```bash
cd packages/lepton-ui
git pull origin main
cd ../..
git add packages/lepton-ui
git commit -m "Update lepton-ui submodule"
```

### 克隆包含 Submodules 的项目

```bash
git clone --recursive <repository-url>
```

## 项目特性

- 🤖 **智能对话**: 集成 DeepSeek AI 提供强大的对话能力
- 🧠 **记忆管理**: 通过 MemEcho SDK 实现对话记忆的持久化存储
- 📚 **知识库**: 支持将对话内容保存到 MemEcho 知识库
- 🔄 **实时同步**: 对话内容与 MemEcho 系统实时同步
- ✅ **Monorepo 架构**: 使用 Turbo 管理多个包和应用
- ✅ **包管理器**: pnpm 提供更快的依赖安装
- ✅ **Git Submodules**: 管理共享的 lepton-react-ui 组件库
- ✅ **TypeScript 支持**: 全项目 TypeScript 配置
- ✅ **现代化构建**: Vite + React 18
- ✅ **样式系统**: Tailwind CSS 集成
- ✅ **代码质量**: ESLint + TypeScript 检查
- ✅ **开发体验**: 热重载 + 类型检查

## 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 许可证

MIT License
