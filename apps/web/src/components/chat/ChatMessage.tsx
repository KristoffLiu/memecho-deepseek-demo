import { cn } from 'lepton-react-ui'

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
  
  return (
    <div className={cn(
      "flex w-full mb-4",
      isUser ? "justify-end" : "justify-start"
    )}>
      <div className={cn(
        "max-w-[80%] rounded-lg px-4 py-3 shadow-sm",
        isUser 
          ? "bg-blue-500 text-white" 
          : "bg-gray-100 text-gray-900 dark:bg-gray-800 dark:text-gray-100"
      )}>
        <div className="flex items-start space-x-2">
          {!isUser && (
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
              AI
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium mb-1">
              {isUser ? '您' : 'DeepSeek AI'}
            </div>
            <div className="text-sm leading-relaxed">
              {isLoading ? (
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-current rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              ) : (
                <div className="whitespace-pre-wrap">{content}</div>
              )}
            </div>
            <div className={cn(
              "text-xs mt-2 opacity-70",
              isUser ? "text-blue-100" : "text-gray-500"
            )}>
              {timestamp.toLocaleTimeString('zh-CN', { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </div>
          </div>
          {isUser && (
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-medium flex-shrink-0">
              您
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
