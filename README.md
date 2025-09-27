# MemEcho DeepSeek Demo

一个基于 React TypeScript 的 Monorepo 项目，使用 Git Submodules 管理共享的 UI 组件库。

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

- **Monorepo 管理**: Turbo
- **包管理器**: pnpm
- **前端框架**: Vite + React 18
- **语言**: TypeScript
- **样式**: Tailwind CSS
- **UI 组件库**: lepton-react-ui (自定义)
- **版本控制**: Git Submodules

## 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd memecho-deepseek-demo
```

### 2. 初始化 Git Submodules

```bash
git submodule init
git submodule update
```

### 3. 安装依赖

```bash
pnpm install
```

### 4. 构建共享库

```bash
cd packages/lepton-react-ui
pnpm install
pnpm run build
cd ../..
```

### 5. 启动开发服务器

```bash
pnpm run dev
```

访问 [http://localhost:3000](http://localhost:3000) 查看应用。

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
4. 在应用中使用 `import { ComponentName } from '@lepton-react-ui/react'`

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
