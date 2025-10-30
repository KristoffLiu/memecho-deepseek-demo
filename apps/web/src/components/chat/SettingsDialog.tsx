import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from 'lepton-react-ui'
import { apiClient } from '../../services/apiClient'
import { Copy, Check, AlertCircle } from 'lucide-react'

interface DebugConfig {
  memechoApiKey: string
  deepseekApiKey: string
  hasMemechoKey: boolean
  hasDeepseekKey: boolean
  apiBaseUrl: string
  databaseUrl: string
  nodeEnv: string
  port: number
  timestamp: string
}

interface SettingsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SettingsDialog({ open, onOpenChange }: SettingsDialogProps) {
  const [config, setConfig] = useState<DebugConfig | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copiedField, setCopiedField] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      loadConfig()
    }
  }, [open])

  const loadConfig = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiClient.getDebugConfig()
      if (response.success && response.data) {
        setConfig(response.data)
      } else {
        setError(response.error || '加载配置失败')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载配置失败')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
    } catch (err) {
      console.error('复制失败:', err)
    }
  }

  const ConfigItem = ({ label, value, copyable = true }: { label: string; value: string; copyable?: boolean }) => (
    <div className="space-y-1">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
      <div className="flex items-center space-x-2">
        <code className="flex-1 px-3 py-2 bg-gray-100 dark:bg-gray-800 rounded text-sm font-mono text-gray-900 dark:text-gray-100 break-all">
          {value}
        </code>
        {copyable && (
          <button
            onClick={() => handleCopy(value, label)}
            className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
            title="复制"
          >
            {copiedField === label ? (
              <Check className="w-4 h-4 text-green-600 dark:text-green-400" />
            ) : (
              <Copy className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            )}
          </button>
        )}
      </div>
    </div>
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>设置与调试信息</DialogTitle>
          <DialogDescription>
            查看当前配置和调试信息（API 密钥已脱敏显示）
          </DialogDescription>
        </DialogHeader>

        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
            <div className="flex items-center space-x-2 text-sm text-red-600 dark:text-red-400">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          </div>
        )}

        {config && (
          <div className="space-y-4">
            {/* API 密钥配置 */}
            <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">API 密钥配置</h3>
              
              <ConfigItem
                label="MemEcho API Key"
                value={config.memechoApiKey}
              />
              <div className="flex items-center space-x-2 text-xs">
                {config.hasMemechoKey ? (
                  <span className="text-green-600 dark:text-green-400">✓ 已配置</span>
                ) : (
                  <span className="text-red-600 dark:text-red-400">✗ 未配置</span>
                )}
              </div>

              <ConfigItem
                label="DeepSeek API Key"
                value={config.deepseekApiKey}
              />
              <div className="flex items-center space-x-2 text-xs">
                {config.hasDeepseekKey ? (
                  <span className="text-green-600 dark:text-green-400">✓ 已配置</span>
                ) : (
                  <span className="text-red-600 dark:text-red-400">✗ 未配置</span>
                )}
              </div>
            </div>

            {/* 服务器配置 */}
            <div className="space-y-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white">服务器配置</h3>
              
              <ConfigItem
                label="API Base URL"
                value={config.apiBaseUrl}
              />
              
              <ConfigItem
                label="数据库 URL"
                value={config.databaseUrl}
              />
              
              <ConfigItem
                label="端口"
                value={String(config.port)}
              />
              
              <ConfigItem
                label="环境"
                value={config.nodeEnv}
                copyable={false}
              />
            </div>

            {/* 时间信息 */}
            <div className="text-xs text-gray-500 dark:text-gray-400">
              更新时间: {new Date(config.timestamp).toLocaleString()}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

