import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const QUIET = new Set(['ECONNABORTED', 'ECONNRESET', 'EPIPE'])

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    host: '0.0.0.0',
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:5000',
        changeOrigin: true,
        ws: true,
        configure: (proxy) => {
          // Vite attaches its own listener that logs "ws proxy socket error".
          // Remove it, then attach one that ignores normal disconnects.
          proxy.removeAllListeners('proxyReqWs')
          proxy.on('proxyReqWs', (proxyReq, req, socket) => {
            socket.on('error', (err) => {
              if (!QUIET.has(err.code)) console.error('WS socket error:', err)
            })
          })
          // Vite's own 'error' listener stays, because it answers requests
          // when the backend is down. This one just adds the quiet filter.
          proxy.on('error', (err) => {
            if (!QUIET.has(err.code)) console.error('Socket proxy error:', err)
          })
        },
      },
    },
  },
})