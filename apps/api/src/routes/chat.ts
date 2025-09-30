import { Router, Request, Response } from 'express'
import { ChatService } from '../services/chatService.js'
import { PostgresDatabaseManager } from '../database/postgres.js'
import { createServiceLogger } from '../services/logger.js'

export function createChatRoutes(chatService: ChatService, db: PostgresDatabaseManager): Router {
  const router = Router()
  const logger = createServiceLogger('Chat API')

  // 获取所有聊天会话
  router.get('/sessions', async (req, res) => {
    try {
      logger.business('获取会话列表请求', { ip: req.ip, userAgent: req.get('User-Agent') })
      const sessions = await db.getSessions()
      logger.businessSuccess('获取会话列表成功', { count: sessions.length })
      res.json({ success: true, data: sessions })
    } catch (error) {
      logger.businessError('获取会话列表失败', error instanceof Error ? error.message : 'Unknown error')
      res.status(500).json({ 
        success: false, 
        error: '获取会话列表失败' 
      })
    }
  })

  // 创建新会话
  router.post('/sessions', async (req, res) => {
    try {
      const { title = '新对话' } = req.body
      logger.business('创建新会话请求', { title, ip: req.ip })
      
      // 先为会话创建专用记忆库
      const memoryLibId = await chatService.createSessionMemoryLibrary('temp-session-id', title)
      
      // 创建会话记录，使用真实的记忆库ID
      const session = await db.createSession(title, memoryLibId)
      
      // 返回更新后的会话信息
      const updatedSession = await db.getSession(session.id)
      
      logger.businessSuccess('创建新会话成功', { sessionId: session.id, title, memoryLibId })
      res.json({ success: true, data: updatedSession })
    } catch (error) {
      logger.businessError('创建会话失败', error instanceof Error ? error.message : 'Unknown error', { title: req.body.title })
      res.status(500).json({ 
        success: false, 
        error: '创建会话失败' 
      })
    }
  })

  // 获取会话详情
  router.get('/sessions/:sessionId', async (req, res) => {
    try {
      const { sessionId } = req.params
      logger.business('获取会话详情请求', { sessionId, ip: req.ip })
      
      const session = await db.getSession(sessionId)
      
      if (!session) {
        logger.business('会话不存在', { sessionId })
        return res.status(404).json({ 
          success: false, 
          error: '会话不存在' 
        })
      }

      logger.businessSuccess('获取会话详情成功', { sessionId, title: session.title })
      res.json({ success: true, data: session })
    } catch (error) {
      logger.businessError('获取会话详情失败', error instanceof Error ? error.message : 'Unknown error', { sessionId: req.params.sessionId })
      res.status(500).json({ 
        success: false, 
        error: '获取会话详情失败' 
      })
    }
  })

  // 获取会话消息
  router.get('/sessions/:sessionId/messages', async (req, res) => {
    try {
      const { sessionId } = req.params
      logger.business('获取会话消息请求', { sessionId, ip: req.ip })
      
      const messages = await db.getMessages(sessionId)
      logger.businessSuccess('获取会话消息成功', { sessionId, messageCount: messages.length })
      res.json({ success: true, data: messages })
    } catch (error) {
      logger.businessError('获取消息列表失败', error instanceof Error ? error.message : 'Unknown error', { sessionId: req.params.sessionId })
      res.status(500).json({ 
        success: false, 
        error: '获取消息列表失败' 
      })
    }
  })

  // 发送消息
  router.post('/sessions/:sessionId/messages', async (req, res) => {
    try {
      const { sessionId } = req.params
      const { content } = req.body

      logger.business('发送消息请求', { 
        sessionId, 
        contentLength: content?.length || 0, 
        ip: req.ip 
      })

      if (!content || typeof content !== 'string') {
        logger.business('消息内容验证失败', { sessionId, content: content })
        return res.status(400).json({ 
          success: false, 
          error: '消息内容不能为空' 
        })
      }

      // 检查会话是否存在
      const session = await db.getSession(sessionId)
      if (!session) {
        logger.business('会话不存在', { sessionId })
        return res.status(404).json({ 
          success: false, 
          error: '会话不存在' 
        })
      }

      const result = await chatService.chatWithLLM(content, sessionId)
      
      // 获取刚创建的消息信息
      const messages = await db.getMessages(sessionId)
      const assistantMessage = messages[messages.length - 1] // 最后一条消息应该是助手的回复
      
      if (!assistantMessage) {
        logger.businessError('获取助手消息失败', 'Assistant message not found after chat completion', { sessionId })
        return res.status(500).json({ 
          success: false, 
          error: '获取助手回复失败' 
        })
      }
      
      logger.businessSuccess('发送消息成功', { 
        sessionId, 
        userMessageId: result.userMessageId,
        assistantMessageId: result.assistantMessageId,
        responseLength: result.llmResponse.length,
        usage: result.usage
      })
      
      return res.json({ 
        success: true, 
        data: {
          id: assistantMessage.id,
          content: result.llmResponse,
          role: 'assistant',
          timestamp: assistantMessage.timestamp,
          userMessageId: result.userMessageId,
          assistantMessageId: result.assistantMessageId,
          usage: result.usage
        }
      })
    } catch (error) {
      logger.businessError('发送消息失败', error instanceof Error ? error.message : 'Unknown error', { 
        sessionId: req.params.sessionId,
        contentLength: req.body.content?.length || 0
      })
      res.status(500).json({ 
        success: false, 
        error: '发送消息失败，请稍后重试' 
      })
    }
  })

  // 更新会话标题
  router.put('/sessions/:sessionId', async (req, res) => {
    try {
      const { sessionId } = req.params
      const { title } = req.body

      logger.business('更新会话标题请求', { sessionId, title, ip: req.ip })

      if (!title || typeof title !== 'string') {
        logger.business('标题验证失败', { sessionId, title })
        return res.status(400).json({ 
          success: false, 
          error: '标题不能为空' 
        })
      }

      await db.updateSession(sessionId, title)
      logger.businessSuccess('更新会话标题成功', { sessionId, title })
      res.json({ success: true })
    } catch (error) {
      logger.businessError('更新会话标题失败', error instanceof Error ? error.message : 'Unknown error', { 
        sessionId: req.params.sessionId,
        title: req.body.title
      })
      res.status(500).json({ 
        success: false, 
        error: '更新会话标题失败' 
      })
    }
  })

  // 更新会话标题
  router.put('/sessions/:sessionId', async (req, res) => {
    try {
      const { sessionId } = req.params
      const { title } = req.body
      
      if (!title || typeof title !== 'string' || title.trim().length === 0) {
        logger.businessError('更新会话标题失败', '标题不能为空', { sessionId, ip: req.ip })
        return res.status(400).json({ 
          success: false, 
          error: '标题不能为空' 
        })
      }
      
      logger.business('更新会话标题请求', { sessionId, title: title.trim(), ip: req.ip })
      
      await db.updateSession(sessionId, title.trim())
      logger.businessSuccess('更新会话标题成功', { sessionId, title: title.trim() })
      
      return res.json({ 
        success: true, 
        message: '会话标题更新成功' 
      })
    } catch (error) {
      logger.businessError('更新会话标题失败', error instanceof Error ? error.message : 'Unknown error', { sessionId: req.params.sessionId })
      return res.status(500).json({ 
        success: false, 
        error: '更新会话标题失败' 
      })
    }
  })

  // 清空会话消息
  router.delete('/sessions/:sessionId/messages', async (req, res) => {
    try {
      const { sessionId } = req.params
      logger.business('清空会话消息请求', { sessionId, ip: req.ip })
      
      await db.clearSession(sessionId)
      logger.businessSuccess('清空会话消息成功', { sessionId })
      res.json({ success: true })
    } catch (error) {
      logger.businessError('清空会话失败', error instanceof Error ? error.message : 'Unknown error', { sessionId: req.params.sessionId })
      res.status(500).json({ 
        success: false, 
        error: '清空会话失败' 
      })
    }
  })

  // 删除会话
  router.delete('/sessions/:sessionId', async (req, res) => {
    try {
      const { sessionId } = req.params
      logger.business('删除会话请求', { sessionId, ip: req.ip })
      
      await db.deleteSession(sessionId)
      logger.businessSuccess('删除会话成功', { sessionId })
      res.json({ success: true })
    } catch (error) {
      logger.businessError('删除会话失败', error instanceof Error ? error.message : 'Unknown error', { sessionId: req.params.sessionId })
      res.status(500).json({ 
        success: false, 
        error: '删除会话失败' 
      })
    }
  })

  return router
}
