import { useMemo, useState } from 'react'
import { Input, cn } from 'lepton-react-ui'
import { Plus, Settings, AlertCircle, Trash2, Search } from 'lucide-react'
import type { ChatSession } from '../../services/apiClient'

interface SidebarProps {
  title: string
  isConnected: boolean
  error: string | null
  sessions: ChatSession[]
  currentSession: ChatSession | null
  onNewChat: () => void
  onOpenSettings: () => void
  onSelectSession: (session: ChatSession) => void
  onDeleteSession: (id: string) => void
}

export function Sidebar({
  isConnected,
  error,
  sessions,
  currentSession,
  onNewChat,
  onOpenSettings,
  onSelectSession,
  onDeleteSession,
}: SidebarProps) {
  const [query, setQuery] = useState('')

  const filteredSessions = useMemo(() => {
    if (!query.trim()) return sessions
    const q = query.toLowerCase()
    return sessions.filter(s => s.title.toLowerCase().includes(q))
  }, [query, sessions])

  return (
    <div className="w-64 bg-[#F9F9F9] dark:bg-gray-900 flex flex-col h-full">
      <div className="p-2">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2 min-w-0 pl-2">
            <span className="text-sm font-semibold text-gray-900 dark:text-white truncate">MemEcho</span>
          </div>
          <div className="flex items-center space-x-1 ml-2 shrink-0">
            {isConnected && (
              <div className="w-2.5 h-2.5 bg-green-500 rounded-full" title="已连接" />
            )}
            <button
              onClick={onOpenSettings}
              className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              title="设置"
            >
              <Settings className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
            <div className="flex items-center space-x-2 text-sm text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          </div>
        )}

        <div className="mb-3 relative">
          <Input
            value={query}
            onChange={(e: any) => setQuery(e.target.value)}
            placeholder="搜索会话..."
          />
          <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
        </div>

        <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400 mb-0">
          <span>会话数：{filteredSessions.length}</span>
          <button
            onClick={onNewChat}
            className={cn('inline-flex items-center px-2 py-1 rounded border text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors')}
          >
            <Plus className="w-3 h-3 mr-1" /> 新建
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2">
        {filteredSessions.length === 0 ? (
          <div className="p-4 text-center text-gray-500 dark:text-gray-400">
            <p className="text-sm">未找到会话</p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {filteredSessions.map(session => (
              <div
                key={session.id}
                className={cn(
                  'group relative p-3 rounded-md cursor-pointer transition-colors',
                  currentSession?.id === session.id
                    ? 'bg-gray-200 dark:bg-gray-700'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                )}
                onClick={() => onSelectSession(session)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {session.title}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {new Date(session.updated_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-all">
                      <button
                        onClick={(e) => { e.stopPropagation(); onDeleteSession(session.id) }}
                        className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                        title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-auto p-3 text-xs text-gray-500 dark:text-gray-400">
        <div className="flex items-center justify-between">
          <span>MemEcho React Demo</span>
          <span>{new Date().getFullYear()}</span>
        </div>
      </div>
    </div>
  )
}
