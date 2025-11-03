import { useRef, useEffect } from 'react'
import { ChatMessage, ChatMessageProps } from './ChatMessage'
import { ChatInput } from './ChatInput'
import { cn } from 'lepton-react-ui'

export interface ChatContainerProps {
  messages: ChatMessageProps[]
  onSendMessage: (message: string) => void
  isLoading?: boolean
  disabled?: boolean
  className?: string
}

export function ChatContainer({
  messages,
  onSendMessage,
  isLoading = false,
  disabled = false,
  className
}: ChatContainerProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  return (
    <div className={cn(
      "flex flex-col h-full bg-white dark:bg-gray-900",
      className
    )}>
      {/* 聊天消息区域（包含输入框 sticky 底部） */}
      <div className="flex-1 overflow-y-auto pt-4 px-4 pb-0">
        <div className="max-w-4xl mx-auto w-full">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full min-h-[400px]">
              <div className="text-center text-gray-500 dark:text-gray-400">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center">
                  <span className="text-2xl">🤖</span>
                </div>
                <h3 className="text-lg font-medium mb-2">欢迎使用 MemEcho React Demo</h3>
                <p className="text-sm">开始对话，我会记住我们的交流并为您提供更智能的解答</p>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  {...message}
                />
              ))}
            </div>
          )}
          
          {/* 加载状态 */}
          {isLoading && (
            <ChatMessage
              id="loading"
              content=""
              role="assistant"
              timestamp={new Date()}
              isLoading={true}
            />
          )}
          
          <div ref={messagesEndRef} />

          {/* 输入区域 - sticky 底部 */}
          <div className="sticky bottom-0">
            <ChatInput
              onSendMessage={onSendMessage}
              disabled={disabled || isLoading}
              placeholder={isLoading ? "AI 正在思考中..." : "输入您的问题..."}
            />
          </div>

        </div>
      </div>
    </div>
  )
}
