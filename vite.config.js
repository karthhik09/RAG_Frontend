import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const proxyConfig = {
  target: 'http://localhost:8080',
  changeOrigin: true,
  configure: (proxy) => {
    proxy.on('proxyReq', (proxyReq) => {
      proxyReq.setHeader('origin', 'http://localhost:5173');
    });
  },
  bypass: (req) => {
    if (req.headers.accept && req.headers.accept.includes('text/html')) {
      return '/index.html';
    }
  },
};

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/auth': proxyConfig,
      '/chat': proxyConfig,
      '/documents': proxyConfig,
      '/users': proxyConfig,
    },
  },
})
