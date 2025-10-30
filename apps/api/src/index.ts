import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import rateLimit from 'express-rate-limit'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { PostgresDatabaseManager } from './database/postgres.js'
import { ChatService } from './services/chatService.js'
import { createChatRoutes } from './routes/chat.js'
import { createServiceLogger } from './services/logger.js'

// 加载环境变量
dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const app = express()
const PORT = process.env.PORT || 3001
const logger = createServiceLogger('API Server')

// 中间件
app.use(helmet())
app.use(compression())
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// 速率限制
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15分钟
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'), // 限制每个IP 100次请求
  message: {
    success: false,
    error: '请求过于频繁，请稍后重试'
  }
})
app.use('/api/', limiter)

// 验证必需的环境变量
const requiredEnvVars = ['MEMECHO_API_KEY', 'DEEPSEEK_API_KEY']
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar])

if (missingEnvVars.length > 0) {
  logger.error('缺少必需的环境变量', { missingVars: missingEnvVars })
  process.exit(1)
}

// 初始化数据库和服务
let db: PostgresDatabaseManager
let chatService: ChatService

async function initializeServices() {
  try {
    logger.business('正在初始化数据库...')
    const databaseUrl = process.env.DATABASE_URL || 'postgresql://memecho:memecho_password@localhost:5432/memecho_chat'
    logger.info('数据库连接字符串', { url: databaseUrl.replace(/password=[^&]+/, 'password=***') })
    db = new PostgresDatabaseManager(databaseUrl)
    await db.initialize()
    logger.businessSuccess('数据库初始化完成')

    logger.business('正在初始化聊天服务...')
    chatService = new ChatService(
      process.env.MEMECHO_API_KEY!,
      process.env.DEEPSEEK_API_KEY!,
      db
    )
    logger.businessSuccess('聊天服务初始化完成')

    // 设置路由
    app.use('/api/chat', createChatRoutes(chatService, db))
    // 健康检查路由已禁用

    // 调试配置接口（仅开发环境）
    app.get('/api/debug/config', (req, res) => {
      // 脱敏显示 API keys
      const maskKey = (key: string | undefined) => {
        if (!key) return '未设置'
        if (key.length <= 8) return '***'
        return `${key.substring(0, 4)}...${key.substring(key.length - 4)}`
      }

      res.json({
        success: true,
        data: {
          memechoApiKey: maskKey(process.env.MEMECHO_API_KEY),
          deepseekApiKey: maskKey(process.env.DEEPSEEK_API_KEY),
          hasMemechoKey: !!process.env.MEMECHO_API_KEY,
          hasDeepseekKey: !!process.env.DEEPSEEK_API_KEY,
          apiBaseUrl: process.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
          databaseUrl: process.env.DATABASE_URL ? process.env.DATABASE_URL.replace(/password=[^&]+/, 'password=***') : '未设置',
          nodeEnv: process.env.NODE_ENV || 'development',
          port: PORT,
          timestamp: new Date().toISOString()
        }
      })
    })

    // 根路径
    app.get('/', (req, res) => {
      logger.business('健康检查请求', { ip: req.ip, userAgent: req.get('User-Agent') })
      res.json({
        success: true,
        message: 'MemEcho + DeepSeek AI API 服务器运行中',
        version: '1.0.0',
        timestamp: new Date().toISOString()
      })
    })

    // 404 处理
    app.use('*', (req, res) => {
      logger.business('404 请求', { path: req.path, method: req.method, ip: req.ip })
      res.status(404).json({
        success: false,
        error: '接口不存在'
      })
    })

    // 错误处理中间件
    app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
      logger.error('服务器错误', { 
        error: error.message, 
        stack: error.stack, 
        path: req.path, 
        method: req.method,
        ip: req.ip 
      })
      res.status(500).json({
        success: false,
        error: '服务器内部错误'
      })
    })

    // 启动服务器
    app.listen(PORT, () => {
      logger.businessSuccess('服务器启动成功', { 
        port: PORT,
        apiUrl: `http://localhost:${PORT}`,
        chatApiUrl: `http://localhost:${PORT}/api/chat`
      })
      console.log(`🚀 服务器运行在端口 ${PORT}`)
      console.log(`📊 API 服务器: http://localhost:${PORT}`)
      console.log(`💬 聊天API: http://localhost:${PORT}/api/chat`)
    })

  } catch (error) {
    logger.businessError('服务初始化失败', error instanceof Error ? error.message : 'Unknown error', { stack: error instanceof Error ? error.stack : undefined })
    process.exit(1)
  }
}

// 优雅关闭
process.on('SIGINT', async () => {
  logger.business('收到 SIGINT 信号，正在关闭服务器...')
  if (db) {
    await db.close()
  }
  logger.businessSuccess('服务器已关闭')
  process.exit(0)
})

process.on('SIGTERM', async () => {
  logger.business('收到 SIGTERM 信号，正在关闭服务器...')
  if (db) {
    await db.close()
  }
  logger.businessSuccess('服务器已关闭')
  process.exit(0)
})

// 启动服务
initializeServices()
