import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      devOptions: {
        enabled: true // Membuat PWA bisa ditest di mode 'npm run dev'
      },
      manifest: {
        name: 'MyFinance App',
        short_name: 'MyFinance',
        description: 'Aplikasi pencatatan keuangan pribadi sederhana.',
        theme_color: '#2563eb',
        background_color: '#f8fafc',
        display: 'standalone',
        icons: [
          {
            src: 'https://cdn-icons-png.flaticon.com/512/3159/3159093.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'https://cdn-icons-png.flaticon.com/512/3159/3159093.png',
            sizes: '512x512',
            type: 'image/png',
          }
        ]
      }
    })
  ],
})
