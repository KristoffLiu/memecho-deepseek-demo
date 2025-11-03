import React, { useState, useRef } from 'react'
import { ArrowUp, Paperclip } from 'lucide-react'
import { cn } from 'lepton-react-ui'

export interface ChatInputProps {
  onSendMessage: (message: string) => void
  disabled?: boolean
  placeholder?: string
  maxLength?: number
}

export function ChatInput({ 
  onSendMessage, 
  disabled = false, 
  placeholder = "输入您的问题...",
  maxLength = 2000
}: ChatInputProps) {
  const [message, setMessage] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (message.trim() && !disabled) {
      onSendMessage(message.trim())
      setMessage('')
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto'
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value
    if (value.length <= maxLength) {
      setMessage(value)
      
      // 自动调整高度
      const textarea = e.target
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`
    }
  }

  const handleFileUpload = () => {
    // TODO: 实现文件上传功能
    console.log('文件上传功能待实现')
  }

  return (
    <div className="relative bg-transparent pt-0 pb-3">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-white dark:bg-gray-900" />
      <form onSubmit={handleSubmit} className="relative z-10 max-w-4xl mx-auto">
        <div className="relative rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm flex items-center min-h-[48px]">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className={cn(
              "flex-1 resize-none bg-transparent border-0 outline-none rounded-full",
              "px-4 pr-2 text-sm leading-[20px] placeholder-gray-500 dark:placeholder-gray-400",
              "text-gray-900 dark:text-gray-100",
              "min-h-[48px] max-h-[180px] overflow-hidden",
              disabled && "opacity-50 cursor-not-allowed"
            )}
            rows={1}
            style={{ 
              height: '48px', 
              scrollbarWidth: 'none', 
              msOverflowStyle: 'none' as any,
              paddingTop: '14px',
              paddingBottom: '14px'
            }}
          />
          <div className="flex items-center gap-1 pr-2 shrink-0">
            <button
              type="button"
              onClick={handleFileUpload}
              className="h-8 w-8 grid place-items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
              disabled={disabled}
            >
              <Paperclip className="w-4 h-4" />
            </button>
            <button
              type="submit"
              disabled={!message.trim() || disabled}
              aria-label="发送"
              className={cn(
                "h-8 w-8 grid place-items-center rounded-full",
                "bg-gray-200 hover:bg-gray-300 text-gray-700 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-100",
                "shadow-sm transition-all duration-200",
                message.trim() ? "opacity-100 scale-100" : "opacity-0 scale-95",
                "disabled:opacity-30 disabled:cursor-not-allowed"
              )}
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

