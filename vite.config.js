import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Builds to dist/, which the GitHub Actions workflow uploads to Pages.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    rollupOptions: {
      output: {
        // Cache the Three.js runtime separately when the camera path changes.
        manualChunks(id) {
          if (id.includes('/node_modules/three/build/')) return 'three'
        },
      },
    },
  },
})
