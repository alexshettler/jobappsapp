import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // Use relative paths for Electron file:// protocol
  server: {
    port: 3000,
    open: false // Don't auto-open browser when Electron is running
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // Optimize for production
    minify: 'terser',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'firebase-vendor': ['firebase/app', 'firebase/firestore']
        }
      }
    }
  }
})







