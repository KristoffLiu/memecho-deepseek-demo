
export interface ChatMessageProps {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
  isLoading?: boolean
}

export function ChatMessage({ 
  content, 
  role, 
  timestamp, 
  isLoading = false 
}: ChatMessageProps) {
  const isUser = role === 'user'
  
  if (isUser) {
    // 用户消息：保持气泡样式
    return (
      <div className="flex w-full justify-end">
        <div className="max-w-[80%] rounded-lg px-4 py-3 bg-blue-500 text-white shadow-sm">
          <div className="flex items-start space-x-2">
            <div className="flex-1 min-w-0">
              {/* <div className="text-sm font-medium mb-1">您</div> */}
              <div className="text-sm leading-relaxed whitespace-pre-wrap">{content}</div>
              <div className="text-xs mt-2 opacity-70 text-blue-100">
                {timestamp.toLocaleTimeString('zh-CN', { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              </div>
            </div>
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
              您
            </div>
          </div>
        </div>
      </div>
    )
  }

  // AI消息：ChatGPT风格，扁平非气泡，有标题但无头像
  return (
    <div className="flex w-full">
      <div className="flex-1 min-w-0">
        <div className="text-base font-semibold mb-2 text-gray-900 dark:text-white">
          AI
        </div>
        <div className="text-sm leading-relaxed text-gray-900 dark:text-gray-100">
          {isLoading ? (
            <div className="flex items-center space-x-1 text-gray-500 dark:text-gray-400">
              <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
              <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            </div>
          ) : (
            <div className="whitespace-pre-wrap">{content}</div>
          )}
        </div>
      </div>
    </div>
  )
}
