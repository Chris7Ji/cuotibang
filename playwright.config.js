import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30000,
  expect: {
    timeout: 8000
  },
  use: {
    baseURL: 'http://127.0.0.1:5173',
    trace: 'retain-on-failure'
  },
  webServer: [
    {
      command: 'PORT=3101 node server.js',
      url: 'http://127.0.0.1:3101/api/health',
      reuseExistingServer: false,
      timeout: 15000
    },
    {
      command: 'VITE_API_BASE_URL=http://127.0.0.1:3101 npm run dev -- --host 127.0.0.1 --port 5173',
      url: 'http://127.0.0.1:5173',
      reuseExistingServer: true,
      timeout: 15000
    }
  ],
  projects: [
    {
      name: 'mobile-chrome',
      use: {
        ...devices['Pixel 5']
      }
    }
  ]
});
