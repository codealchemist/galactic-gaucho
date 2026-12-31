import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4198'
export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL, launchOptions: { args: ['--enable-unsafe-swiftshader'] } },
  webServer: { command: 'npm run preview -- --host 127.0.0.1 --port 4198 --strictPort', url: baseURL },
})
