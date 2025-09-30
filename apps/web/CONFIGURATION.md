# 配置说明

## 环境变量配置

在项目根目录创建 `.env` 文件，包含以下配置：

```env
# DeepSeek API配置
VITE_DEEPSEEK_API_KEY=your_deepseek_api_key_here

# MemEcho API配置
VITE_MEMECHO_API_KEY=your_memecho_api_key_here
VITE_MEMECHO_BASE_URL=https://api.memecho.cloud

# 默认记忆库ID
VITE_DEFAULT_MEMORY_LIB_ID=default

# DeepSeek模型
VITE_DEEPSEEK_MODEL=deepseek-chat
```

## 获取API密钥

### DeepSeek API密钥
1. 访问 [DeepSeek 官网](https://www.deepseek.com/)
2. 注册账号并登录
3. 在控制台中创建API密钥
4. 将密钥复制到 `VITE_DEEPSEEK_API_KEY`

### MemEcho API密钥
1. 访问 [MemEcho 官网](https://memecho.cloud/)
2. 注册账号并登录
3. 在控制台中创建API密钥
4. 将密钥复制到 `VITE_MEMECHO_API_KEY`

## 使用方式

### 方式1: 环境变量（推荐）
如果配置了环境变量，应用会自动加载并连接服务。

### 方式2: 手动输入
如果未配置环境变量，可以在界面中手动输入API密钥：
1. 在顶部输入框中输入 DeepSeek API Key
2. 在第二个输入框中输入 MemEcho API Key
3. 点击"连接"按钮

## 功能特性

- **记忆管理**: 所有对话都会自动保存到 MemEcho 记忆库
- **上下文理解**: AI 能够记住之前的对话内容
- **实时同步**: 对话内容与 MemEcho 系统实时同步
- **健康检查**: 可以检查服务连接状态
- **错误处理**: 完整的错误提示和处理机制

## ⚠️ 安全警告

**重要**: 此应用在浏览器环境中直接使用 API 密钥，存在以下安全风险：

1. **API 密钥暴露**: 浏览器中的 API 密钥可能被恶意脚本或用户查看
2. **网络监听**: 网络请求可能被中间人攻击
3. **客户端存储**: API 密钥存储在客户端，容易被提取

### 安全建议

**开发环境**: 可以安全使用，但请使用测试 API 密钥

**生产环境**: 强烈建议使用以下安全方案：
- 使用后端代理服务
- 实现 API 密钥服务器端验证
- 使用 OAuth 或其他安全认证方式
- 限制 API 密钥的权限和配额

## 故障排除

### 常见问题

1. **"缺少环境变量"错误**
   - 确保 `.env` 文件存在且包含所有必需的变量
   - 检查变量名是否正确（必须以 `VITE_` 开头）

2. **"连接服务失败"错误**
   - 检查API密钥是否正确
   - 确保网络连接正常
   - 验证API密钥是否有效

3. **"发送消息失败"错误**
   - 检查 DeepSeek API 密钥是否有效
   - 确保 MemEcho API 密钥正确
   - 检查记忆库ID是否存在

### 调试步骤

1. 打开浏览器开发者工具
2. 查看控制台日志
3. 检查网络请求是否成功
4. 验证API响应格式

### 常见API调用错误

#### 1. "Required parameter 'queryData' was null or undefined"
**原因**: API调用参数格式不正确
**解决**: 已修复，现在使用正确的参数格式 `{ queryData }`

#### 2. "401 Unauthorized" 错误
**原因**: MemEcho API 认证失败
**解决**: 已修复，SDK 现在自动添加正确的 Bearer 认证头

#### 2.1. "API Key验证失败: 400" 错误
**原因**: API Key 没有正确传递给 MemEcho API
**解决**: 已修复，SDK 现在强制在所有请求中添加认证头

#### 2.2. "422 Unprocessable Content" 错误
**原因**: 创建记忆库时缺少必需的 `alias` 字段
**解决**: 已修复，现在自动添加 `alias` 字段

#### 3. "Failed to prepare memory context"
**原因**: MemEcho API调用失败
**解决**: 检查API密钥和网络连接

#### 4. "无法初始化记忆库"
**原因**: 无法创建或获取记忆库
**解决**: 检查MemEcho API权限和配额

### 测试连接

您可以在浏览器控制台中运行以下代码来测试连接：

```javascript
// 测试MemEcho连接
import { testMemEchoConnection } from './src/services/test-memecho'
testMemEchoConnection('your-memecho-api-key')

// 测试记忆库功能
import { testMemoryLibrary } from './src/services/test-memory-library'
testMemoryLibrary('your-memecho-api-key')
```

### 记忆库调试

如果遇到记忆库相关的问题，可以：

1. **检查控制台日志** - 查看详细的初始化过程
2. **运行记忆库测试** - 使用上面的 `testMemoryLibrary` 函数
3. **使用调试脚本** - 加载 `debug-memory-library.js` 进行详细调试
4. **检查API权限** - 确保API密钥有创建记忆库的权限
5. **查看网络请求** - 在浏览器开发者工具中检查API调用

#### 快速调试步骤

1. 在浏览器中打开开发者工具
2. 在控制台中运行：
   ```javascript
   // 加载调试脚本
   const script = document.createElement('script')
   script.src = '/src/debug-memory-library.js'
   document.head.appendChild(script)
   
   // 等待脚本加载后运行
   setTimeout(() => {
     debugMemoryLibrary('your-memecho-api-key')
   }, 1000)
   ```
