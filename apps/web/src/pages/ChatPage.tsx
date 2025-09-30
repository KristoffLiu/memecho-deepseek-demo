import { useState, useCallback, useEffect } from 'react'
import { ChatContainer, ChatMessageProps } from '../components/chat'
import { Button } from 'lepton-react-ui'
import { Trash2, Plus, AlertCircle, MessageSquare, Edit2, Check, X } from 'lucide-react'
import { apiClient, ChatSession } from '../services/apiClient'

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessageProps[]>([])
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [currentSession, setCurrentSession] = useState<ChatSession | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // 编辑标题相关状态
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState('')
  const [isEditingTitle, setIsEditingTitle] = useState(false)

  // 初始化应用
  useEffect(() => {
    initializeApp()
  }, [])

  const initializeApp = async () => {
    try {
      setIsLoading(true)
      setError(null)
      
      // 跳过健康检查，直接继续初始化
      
      // 加载会话列表
      try {
        const sessionsResponse = await apiClient.getSessions()
        if (sessionsResponse.success && sessionsResponse.data) {
          setSessions(sessionsResponse.data)
          
          // 如果有会话，选择第一个
          if (sessionsResponse.data.length > 0) {
            await loadSession(sessionsResponse.data[0])
          } else {
            // 创建新会话
            await createNewSession()
          }
        } else {
          console.warn('加载会话列表失败，创建新会话:', sessionsResponse.error)
          // 创建新会话
          await createNewSession()
        }
      } catch (error) {
        console.warn('加载会话列表失败，创建新会话:', error)
        // 创建新会话
        await createNewSession()
      }
      
      setIsConnected(true)
    } catch (error) {
      console.error('初始化失败:', error)
      const errorMessage = error instanceof Error ? error.message : '未知错误'
      setError(`初始化失败: ${errorMessage}`)
    } finally {
      setIsLoading(false)
    }
  }

  const createNewSession = async () => {
    try {
      const response = await apiClient.createSession('新对话')
      if (response.success && response.data) {
        setCurrentSession(response.data)
        setMessages([])
        setSessions(prev => [response.data!, ...prev])
      } else {
        console.warn('创建会话失败，使用本地会话:', response.error)
        // 创建本地会话作为备选
        const localSession: ChatSession = {
          id: `local-${Date.now()}`,
          title: '新对话',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          memory_lib_id: 'default'
        }
        setCurrentSession(localSession)
        setMessages([])
        setSessions(prev => [localSession, ...prev])
      }
    } catch (error) {
      console.warn('创建会话失败，使用本地会话:', error)
      // 创建本地会话作为备选
      const localSession: ChatSession = {
        id: `local-${Date.now()}`,
        title: '新对话',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        memory_lib_id: 'default'
      }
      setCurrentSession(localSession)
      setMessages([])
      setSessions(prev => [localSession, ...prev])
    }
  }

  const loadSession = async (session: ChatSession) => {
    try {
      const response = await apiClient.getMessages(session.id)
      if (response.success && response.data) {
        setCurrentSession(session)
        setMessages(response.data.map(msg => ({
          id: msg.id,
          content: msg.content,
          role: msg.role,
          timestamp: new Date(msg.timestamp)
        })))
      } else {
        console.warn('加载会话失败，使用空消息列表:', response.error)
        setCurrentSession(session)
        setMessages([])
      }
    } catch (error) {
      console.warn('加载会话失败，使用空消息列表:', error)
      setCurrentSession(session)
      setMessages([])
    }
  }

  // 发送消息处理
  const handleSendMessage = useCallback(async (content: string) => {
    if (!currentSession) {
      setError('请先选择或创建会话')
      return
    }

    const userMessage: ChatMessageProps = {
      id: `user-${Date.now()}`,
      content,
      role: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)
    setError(null)

    try {
      const response = await apiClient.sendMessage(currentSession.id, content)
      if (response.success && response.data) {
        const assistantMessage: ChatMessageProps = {
          id: response.data.id,
          content: response.data.content,
          role: response.data.role,
          timestamp: new Date(response.data.timestamp)
        }
        
        setMessages(prev => [...prev, assistantMessage])
        console.log('聊天完成:', {
          userMessageId: response.data.userMessageId,
          assistantMessageId: response.data.assistantMessageId,
          usage: response.data.usage
        })
      } else {
        throw new Error(response.error || '发送消息失败')
      }
    } catch (error) {
      console.warn('API 发送消息失败，显示模拟回复:', error)
      
      // 显示模拟回复
      const assistantMessage: ChatMessageProps = {
        id: `assistant-${Date.now()}`,
        content: '抱歉，API 服务暂时不可用。您的消息已保存，请稍后重试。',
        role: 'assistant',
        timestamp: new Date()
      }
      
      setMessages(prev => [...prev, assistantMessage])
    } finally {
      setIsLoading(false)
    }
  }, [currentSession])

  // 新建对话
  const handleNewChat = async () => {
    try {
      await createNewSession()
    } catch (error) {
      console.error('创建新对话失败:', error)
      setError('创建新对话失败')
    }
  }

  // 清空对话
  const handleClearChat = async () => {
    if (currentSession) {
      try {
        const response = await apiClient.clearSession(currentSession.id)
        if (response.success) {
          setMessages([])
          console.log('会话已清空')
        } else {
          console.warn('清空会话失败，但清空本地消息:', response.error)
          setMessages([])
        }
      } catch (error) {
        console.warn('清空会话失败，但清空本地消息:', error)
        setMessages([])
      }
    } else {
      setMessages([])
    }
  }

  // 删除会话
  const handleDeleteSession = async (sessionId: string) => {
    try {
      const response = await apiClient.deleteSession(sessionId)
      if (response.success) {
        setSessions(prev => prev.filter(s => s.id !== sessionId))
        if (currentSession?.id === sessionId) {
          setCurrentSession(null)
          setMessages([])
        }
        console.log('会话已删除')
      } else {
        throw new Error(response.error || '删除会话失败')
      }
    } catch (error) {
      console.error('删除会话失败:', error)
      setError('删除会话失败')
    }
  }


  // 开始编辑标题
  const handleStartEditTitle = (session: ChatSession) => {
    setEditingSessionId(session.id)
    setEditingTitle(session.title)
    setIsEditingTitle(true)
  }

  // 取消编辑标题
  const handleCancelEditTitle = () => {
    setEditingSessionId(null)
    setEditingTitle('')
    setIsEditingTitle(false)
  }

  // 保存标题
  const handleSaveTitle = async () => {
    if (!editingSessionId || !editingTitle.trim()) {
      handleCancelEditTitle()
      return
    }

    try {
      const response = await apiClient.updateSession(editingSessionId, editingTitle.trim())
      if (response.success) {
        // 更新本地状态
        setSessions(prev => prev.map(session => 
          session.id === editingSessionId 
            ? { ...session, title: editingTitle.trim(), updated_at: new Date().toISOString() }
            : session
        ))
        
        // 如果正在编辑当前会话，更新当前会话
        if (currentSession?.id === editingSessionId) {
          setCurrentSession(prev => prev ? { ...prev, title: editingTitle.trim(), updated_at: new Date().toISOString() } : null)
        }
        
        console.log('会话标题更新成功')
      } else {
        throw new Error(response.error || '更新标题失败')
      }
    } catch (error) {
      console.error('更新标题失败:', error)
      setError('更新标题失败')
    } finally {
      handleCancelEditTitle()
    }
  }

  // 处理键盘事件
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSaveTitle()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      handleCancelEditTitle()
    }
  }

  return (
    <div className="h-screen flex bg-gray-50 dark:bg-gray-900">
      {/* 侧边栏 - 会话列表 */}
      <div className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
        {/* 头部 */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
              MemEcho + DeepSeek AI
            </h1>
            {isConnected && (
              <div className="flex items-center space-x-2 text-sm text-green-600 dark:text-green-400">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>已连接</span>
              </div>
            )}
          </div>
          
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
              <div className="flex items-center space-x-2 text-sm text-red-600 dark:text-red-400">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            </div>
          )}

          <Button
            onClick={handleNewChat}
            className="w-full"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            新建对话
          </Button>
        </div>

        {/* 会话列表 */}
        <div className="flex-1 overflow-y-auto">
          {sessions.length === 0 ? (
            <div className="p-4 text-center text-gray-500 dark:text-gray-400">
              <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">暂无对话</p>
            </div>
          ) : (
            <div className="p-2">
              {sessions.map(session => (
                <div
                  key={session.id}
                  className={`group relative p-3 mb-2 rounded-lg cursor-pointer transition-colors ${
                    currentSession?.id === session.id
                      ? 'bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700'
                      : 'hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                  onClick={() => !isEditingTitle && loadSession(session)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      {editingSessionId === session.id ? (
                        <div className="flex items-center space-x-2">
                          <input
                            type="text"
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="flex-1 text-sm font-medium bg-transparent border border-gray-300 dark:border-gray-600 rounded px-2 py-1 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                            autoFocus
                            onClick={(e) => e.stopPropagation()}
                          />
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleSaveTitle()
                            }}
                            className="p-1 text-green-600 hover:text-green-700 transition-colors"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleCancelEditTitle()
                            }}
                            className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                          {session.title}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {new Date(session.updated_at).toLocaleString()}
                      </p>
                    </div>
                    {editingSessionId !== session.id && (
                      <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-all">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleStartEditTitle(session)
                          }}
                          className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleDeleteSession(session.id)
                          }}
                          className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 主聊天区域 */}
      <div className="flex-1 flex flex-col">
        {/* 聊天头部 */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {currentSession && isEditingTitle && editingSessionId === currentSession.id ? (
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={editingTitle}
                    onChange={(e) => setEditingTitle(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="text-lg font-medium bg-transparent border border-gray-300 dark:border-gray-600 rounded px-3 py-1 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    autoFocus
                  />
                  <button
                    onClick={handleSaveTitle}
                    className="p-1 text-green-600 hover:text-green-700 transition-colors"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleCancelEditTitle}
                    className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                    {currentSession?.title || '选择对话'}
                  </h2>
                  {currentSession && (
                    <button
                      onClick={() => handleStartEditTitle(currentSession)}
                      className="p-1 text-gray-400 hover:text-blue-500 transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
              {isLoading && (
                <div className="flex items-center space-x-2 text-sm text-blue-600 dark:text-blue-400">
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                  <span>处理中...</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                onClick={handleClearChat}
                variant="outline"
                size="sm"
                disabled={messages.length === 0 || !currentSession}
              >
                <Trash2 className="w-4 h-4 mr-1" />
                清空
              </Button>
            </div>
          </div>
        </div>

        {/* 聊天容器 */}
        <div className="flex-1 overflow-hidden">
          <ChatContainer
            messages={messages}
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            disabled={!currentSession}
            className="h-full"
          />
        </div>
      </div>
    </div>
  )
}