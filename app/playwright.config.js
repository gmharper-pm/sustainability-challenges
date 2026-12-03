import { defineConfig, devices } from '@playwright/test'

// End-to-end tests: build the app and run it in a headless phone-sized browser.
// Uses a production build (vite preview), so it works while the dev server is also running.
export default defineConfig({
  testDir: './e2e',
  use: { baseURL: 'http://localhost:5174', ...devices['Pixel 7'], timezoneId: 'Europe/Madrid' },
  webServer: {
    command: 'npm run build && npx vite preview --port 5174 --strictPort',
    url: 'http://localhost:5174',
    reuseExistingServer: true,
  },
})
