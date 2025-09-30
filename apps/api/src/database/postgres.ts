import { Pool, PoolClient } from 'pg'
import { v4 as uuidv4 } from 'uuid'
import { createServiceLogger } from '../services/logger.js'

export interface ChatSession {
  id: string
  title: string
  created_at: string
  updated_at: string
  memory_lib_id: string
  user_id?: string
  metadata?: any
}

export interface ChatMessage {
  id: string
  session_id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: string
  user_message_id?: string
  assistant_message_id?: string
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
  metadata?: any
}

export class PostgresDatabaseManager {
  private pool: Pool
  private logger = createServiceLogger('PostgreSQL')

  constructor(connectionString: string) {
    this.pool = new Pool({
      connectionString,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    })

    // 处理连接错误
    this.pool.on('error', (err) => {
      this.logger.error('PostgreSQL 连接池错误', { error: err.message })
    })
  }

  async initialize(): Promise<void> {
    try {
      this.logger.business('初始化数据库连接')
      
      // 测试连接
      const client = await this.pool.connect()
      this.logger.businessSuccess('PostgreSQL 数据库连接成功')
      
      // 创建表
      this.logger.business('创建数据库表结构')
      await client.query(`
        CREATE TABLE IF NOT EXISTS chat_sessions (
          id VARCHAR(255) PRIMARY KEY,
          title VARCHAR(255) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          memory_lib_id VARCHAR(255) NOT NULL,
          user_id VARCHAR(255)
        );

        CREATE TABLE IF NOT EXISTS chat_messages (
          id VARCHAR(255) PRIMARY KEY,
          session_id VARCHAR(255) NOT NULL,
          role VARCHAR(50) NOT NULL,
          content TEXT NOT NULL,
          timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          user_message_id VARCHAR(255),
          assistant_message_id VARCHAR(255),
          prompt_tokens INTEGER,
          completion_tokens INTEGER,
          total_tokens INTEGER,
          FOREIGN KEY (session_id) REFERENCES chat_sessions(id) ON DELETE CASCADE
        );

        CREATE INDEX IF NOT EXISTS idx_messages_session_id ON chat_messages (session_id);
        CREATE INDEX IF NOT EXISTS idx_messages_timestamp ON chat_messages (timestamp);
        CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON chat_sessions (user_id);
        CREATE INDEX IF NOT EXISTS idx_sessions_updated_at ON chat_sessions (updated_at);
      `)
      
      this.logger.businessSuccess('PostgreSQL 数据库表创建完成')
      client.release()
    } catch (error) {
      this.logger.businessError('PostgreSQL 数据库初始化失败', error instanceof Error ? error.message : 'Unknown error')
      throw error
    }
  }

  async createSession(title: string, memoryLibId: string = 'default', userId?: string): Promise<ChatSession> {
    const id = uuidv4()
    const now = new Date().toISOString()

    this.logger.dbOperation('创建会话', 'chat_sessions', { title, memoryLibId, userId })

    const query = `
      INSERT INTO chat_sessions (id, title, created_at, updated_at, memory_lib_id, user_id)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `

    const startedAt = Date.now()
    const result = await this.pool.query(query, [id, title, now, now, memoryLibId, userId])
    const duration = Date.now() - startedAt
    
    this.logger.dbSuccess('创建会话', duration, { sessionId: id, title })
    return result.rows[0]
  }

  async getSessions(userId?: string): Promise<ChatSession[]> {
    let query = 'SELECT * FROM chat_sessions'
    const params: any[] = []

    if (userId) {
      query += ' WHERE user_id = $1'
      params.push(userId)
    }

    query += ' ORDER BY updated_at DESC'

    this.logger.dbOperation('获取会话列表', 'chat_sessions', { userId })
    const startedAt = Date.now()
    const result = await this.pool.query(query, params)
    const duration = Date.now() - startedAt
    
    this.logger.dbSuccess('获取会话列表', duration, { count: result.rows.length, userId })
    return result.rows
  }

  async getSession(sessionId: string): Promise<ChatSession | null> {
    const query = 'SELECT * FROM chat_sessions WHERE id = $1'
    
    this.logger.dbOperation('获取会话详情', 'chat_sessions', { sessionId })
    const startedAt = Date.now()
    const result = await this.pool.query(query, [sessionId])
    const duration = Date.now() - startedAt
    
    const session = result.rows[0] || null
    this.logger.dbSuccess('获取会话详情', duration, { sessionId, found: !!session })
    return session
  }

  async updateSession(sessionId: string, title: string, memoryLibId?: string): Promise<void> {
    let query = 'UPDATE chat_sessions SET title = $1, updated_at = $2'
    const params: any[] = [title, new Date().toISOString()]
    
    if (memoryLibId) {
      query += ', memory_lib_id = $3 WHERE id = $4'
      params.push(memoryLibId, sessionId)
    } else {
      query += ' WHERE id = $3'
      params.push(sessionId)
    }
    
    this.logger.dbOperation('更新会话', 'chat_sessions', { sessionId, title, memoryLibId })
    const startedAt = Date.now()
    await this.pool.query(query, params)
    const duration = Date.now() - startedAt
    
    this.logger.dbSuccess('更新会话', duration, { sessionId, title })
  }

