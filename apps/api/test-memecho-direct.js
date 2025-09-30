// 直接测试 MemEcho API（不通过 SDK）
import dotenv from 'dotenv'
import fetch from 'node-fetch'

// 加载环境变量
dotenv.config()

const MEMECHO_API_KEY = process.env.MEMECHO_API_KEY
const MEMECHO_BASE_URL = 'https://api.memecho.cloud/api/v1'

async function testMemEchoDirect() {
  console.log('🔍 直接测试 MemEcho API')
  console.log('=' .repeat(50))
  
  if (!MEMECHO_API_KEY) {
    console.log('❌ MEMECHO_API_KEY 未设置')
    console.log('请设置环境变量: export MEMECHO_API_KEY=your_key_here')
    return
  }
  
  console.log('API Key:', `${MEMECHO_API_KEY.substring(0, 10)}...`)
  console.log('Base URL:', MEMECHO_BASE_URL)
  
  // 测试健康检查
  console.log('\n1. 健康检查:')
  try {
    const response = await fetch(`${MEMECHO_BASE_URL}/health`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${MEMECHO_API_KEY}`,
        'Content-Type': 'application/json'
      }
    })
    
    console.log('状态码:', response.status)
    console.log('状态文本:', response.statusText)
    console.log('响应头:', Object.fromEntries(response.headers.entries()))
    
    const text = await response.text()
    console.log('响应内容:', text)
    
    if (response.ok) {
      console.log('✅ 健康检查成功')
    } else {
      console.log('❌ 健康检查失败')
    }
  } catch (error) {
    console.log('❌ 健康检查异常:', error.message)
  }
  
  // 测试记忆库列表
  console.log('\n2. 记忆库列表:')
  try {
    const response = await fetch(`${MEMECHO_BASE_URL}/memory/list`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${MEMECHO_API_KEY}`,
        'Content-Type': 'application/json'
      }
    })
    
    console.log('状态码:', response.status)
    console.log('状态文本:', response.statusText)
    
    const text = await response.text()
    console.log('响应内容:', text)
    
    if (response.ok) {
      console.log('✅ 记忆库列表成功')
    } else {
      console.log('❌ 记忆库列表失败')
    }
  } catch (error) {
    console.log('❌ 记忆库列表异常:', error.message)
  }
  
  // 测试记忆查询
  console.log('\n3. 记忆查询:')
  try {
    const queryData = {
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
    }
    
    console.log('请求数据:', JSON.stringify(queryData, null, 2))
    
    const response = await fetch(`${MEMECHO_BASE_URL}/memory/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MEMECHO_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(queryData)
    })
    
    console.log('状态码:', response.status)
    console.log('状态文本:', response.statusText)
    console.log('响应头:', Object.fromEntries(response.headers.entries()))
    
    const text = await response.text()
    console.log('响应内容:', text)
    
    if (response.ok) {
      console.log('✅ 记忆查询成功')
    } else {
      console.log('❌ 记忆查询失败')
    }
  } catch (error) {
    console.log('❌ 记忆查询异常:', error.message)
  }
  
  console.log('\n' + '=' .repeat(50))
  console.log('测试完成')
}

testMemEchoDirect().catch(console.error)
