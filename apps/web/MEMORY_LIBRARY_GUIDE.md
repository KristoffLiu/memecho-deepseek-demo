# MemEcho 记忆库使用指南

## 📚 什么是 memoryLibId？

`memoryLibId` 是 MemEcho 系统中**记忆库的唯一标识符**，用于指定要存储和检索对话记忆的特定记忆库。

## 🎯 记忆库的作用

### 1. **记忆隔离**
- 不同的记忆库可以存储不同类型的对话内容
- 例如：工作对话、个人聊天、学习笔记等

### 2. **上下文管理**
- 从特定记忆库中检索相关的历史对话
- AI 可以基于特定领域的记忆提供更准确的回复

### 3. **数据组织**
- 将对话内容分类存储到不同的记忆库中
- 便于管理和查找特定主题的对话

## 🔍 记忆库的结构

```typescript
interface MemoryLibraryInformation {
  id: string        // 记忆库的唯一ID (这就是 memoryLibId)
  alias: string     // 记忆库的别名/名称
  size?: number     // 记忆库的大小（存储的消息数量）
}
```

## 🛠️ 在项目中的使用

### 自动初始化
当您连接服务时，系统会自动：
1. 检查是否已有记忆库
2. 如果没有，自动创建一个"默认聊天记忆库"
3. 使用该记忆库的ID进行后续操作

### 手动管理
您也可以通过代码手动管理记忆库：

```typescript
// 获取所有记忆库
const libraries = await chatService.getAvailableLibraries()

// 创建新记忆库
const newLibrary = await chatService.createLibrary(
  '工作记忆库',
  '存储工作相关的对话'
)

// 使用特定记忆库
chatService.setMemoryLibId(newLibrary.id)
```

## 📝 实际示例

### 场景1: 默认使用
```typescript
// 系统会自动创建或使用默认记忆库
const chatService = new ChatService({
  memechoApiKey: 'your_key',
  openaiApiKey: 'your_key',
  memoryLibId: 'default'  // 系统会自动处理
})
```

### 场景2: 多记忆库管理
```typescript
// 创建不同主题的记忆库
const workLibrary = await chatService.createLibrary('工作', '工作相关对话')
const personalLibrary = await chatService.createLibrary('个人', '个人聊天记录')

// 切换到工作记忆库
chatService.setMemoryLibId(workLibrary.id)
// 现在所有对话都会存储到工作记忆库中
```

## 🔄 工作流程

1. **用户发送消息** → 系统从当前记忆库检索相关历史
2. **AI 生成回复** → 基于历史上下文生成智能回复
3. **保存对话** → 将用户消息和AI回复都保存到记忆库
4. **下次对话** → 可以引用之前保存的对话内容

## 💡 最佳实践

### 1. **按主题分类**
- 工作记忆库：存储工作相关的对话
- 学习记忆库：存储学习笔记和问答
- 个人记忆库：存储日常聊天记录

### 2. **定期清理**
- 删除不再需要的记忆库
- 整理和合并相关主题的记忆库

### 3. **命名规范**
- 使用有意义的名称和描述
- 便于识别和管理

## ⚠️ 注意事项

1. **记忆库ID是唯一的**：每个记忆库都有唯一的ID
2. **数据持久化**：记忆库中的对话会永久保存
3. **权限控制**：只有拥有API密钥的用户才能访问记忆库
4. **存储限制**：注意记忆库的大小限制

## 🚀 高级功能

### 记忆库切换
```typescript
// 在运行时切换记忆库
await chatService.setMemoryLibId('new-library-id')
```

### 记忆库信息查看
```typescript
// 查看当前记忆库信息
const info = await chatService.getConfig()
console.log('当前记忆库ID:', info.memoryLibId)
```

这样，您就可以灵活地管理多个记忆库，为不同的对话场景提供个性化的记忆管理！
