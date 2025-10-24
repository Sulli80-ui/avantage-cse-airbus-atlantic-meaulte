import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        allowedHosts: [
          'airbus-perks-finder.preview.emergentagent.com',
          'localhost',
          '.preview.emergentagent.com'
        ],
        hmr: {
          clientPort: 443,
        },
        watch: {
          ignored: ['**/frontend/**', '**/node_modules/**', '**/.metro-cache/**']
        },
        proxy: {
          '/api': {
            target: process.env.VITE_BACKEND_URL || 'http://localhost:8001',
            changeOrigin: true,
          }
        }
      },
      plugins: [react()],
      define: {
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
