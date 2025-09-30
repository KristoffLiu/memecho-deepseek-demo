import { MemEchoClient } from 'memecho-sdk'
import { createServiceLogger } from './logger.js'

interface MemoryQueryResult {
  readyMessages: Array<{
    role: string
    content: Array<{
      type: string
      text: string
    }>
  }>
  messageId: string
}

interface AppendResult {
  messageId: string
}

export class MemEchoService {
  private client: MemEchoClient
  private logger = createServiceLogger('MemEcho API')

  constructor(apiKey: string, baseUrl: string = 'https://api.memecho.cloud') {
    this.client = new MemEchoClient({
      apiKey,
      baseUrl
    })
  }

  private async request<T>(
    method: string,
    path: string,
    data?: any
  ): Promise<T> {
    try {
      const startedAt = Date.now()
      this.logger.apiRequest(method, path, data)

      if (method === 'POST' && path === '/memory/query') {
        this.logger.debug('调用 queryMemory，参数:', { data })
        const response = await this.client.queryMemory(data)
        const duration = Date.now() - startedAt
        this.logger.apiSuccess(method, path, duration)
        return response as T
      } else if (method === 'POST' && path === '/memory/append-assistant-message') {
        const response = await this.client.appendToMemoryLibrary(data)
        const duration = Date.now() - startedAt
        this.logger.apiSuccess(method, path, duration)
        return response as T
      } else if (method === 'GET' && path === '/health') {
        const response = await this.client.healthCheck()
        const duration = Date.now() - startedAt
        this.logger.apiSuccess(method, path, duration)
        return response as T
      } else if (method === 'POST' && path === '/memory/create') {
        const response = await this.client.createMemoryLibrary(data)
        const duration = Date.now() - startedAt
        this.logger.apiSuccess(method, path, duration)
        return response as T
      } else if (method === 'GET' && path === '/memory/list') {
        const response = await this.client.listMemoryLibraries()
        const duration = Date.now() - startedAt
        this.logger.apiSuccess(method, path, duration)
        return response as T
      } else {
        throw new Error(`Unsupported API endpoint: ${method} ${path}`)
      }
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Unknown error'
      
      // 尝试提取更详细的错误信息
      let detailedError = errMsg
      let statusCode = 'unknown'
      let responseBody = 'unknown'
      
      if (error && typeof error === 'object') {
        // 检查是否有 HTTP 状态码
        if ('status' in error) {
          statusCode = String(error.status)
          detailedError = `HTTP ${error.status}: ${errMsg}`
        }
        
        // 检查是否有响应数据
        if ('response' in error && error.response) {
          const response = error.response as any
          if (response.data) {
            responseBody = JSON.stringify(response.data)
            detailedError += ` | Response: ${responseBody}`
          } else if (response.statusText) {
            responseBody = response.statusText
            detailedError += ` | Status: ${response.statusText}`
          }
        }
        
        // 检查是否有 URL 信息
        if ('url' in error) {
          detailedError += ` | URL: ${error.url}`
        }
      }
      
      const errorDetails = {
        method,
        path,
        error: detailedError,
        originalError: errMsg,
        statusCode,
        responseBody,
        stack: error instanceof Error ? error.stack : undefined,
        data: data ? JSON.stringify(data).slice(0, 300) : undefined,
        fullError: error
      }
      
      this.logger.apiError(method, path, detailedError)
      this.logger.error('MemEcho API 详细错误信息', errorDetails)
      throw new Error(`MemEcho API Error: ${detailedError}`)
    }
  }

  async prepareMemory(userInput: string, memoryLibId: string): Promise<{
    messages: Array<{
      role: string
      content: Array<{
        type: string
        text: string
      }>
    }>
    userMessageId: string
  }> {
    const queryData = {
      query: {
        role: 'user',
        content: [{ type: 'text', text: userInput }]
      },
      memoryLibId: memoryLibId,
      readonly: false,
      includeUserQuery: true,
      requireRawRecallMessageIdList: false
    }

    const memory = await this.request<MemoryQueryResult>('POST', '/memory/query', queryData)

    return {
      messages: memory.readyMessages,
      userMessageId: memory.messageId
    }
  }

  async appendAssistantMessage(memoryLibId: string, llmResponse: string): Promise<string> {
    const appendData = {
      assistantMessage: {
        role: 'assistant',
        content: [{
          type: 'text',
          text: llmResponse
        }]
      },
      memoryLibId: memoryLibId
    }

    const result = await this.request<AppendResult>('POST', '/memory/append-assistant-message', appendData)
    return result.messageId
  }

  async healthCheck(): Promise<any> {
    return this.request<any>('GET', '/health')
  }

  async createLibrary(name: string, description: string, alias: string): Promise<any> {
    const data = { name, description, alias }
    return this.request<any>('POST', '/memory/create', data)
  }

  async listLibraries(): Promise<any[]> {
    const response = await this.request<{ memoryLibs: any[] }>('GET', '/memory/list')
    return response.memoryLibs || []
  }

  async getOrCreateDefaultLibrary(): Promise<string> {
    const defaultLibraryName = 'default'
    this.logger.business('检查默认记忆库是否存在', { alias: defaultLibraryName })
    const existingLibraries = await this.listLibraries()
    const defaultLibrary = existingLibraries.find(lib => lib.alias === defaultLibraryName)

    if (defaultLibrary) {
      this.logger.businessSuccess('默认记忆库已存在', { id: defaultLibrary.id, alias: defaultLibraryName })
      return defaultLibrary.id
    } else {
      this.logger.business('创建默认记忆库中…', { alias: defaultLibraryName })
      const newLibrary = await this.createLibrary(
        '默认聊天记忆库',
        '存储与AI助手的对话记录',
        'default'
      )
      if (newLibrary) {
        this.logger.businessSuccess('默认记忆库创建成功', { id: newLibrary.id, alias: defaultLibraryName })
        return newLibrary.id
      }
      this.logger.businessError('创建默认记忆库', 'Failed to create default memory library')
      throw new Error('Failed to create default memory library')
    }
  }
}
