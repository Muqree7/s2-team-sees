import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
    // This suite uses node:test and is run with `node --test`.
    exclude: [
      '**/node_modules/**',
      '**/dist/**',
      'src/features/opening-hours/hours.test.js',
    ],
    setupFiles: ['./src/test/setup.js'],
  },
})
