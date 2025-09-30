import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  
  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    optimizeDeps: {
      include: ['lucide-react', 'react', 'react-dom']
    },
    server: {
      port: parseInt(env.PORT || '3000'),
      open: true,
    },
    define: {
      'import.meta.env.VITE_API_BASE_URL': JSON.stringify(env.API_BASE_URL || 'http://localhost:3001/api'),
    },
    build: {
      outDir: 'dist',
      sourcemap: true,
    },
  }
})
