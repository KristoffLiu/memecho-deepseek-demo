// MemEcho API 诊断脚本
import dotenv from 'dotenv'
import fetch from 'node-fetch'

// 加载环境变量
dotenv.config()

const MEMECHO_API_KEY = process.env.MEMECHO_API_KEY
const MEMECHO_BASE_URL = 'https://api.memecho.cloud/api/v1'

async function diagnoseMemEcho() {
  console.log('🔍 MemEcho API 诊断工具')
  console.log('=' .repeat(50))
  
  // 1. 检查环境变量
  console.log('\n1. 环境变量检查:')
  if (!MEMECHO_API_KEY) {
    console.log('❌ MEMECHO_API_KEY 未设置')
    console.log('   请在 apps/api/.env 文件中设置 MEMECHO_API_KEY')
    console.log('   或设置环境变量: export MEMECHO_API_KEY=your_key_here')
    return
  } else {
    console.log('✅ MEMECHO_API_KEY 已设置:', `${MEMECHO_API_KEY.substring(0, 10)}...`)
  }
  
  // 2. 测试基础连接
  console.log('\n2. 基础连接测试:')
  try {
    const response = await fetch(`${MEMECHO_BASE_URL}/health`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${MEMECHO_API_KEY}`,
        'Content-Type': 'application/json'
      }
    })
    
    console.log('   状态码:', response.status)
    console.log('   状态文本:', response.statusText)
    
    if (response.ok) {
      const data = await response.text()
      console.log('✅ 健康检查成功:', data)
    } else {
      const errorText = await response.text()
      console.log('❌ 健康检查失败:', errorText)
    }
  } catch (error) {
    console.log('❌ 连接失败:', error.message)
  }
  
  // 3. 测试记忆库列表
  console.log('\n3. 记忆库列表测试:')
  try {
    const response = await fetch(`${MEMECHO_BASE_URL}/memory/list`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${MEMECHO_API_KEY}`,
        'Content-Type': 'application/json'
      }
    })
    
    console.log('   状态码:', response.status)
    
    if (response.ok) {
      const data = await response.json()
      console.log('✅ 记忆库列表成功:', JSON.stringify(data, null, 2))
    } else {
      const errorText = await response.text()
      console.log('❌ 记忆库列表失败:', errorText)
    }
  } catch (error) {
    console.log('❌ 记忆库列表请求失败:', error.message)
  }
  
  // 4. 测试记忆查询（使用临时记忆库ID）
  console.log('\n4. 记忆查询测试:')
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
    
    const response = await fetch(`${MEMECHO_BASE_URL}/memory/query`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${MEMECHO_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(queryData)
    })
    
    console.log('   状态码:', response.status)
    console.log('   请求数据:', JSON.stringify(queryData, null, 2))
    
    if (response.ok) {
      const data = await response.json()
      console.log('✅ 记忆查询成功:', JSON.stringify(data, null, 2))
    } else {
      const errorText = await response.text()
      console.log('❌ 记忆查询失败:', errorText)
    }
  } catch (error) {
    console.log('❌ 记忆查询请求失败:', error.message)
  }
  
  console.log('\n' + '=' .repeat(50))
  console.log('诊断完成')
}

diagnoseMemEcho().catch(console.error)
