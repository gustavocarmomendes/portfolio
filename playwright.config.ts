import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4174' + (process.env.NEXT_PUBLIC_BASE_PATH || '') + '/'
export default defineConfig({
  testDir: './tests',
  timeout: 40000,
  expect: { timeout: 8000 },
  workers: 1,
  use: {
    baseURL,
    channel: process.env.PW_CHANNEL || 'chrome',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
    viewport: { width: 1366, height: 820 },
    reducedMotion: 'reduce',
    screenshot: 'only-on-failure',
  },
  globalSetup: './tests/server.mjs',
})
