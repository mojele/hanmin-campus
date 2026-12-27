import { defineConfig } from 'vite'
export default defineConfig({
  server: {
    host: '127.0.0.1',
    fs: { deny: ['**/.env*', '**/.git/**', '**/도면/**', '**/*.dwg', '**/*.bak', '**/*.pdf', '**/tmp/**'] },
  },
  build: { chunkSizeWarningLimit: 850 },
})
