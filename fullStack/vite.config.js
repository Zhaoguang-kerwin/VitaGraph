import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  base: '/dist/',
  plugins: [vue()],
  server: {
    proxy: {
      // 你的接口前缀，比如 /api
      '/adminapi': {
        target: 'http://192.168.3.33:3000/', // 你的后端真实地址
        changeOrigin: true,              // 开启跨域
      }
    }
  }
})
