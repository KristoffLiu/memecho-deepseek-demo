// 测试 MemEcho API 连接和配置
import dotenv from 'dotenv'
import { MemEchoClient } from 'memecho-sdk'

// 加载环境变量
dotenv.config()

const MEMECHO_API_KEY = process.env.MEMECHO_API_KEY
const MEMECHO_BASE_URL = 'https://api.memecho.cloud/api/v1'

async function testMemEchoConnection() {
  try {
    console.log('🔍 测试 MemEcho API 连接...')
    console.log('API Key:', MEMECHO_API_KEY ? `${MEMECHO_API_KEY.substring(0, 10)}...` : '未设置')
    console.log('Base URL:', MEMECHO_BASE_URL)
    
    if (!MEMECHO_API_KEY) {
      console.error('❌ MEMECHO_API_KEY 环境变量未设置')
      return
    }

    // 创建客户端
    const client = new MemEchoClient({
      apiKey: MEMECHO_API_KEY,
      baseUrl: MEMECHO_BASE_URL
    })

    console.log('\n1. 测试健康检查...')
    try {
      const healthResponse = await client.healthCheck()
      console.log('✅ 健康检查成功:', healthResponse)
    } catch (error) {
      console.error('❌ 健康检查失败:', error.message)
      console.error('错误详情:', error)
    }

    console.log('\n2. 测试列出记忆库...')
    try {
      const libraries = await client.listMemoryLibraries()
      console.log('✅ 记忆库列表成功:', libraries)
    } catch (error) {
      console.error('❌ 记忆库列表失败:', error.message)
      console.error('错误详情:', error)
    }

    console.log('\n3. 测试创建记忆库...')
    try {
      const newLibrary = await client.createMemoryLibrary({
        name: '测试记忆库',
        description: '用于测试的记忆库',
        alias: 'test-library'
      })
      console.log('✅ 创建记忆库成功:', newLibrary)
    } catch (error) {
      console.error('❌ 创建记忆库失败:', error.message)
      console.error('错误详情:', error)
    }

    console.log('\n4. 测试记忆查询...')
    try {
      const queryResult = await client.queryMemory({
        queryData: {
          query: {
            role: 'user',
            content: [{ type: 'text', text: '你好，这是一个测试消息' }]
          },
          memoryLibId: 'temp-memory-lib-id',
          readonly: false,
          includeUserQuery: true,
          requireRawRecallMessageIdList: false
        }
      })
      console.log('✅ 记忆查询成功:', queryResult)
    } catch (error) {
      console.error('❌ 记忆查询失败:', error.message)
      console.error('错误详情:', error)
    }

  } catch (error) {
    console.error('❌ 测试过程中发生错误:', error)
  }
}

testMemEchoConnection()