  async deleteSession(sessionId: string): Promise<void> {
    const query = 'DELETE FROM chat_sessions WHERE id = $1'
    
    this.logger.dbOperation('删除会话', 'chat_sessions', { sessionId })
    const startedAt = Date.now()
    await this.pool.query(query, [sessionId])
    const duration = Date.now() - startedAt
    
    this.logger.dbSuccess('删除会话', duration, { sessionId })
  }

  async addMessage(
    message: Omit<ChatMessage, 'id' | 'timestamp'>
  ): Promise<ChatMessage>
  async addMessage(
    sessionId: string,
    role: 'user' | 'assistant' | 'system',
    content: string,
    userMessageId?: string,
    assistantMessageId?: string,
    usage?: any
  ): Promise<ChatMessage>
  async addMessage(
    sessionIdOrMessage: string | Omit<ChatMessage, 'id' | 'timestamp'>,
    role?: 'user' | 'assistant' | 'system',
    content?: string,
    userMessageId?: string,
    assistantMessageId?: string,
    usage?: any
  ): Promise<ChatMessage> {
    const id = uuidv4()
    const now = new Date().toISOString()

    // 处理两种调用方式
    let messageData: Omit<ChatMessage, 'id' | 'timestamp'>
    
    if (typeof sessionIdOrMessage === 'string') {
      // 旧的方式：addMessage(sessionId, role, content, ...)
      messageData = {
        session_id: sessionIdOrMessage,
        role: role!,
        content: content!,
        ...(userMessageId && { user_message_id: userMessageId }),
        ...(assistantMessageId && { assistant_message_id: assistantMessageId }),
        ...(usage && { usage })
      }
    } else {
      // 新的方式：addMessage(messageObject)
      messageData = sessionIdOrMessage
    }

    const query = `
      INSERT INTO chat_messages (id, session_id, role, content, timestamp, user_message_id, assistant_message_id, prompt_tokens, completion_tokens, total_tokens)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `

    this.logger.dbOperation('添加消息', 'chat_messages', { 
      sessionId: messageData.session_id, 
      role: messageData.role,
      contentLength: messageData.content.length 
    })
    
    const startedAt = Date.now()
    const result = await this.pool.query(query, [
      id,
      messageData.session_id,
      messageData.role,
      messageData.content,
      now,
      messageData.user_message_id,
      messageData.assistant_message_id,
      messageData.usage?.prompt_tokens,
      messageData.usage?.completion_tokens,
      messageData.usage?.total_tokens
    ])
    const duration = Date.now() - startedAt

    this.logger.dbSuccess('添加消息', duration, { 
      messageId: id, 
      sessionId: messageData.session_id, 
      role: messageData.role 
    })
    return result.rows[0]
  }

  async getMessages(sessionId: string): Promise<ChatMessage[]> {
    const query = `
      SELECT * FROM chat_messages 
      WHERE session_id = $1 
      ORDER BY timestamp ASC
    `

    this.logger.dbOperation('获取消息列表', 'chat_messages', { sessionId })
    const startedAt = Date.now()
    const result = await this.pool.query(query, [sessionId])
    const duration = Date.now() - startedAt
    
    this.logger.dbSuccess('获取消息列表', duration, { sessionId, count: result.rows.length })
    return result.rows.map(row => ({
      ...row,
      usage: row.usage ? JSON.parse(row.usage) : undefined
    }))
  }

  async clearSession(sessionId: string): Promise<void> {
    const query = 'DELETE FROM chat_messages WHERE session_id = $1'
    
    this.logger.dbOperation('清空会话消息', 'chat_messages', { sessionId })
    const startedAt = Date.now()
    await this.pool.query(query, [sessionId])
    const duration = Date.now() - startedAt
    
    this.logger.dbSuccess('清空会话消息', duration, { sessionId })
  }

  async close(): Promise<void> {
    this.logger.business('关闭数据库连接池')
    await this.pool.end()
    this.logger.businessSuccess('数据库连接池已关闭')
  }

  // 事务支持
  async withTransaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
    this.logger.business('开始数据库事务')
    const client = await this.pool.connect()
    try {
      await client.query('BEGIN')
      const result = await callback(client)
      await client.query('COMMIT')
      this.logger.businessSuccess('数据库事务提交成功')
      return result
    } catch (error) {
      await client.query('ROLLBACK')
      this.logger.businessError('数据库事务回滚', error instanceof Error ? error.message : 'Unknown error')
      throw error
    } finally {
      client.release()
    }
  }
}
