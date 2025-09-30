import React, { useState, useRef, useEffect } from 'react'
import { Button } from 'lepton-react-ui'
import { Send, Paperclip } from 'lucide-react'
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
    <div className="border-t bg-white dark:bg-gray-900 p-4">
      <form onSubmit={handleSubmit} className="flex items-end space-x-3">
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className={cn(
              "w-full resize-none rounded-lg border border-gray-300 dark:border-gray-600",
              "px-4 py-3 pr-12 text-sm placeholder-gray-500 dark:placeholder-gray-400",
              "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
              "bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100",
              "min-h-[44px] max-h-[120px]",
              disabled && "opacity-50 cursor-not-allowed"
            )}
            rows={1}
            style={{ height: '44px' }}
          />
          <div className="absolute right-3 top-3 flex items-center space-x-1">
            <button
              type="button"
              onClick={handleFileUpload}
              className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              disabled={disabled}
            >
              <Paperclip className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <Button
          type="submit"
          disabled={!message.trim() || disabled}
          className="h-11 px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
        </Button>
      </form>
      
      {maxLength && (
        <div className="text-xs text-gray-500 mt-2 text-right">
          {message.length}/{maxLength}
        </div>
      )}
    </div>
  )
}
