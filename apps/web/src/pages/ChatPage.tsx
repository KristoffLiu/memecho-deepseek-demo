import React, { useState, useCallback } from 'react'
import { ChatContainer, ChatMessageProps } from '../components/chat'
import { useMemEchoClient, useMemoryQuery } from 'memecho-sdk'
import { Button } from 'lepton-react-ui'
import { Settings, Trash2, Plus } from 'lucide-react'

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessageProps[]>([])
  const [apiKey, setApiKey] = useState('')
  const [isConnected, setIsConnected] = useState(false)
  
  // MemEcho 客户端
  const client = useMemEchoClient(apiKey)
  const { result: memoryResult, loading: memoryLoading, queryMemory } = useMemoryQuery(client)

  // 发送消息处理
  const handleSendMessage = useCallback(async (content: string) => {
    const userMessage: ChatMessageProps = {
      id: `user-${Date.now()}`,
      content,
      role: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])

    try {
      // 这里应该调用 DeepSeek API，暂时模拟响应
      // TODO: 集成 DeepSeek API
      const response = await simulateDeepSeekResponse(content)
      
      const assistantMessage: ChatMessageProps = {
        id: `assistant-${Date.now()}`,
        content: response,
        role: 'assistant',
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])

      // 将对话保存到 MemEcho
      if (isConnected && apiKey) {
        try {
          await queryMemory({
            query: content,
            library_id: 'default' // 使用默认库
          })
        } catch (error) {
          console.error('保存到 MemEcho 失败:', error)
        }
      }
    } catch (error) {
      console.error('发送消息失败:', error)
      
      const errorMessage: ChatMessageProps = {
        id: `error-${Date.now()}`,
        content: '抱歉，发生了错误，请稍后重试。',
        role: 'assistant',
        timestamp: new Date()
      }
      
      setMessages(prev => [...prev, errorMessage])
    }
  }, [isConnected, apiKey, queryMemory])

  // 清空对话
  const handleClearChat = () => {
    setMessages([])
  }

  // 新建对话
  const handleNewChat = () => {
    setMessages([])
  }

  // 连接 MemEcho
  const handleConnectMemEcho = () => {
    if (apiKey.trim()) {
      setIsConnected(true)
    }
  }

  // 模拟 DeepSeek 响应（临时实现）
  const simulateDeepSeekResponse = async (message: string): Promise<string> => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000))
    
    // 简单的模拟响应
    const responses = [
      `我理解您的问题："${message}"。这是一个很好的问题，让我为您详细解答...`,
      `关于"${message}"，我认为可以从以下几个方面来考虑...`,
      `感谢您的提问！针对"${message}"这个问题，我的建议是...`,
      `这是一个很有趣的问题。让我从技术角度为您分析"${message}"...`
    ]
    
    return responses[Math.floor(Math.random() * responses.length)]
  }

  return (
    <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* 顶部工具栏 */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
              DeepSeek AI 聊天
            </h1>
            {isConnected && (
              <div className="flex items-center space-x-2 text-sm text-green-600 dark:text-green-400">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>MemEcho 已连接</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-2">
            {!isConnected && (
              <div className="flex items-center space-x-2">
                <input
                  type="password"
                  placeholder="输入 MemEcho API Key"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <Button
                  onClick={handleConnectMemEcho}
                  disabled={!apiKey.trim()}
                  size="sm"
                >
                  连接
                </Button>
              </div>
            )}
            
            <Button
              onClick={handleNewChat}
              variant="outline"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-1" />
              新建对话
            </Button>
            
            <Button
              onClick={handleClearChat}
              variant="outline"
              size="sm"
              disabled={messages.length === 0}
            >
              <Trash2 className="w-4 h-4 mr-1" />
              清空
            </Button>
            
            <Button
              variant="outline"
              size="sm"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* 聊天容器 */}
      <div className="flex-1 overflow-hidden">
        <ChatContainer
          messages={messages}
          onSendMessage={handleSendMessage}
          isLoading={memoryLoading}
          disabled={!isConnected && !apiKey}
          className="h-full"
        />
      </div>
    </div>
  )
}
