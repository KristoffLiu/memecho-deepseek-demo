// 测试 MemEcho API 连接

const MEMECHO_API_KEY = process.env.MEMECHO_API_KEY || 'SExU5Tnic9jegkIs8BWQyNAfEbuNHxAA'
const MEMECHO_BASE_URL = 'https://api.memecho.cloud/api/v1'

async function testMemEchoConnection() {
  try {
    console.log('测试 MemEcho API 连接...')
    console.log('API Key:', MEMECHO_API_KEY.substring(0, 10) + '...')
    
    // 测试健康检查
    const healthResponse = await fetch(`${MEMECHO_BASE_URL}/health`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${MEMECHO_API_KEY}`,
        'Content-Type': 'application/json'
      }
    })
    
    console.log('健康检查状态:', healthResponse.status)
    const healthData = await healthResponse.text()
    console.log('健康检查响应:', healthData)
    
    if (healthResponse.ok) {
      // 测试列出记忆库
      const listResponse = await fetch(`${MEMECHO_BASE_URL}/memory/list`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${MEMECHO_API_KEY}`,
          'Content-Type': 'application/json'
        }
      })
      
      console.log('列出记忆库状态:', listResponse.status)
      const listData = await listResponse.text()
      console.log('记忆库列表响应:', listData)
    }
    
  } catch (error) {
    console.error('MemEcho API 测试失败:', error)
  }
}

testMemEchoConnection()
