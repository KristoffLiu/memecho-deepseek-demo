import { MemEchoService } from './memechoService.js'
import { OpenAIService, ChatMessage } from './openaiService.js'
import { PostgresDatabaseManager, ChatMessage as DBChatMessage } from '../database/postgres.js'
import { createServiceLogger } from './logger.js'

export interface ChatResult {
  llmResponse: string
  userMessageId: string
  assistantMessageId: string
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export class ChatService {
  private memechoService: MemEchoService
  private openaiService: OpenAIService
  private db: PostgresDatabaseManager
  private logger = createServiceLogger('Chat Service')

  constructor(
    memechoApiKey: string,
    deepseekApiKey: string,
    db: PostgresDatabaseManager
  ) {
    this.memechoService = new MemEchoService(memechoApiKey)
    this.openaiService = new OpenAIService(deepseekApiKey)
    this.db = db
  }

  /**
   * 为会话创建专用的记忆库
   */
  async createSessionMemoryLibrary(sessionId: string, sessionTitle: string): Promise<string> {
    try {
      this.logger.business('为会话创建记忆库', { sessionId, sessionTitle })
      
      const memoryLibName = `会话-${sessionTitle}`
      const memoryLibAlias = `session-${sessionId}`
      const memoryLibDescription = `会话 "${sessionTitle}" 的专用记忆库`
      
      const memoryLibrary = await this.memechoService.createLibrary(
        memoryLibName,
        memoryLibDescription,
        memoryLibAlias
      )
      
      this.logger.businessSuccess('会话记忆库创建成功', { sessionId, memoryLibId: memoryLibrary.id })
      return memoryLibrary.id
    } catch (error) {
      this.logger.businessError('创建会话记忆库', error instanceof Error ? error.message : 'Unknown error', { sessionId })
      throw error
    }
  }

  /**
   * 获取或创建会话的记忆库
   */
  async getOrCreateSessionMemoryLibrary(sessionId: string, sessionTitle: string): Promise<string> {
    try {
      this.logger.business('获取或创建会话记忆库', { sessionId, sessionTitle })
      
      // 首先检查会话是否已经有记忆库
      const session = await this.db.getSession(sessionId)
      if (session && session.memory_lib_id && session.memory_lib_id !== 'temp-memory-lib-id') {
        this.logger.businessSuccess('会话已有记忆库', { sessionId, memoryLibId: session.memory_lib_id })
        return session.memory_lib_id
      }

      // 如果没有有效的记忆库，创建新的记忆库
      if (session && session.memory_lib_id === 'temp-memory-lib-id') {
        this.logger.business('检测到临时记忆库ID，创建新的记忆库', { sessionId, oldMemoryLibId: session.memory_lib_id })
      }
      const memoryLibId = await this.createSessionMemoryLibrary(sessionId, sessionTitle)
      
      // 更新会话记录，关联记忆库
      if (session) {
        await this.db.updateSession(sessionId, sessionTitle, memoryLibId)
      }
      
      return memoryLibId
    } catch (error) {
      this.logger.businessError('获取会话记忆库', error instanceof Error ? error.message : 'Unknown error', { sessionId })
      throw error
    }
  }

  /**
   * 与AI聊天 - 每个会话使用独立的记忆库
   */
  async chatWithLLM(
    userInput: string,
    sessionId: string
  ): Promise<ChatResult> {
    try {
      this.logger.business('开始处理聊天请求', { sessionId, userInputLength: userInput.length })
      
      // 1. 获取会话信息
      const session = await this.db.getSession(sessionId)
      if (!session) {
        this.logger.businessError('会话不存在', `会话 ${sessionId} 不存在`, { sessionId })
        throw new Error(`会话 ${sessionId} 不存在`)
      }

      // 2. 获取或创建会话的记忆库
      const memoryLibId = await this.getOrCreateSessionMemoryLibrary(sessionId, session.title)

      // 3. 准备记忆上下文
      const { messages, userMessageId } = await this.memechoService.prepareMemory(
        userInput,
        memoryLibId
      )

      this.logger.debug('MemEcho 返回的消息', { messageCount: messages?.length, userMessageId })

      if (!messages || !Array.isArray(messages)) {
        this.logger.businessError('无效的消息数据', 'Invalid messages data from MemEcho', { messages })
        throw new Error('Invalid messages data from MemEcho')
      }

      // 如果消息为空，创建包含用户输入的消息
      let finalMessages = messages
      if (messages.length === 0) {
        this.logger.business('MemEcho 无消息，创建默认用户消息')
        finalMessages = [{
          role: 'user',
          content: [{
            type: 'text',
            text: userInput
          }]
        }]
      } else {
        this.logger.business('使用 MemEcho 消息', { messageCount: messages.length })
      }

      // 4. 与DeepSeek AI聊天
      const chatMessages: ChatMessage[] = finalMessages.map(msg => {
        const processedMsg = {
          role: msg.role as 'user' | 'assistant' | 'system',
          content: Array.isArray(msg.content)
            ? msg.content.map(c => c.text || '').join('')
            : String(msg.content || '')
        }
        return processedMsg
      })

      this.logger.business('准备发送给 DeepSeek', { messageCount: chatMessages.length })
      const llmResponse = await this.openaiService.chatWithLLM(chatMessages)

      // 5. 将助手回复追加到记忆库
      const assistantMessageId = await this.memechoService.appendAssistantMessage(
        memoryLibId,
        llmResponse.content
      )

      // 6. 保存消息到数据库
      const userMessage: Omit<DBChatMessage, 'id' | 'timestamp'> = {
        session_id: sessionId,
        role: 'user',
        content: userInput,
        ...(userMessageId && { user_message_id: userMessageId })
      }

      const assistantMessage: Omit<DBChatMessage, 'id' | 'timestamp'> = {
        session_id: sessionId,
        role: 'assistant',
        content: llmResponse.content,
        ...(assistantMessageId && { assistant_message_id: assistantMessageId }),
        ...(llmResponse.usage && { usage: llmResponse.usage })
      }

      await this.db.addMessage(userMessage)
      await this.db.addMessage(assistantMessage)

      this.logger.businessSuccess('聊天请求处理完成', { 
        sessionId, 
        userMessageId, 
        assistantMessageId,
        responseLength: llmResponse.content.length 
      })

      return {
        llmResponse: llmResponse.content,
        userMessageId,
        assistantMessageId,
        ...(llmResponse.usage && { usage: llmResponse.usage })
      }
    } catch (error) {
      this.logger.businessError('聊天服务错误', error instanceof Error ? error.message : 'Unknown error', { sessionId })
      throw new Error(`Failed to process chat request: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * 删除会话及其关联的记忆库
   */
  async deleteSessionWithMemory(sessionId: string): Promise<void> {
    try {
      this.logger.business('删除会话及其记忆', { sessionId })
      
      const session = await this.db.getSession(sessionId)
      if (!session) {
        this.logger.business('会话不存在，无需删除', { sessionId })
        return
      }

      // 删除数据库中的会话（消息会级联删除）
      await this.db.deleteSession(sessionId)

      // 注意：这里不删除 MemEcho 中的记忆库，因为可能包含重要信息
      // 如果需要删除记忆库，可以添加相应的方法
      this.logger.businessSuccess('会话及其数据已删除', { sessionId })
    } catch (error) {
      this.logger.businessError('删除会话失败', error instanceof Error ? error.message : 'Unknown error', { sessionId })
      throw error
    }
  }

  /**
   * 获取会话的记忆库信息
   */
  async getSessionMemoryInfo(sessionId: string): Promise<{ memoryLibId: string; memoryLibName: string } | null> {
    try {
      this.logger.business('获取会话记忆库信息', { sessionId })
      
      const session = await this.db.getSession(sessionId)
      if (!session || !session.memory_lib_id) {
        this.logger.business('会话无记忆库', { sessionId })
        return null
      }

      // 这里可以添加获取记忆库详细信息的逻辑
      const result = {
        memoryLibId: session.memory_lib_id,
        memoryLibName: `会话-${session.title}`
      }
      
      this.logger.businessSuccess('获取会话记忆库信息成功', { sessionId, ...result })
      return result
    } catch (error) {
      this.logger.businessError('获取会话记忆库信息失败', error instanceof Error ? error.message : 'Unknown error', { sessionId })
      return null
    }
  }
}