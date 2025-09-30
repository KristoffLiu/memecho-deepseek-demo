# DeepSeek AI 聊天应用

这是一个基于 MemEcho 和 DeepSeek 的聊天机器人应用，提供类似 ChatGPT 的聊天体验。

## 功能特性

### 🎨 现代化 UI
- 类似 ChatGPT 的聊天界面设计
- 支持深色/浅色主题切换
- 响应式设计，支持移动端
- 流畅的动画效果

### 💬 聊天功能
- 实时消息发送和接收
- 消息历史记录
- 打字指示器（加载状态）
- 消息时间戳显示
- 支持多行文本输入

### 🧠 MemEcho 集成
- 智能记忆管理
- 对话历史存储
- 上下文感知搜索
- API Key 配置

### 🛠️ 开发工具
- 新建对话
- 清空聊天记录
- 设置面板
- 连接状态指示

## 组件结构

```
src/
├── components/
│   └── chat/
│       ├── ChatMessage.tsx    # 聊天消息组件
│       ├── ChatInput.tsx      # 输入框组件
│       ├── ChatContainer.tsx  # 聊天容器组件
│       └── index.ts          # 组件导出
├── pages/
│   └── ChatPage.tsx          # 主聊天页面
└── App.tsx                   # 应用入口
```

## 使用方法

### 1. 启动应用
```bash
cd apps/web
pnpm run dev
```

### 2. 配置 MemEcho
1. 在顶部工具栏输入您的 MemEcho API Key
2. 点击"连接"按钮
3. 连接成功后，状态指示器会显示绿色

### 3. 开始聊天
1. 在底部输入框输入您的问题
2. 按 Enter 发送消息（Shift+Enter 换行）
3. 等待 AI 回复

## 组件说明

### ChatMessage
显示单条聊天消息，支持用户和 AI 两种角色。

**Props:**
- `id`: 消息唯一标识
- `content`: 消息内容
- `role`: 消息角色（'user' | 'assistant'）
- `timestamp`: 时间戳
- `isLoading`: 是否显示加载状态

### ChatInput
聊天输入框，支持多行文本和键盘快捷键。

**Props:**
- `onSendMessage`: 发送消息回调
- `disabled`: 是否禁用
- `placeholder`: 占位符文本
- `maxLength`: 最大字符数

### ChatContainer
聊天容器，管理消息列表和输入框。

**Props:**
- `messages`: 消息列表
- `onSendMessage`: 发送消息回调
- `isLoading`: 是否正在加载
- `disabled`: 是否禁用输入

## 样式定制

应用使用 Tailwind CSS 进行样式管理，支持：

- 深色/浅色主题
- 响应式布局
- 自定义动画
- 滚动条样式

## 待实现功能

- [ ] DeepSeek API 集成
- [ ] 文件上传功能
- [ ] 消息搜索
- [ ] 对话导出
- [ ] 多语言支持
- [ ] 语音输入
- [ ] 消息编辑/删除

## 技术栈

- **React 18** - 前端框架
- **TypeScript** - 类型安全
- **Tailwind CSS** - 样式框架
- **MemEcho SDK** - 记忆管理
- **Vite** - 构建工具
- **lepton-react-ui** - UI 组件库
