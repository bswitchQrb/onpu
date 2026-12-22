import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { webAnalytics } from './plugins/webAnalytics.ts'

// https://vite.dev/config/
export default defineConfig({
  base: '/onpu/',
  build: {
    outDir: 'dist/onpu',
  },
  plugins: [
    react(),
    // トークンはページに公開される値（秘密情報ではない）
    webAnalytics('751bf9fafede4cc2b00c6a434e7dd275'),
  ],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
})
