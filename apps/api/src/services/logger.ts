export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

export interface LogMeta {
  [key: string]: any
}

export class Logger {
  private serviceName: string
  private minLevel: LogLevel

  constructor(serviceName: string, minLevel: LogLevel = LogLevel.INFO) {
    this.serviceName = serviceName
    this.minLevel = minLevel
  }

  private shouldLog(level: LogLevel): boolean {
    return level >= this.minLevel
  }

  private formatMessage(level: string, message: string, meta?: LogMeta): string {
    const timestamp = new Date().toISOString()
    const prefix = `[${this.serviceName}]`
    const levelTag = `[${level}]`
    
    if (meta !== undefined) {
      const preview = this.preview(meta)
      return `${timestamp} ${prefix} ${levelTag} ${message} ${preview}`
    }
    return `${timestamp} ${prefix} ${levelTag} ${message}`
  }

  private preview(data: LogMeta): string {
    try {
      const json = JSON.stringify(data)
      if (!json) return ''
      return json.length > 300 ? json.slice(0, 300) + '…' : json
    } catch {
      return String(data)
    }
  }

  debug(message: string, meta?: LogMeta): void {
    if (this.shouldLog(LogLevel.DEBUG)) {
      console.log(this.formatMessage('DEBUG', message, meta))
    }
  }

  info(message: string, meta?: LogMeta): void {
    if (this.shouldLog(LogLevel.INFO)) {
      console.log(this.formatMessage('INFO', message, meta))
    }
  }

  warn(message: string, meta?: LogMeta): void {
    if (this.shouldLog(LogLevel.WARN)) {
      console.warn(this.formatMessage('WARN', message, meta))
    }
  }

  error(message: string, meta?: LogMeta): void {
    if (this.shouldLog(LogLevel.ERROR)) {
      console.error(this.formatMessage('ERROR', message, meta))
    }
  }

  // 便捷方法：API 请求日志
  apiRequest(method: string, path: string, data?: any): void {
    this.info(`${method} ${path} -> 请求开始`, data)
  }

  apiSuccess(method: string, path: string, duration: number): void {
    this.info(`${method} ${path} ✓ 完成 (${duration}ms)`)
  }

  apiError(method: string, path: string, error: string): void {
    this.error(`${method} ${path} ✗ 失败: ${error}`)
  }

  // 便捷方法：数据库操作日志
  dbOperation(operation: string, table?: string, meta?: LogMeta): void {
    const message = table ? `${operation} ${table}` : operation
    this.info(message, meta)
  }

  dbSuccess(operation: string, duration: number, meta?: LogMeta): void {
    this.info(`${operation} ✓ 完成 (${duration}ms)`, meta)
  }

  dbError(operation: string, error: string, meta?: LogMeta): void {
    this.error(`${operation} ✗ 失败: ${error}`, meta)
  }

  // 便捷方法：业务逻辑日志
  business(operation: string, meta?: LogMeta): void {
    this.info(operation, meta)
  }

  businessSuccess(operation: string, meta?: LogMeta): void {
    this.info(`${operation} ✓ 成功`, meta)
  }

  businessError(operation: string, error: string, meta?: LogMeta): void {
    this.error(`${operation} ✗ 失败: ${error}`, meta)
  }
}

// 创建各服务的 Logger 实例
export const createServiceLogger = (serviceName: string, minLevel: LogLevel = LogLevel.INFO) => {
  return new Logger(serviceName, minLevel)
}
