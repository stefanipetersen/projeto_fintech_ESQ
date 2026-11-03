import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// O Vitest roda em cima do Vite
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
