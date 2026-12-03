import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Vitest reuses this config. Physics and number helpers are pure functions,
// so tests run in a plain node environment (no DOM, no browser globals).
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    // Fail loudly instead of silently passing with zero tests.
    passWithNoTests: false,
  },
})
