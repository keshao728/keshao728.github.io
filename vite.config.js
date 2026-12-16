import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Builds to dist/, which the GitHub Actions workflow uploads to Pages.
export default defineConfig({
  plugins: [react()],
  base: './',
})
