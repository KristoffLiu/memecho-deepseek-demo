const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api'

export interface ChatSession {
  id: string
  title: string
  created_at: string
  updated_at: string
  memory_lib_id: string
}

export interface ChatMessage {
  id: string
  session_id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
  user_message_id?: string
  assistant_message_id?: string
  usage?: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      })

      const data = await response.json()

      if (!response.ok) {
        return {
          success: false,
          error: data.error || `HTTP ${response.status}: ${response.statusText}`
        }
      }

      return data
    } catch (error) {
      console.error('API请求失败:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : '网络请求失败'
      }
    }
  }

  // 会话管理
  async getSessions(): Promise<ApiResponse<ChatSession[]>> {
    return this.request<ChatSession[]>('/chat/sessions')
  }

  async createSession(title: string = '新对话'): Promise<ApiResponse<ChatSession>> {
    return this.request<ChatSession>('/chat/sessions', {
      method: 'POST',
      body: JSON.stringify({ title })
    })
  }

  async getSession(sessionId: string): Promise<ApiResponse<ChatSession>> {
    return this.request<ChatSession>(`/chat/sessions/${sessionId}`)
  }

  async updateSession(sessionId: string, title: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/chat/sessions/${sessionId}`, {
      method: 'PUT',
      body: JSON.stringify({ title })
    })
  }

  async clearSession(sessionId: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/chat/sessions/${sessionId}/messages`, {
      method: 'DELETE'
    })
  }

  async deleteSession(sessionId: string): Promise<ApiResponse<void>> {
    return this.request<void>(`/chat/sessions/${sessionId}`, {
      method: 'DELETE'
    })
  }

  // 消息管理
  async getMessages(sessionId: string): Promise<ApiResponse<ChatMessage[]>> {
    return this.request<ChatMessage[]>(`/chat/sessions/${sessionId}/messages`)
  }

  async sendMessage(sessionId: string, content: string): Promise<ApiResponse<{
    id: string
    content: string
    role: 'assistant'
    timestamp: string
    userMessageId: string
    assistantMessageId: string
    usage?: {
      prompt_tokens: number
      completion_tokens: number
      total_tokens: number
    }
  }>> {
    return this.request(`/chat/sessions/${sessionId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content })
    })
  }

  // 健康检查
  async healthCheck(): Promise<ApiResponse<any>> {
    try {
      return await this.request('/health')
    } catch (error) {
      // 如果健康检查 API 不可用，默认返回健康状态
      console.warn('健康检查 API 不可用，默认返回健康状态:', error)
      return {
        success: true,
        data: { status: 'healthy', message: 'API 暂时不可用，但前端正常运行' }
      }
    }
  }

  // 获取调试配置信息
  async getDebugConfig(): Promise<ApiResponse<{
    memechoApiKey: string
    deepseekApiKey: string
    hasMemechoKey: boolean
    hasDeepseekKey: boolean
    apiBaseUrl: string
    databaseUrl: string
    nodeEnv: string
    port: number
    timestamp: string
  }>> {
    return this.request('/debug/config')
  }
}

export const apiClient = new ApiClient()
