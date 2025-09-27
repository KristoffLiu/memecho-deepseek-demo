import { Button } from '@lepton-react-ui/react'
import './App.css'

function App() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">
            欢迎使用 MemEcho DeepSeek Demo
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            这是一个基于 React TypeScript 的 Monorepo 项目，使用 lepton-ui 共享组件库
          </p>
          
          <div className="space-y-4">
            <Button variant="primary" size="lg">
              主要按钮
            </Button>
            <Button variant="secondary" size="lg">
              次要按钮
            </Button>
          </div>
          
          <div className="mt-12 p-6 bg-gray-50 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4">项目特性</h2>
            <ul className="text-left space-y-2">
              <li>✅ Monorepo 架构，使用 Turbo 管理</li>
              <li>✅ Git Submodules 管理共享 UI 库</li>
              <li>✅ TypeScript 支持</li>
              <li>✅ Vite 构建工具</li>
              <li>✅ pnpm 包管理器</li>
              <li>✅ Tailwind CSS 样式系统</li>
              <li>✅ 共享的 lepton-ui 组件库</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
