import { defineConfig, devices } from '@playwright/test'

// ALL_BROWSERS=1 tests Firefox and Safari's engine (LIFE-NFR-004) on the built site, which is what
// people use and is much faster there. Run "npm run build" first. GitHub does this on every push.
const others = !!process.env.ALL_BROWSERS
// These need the development server: a page that crashes on purpose, and files by their own name.
const DEVELOPMENT_ONLY = '**/ui-states.spec.ts'

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    // Emulate reduced motion so animations stay inert during tests. It must sit in contextOptions:
    // a top-level reducedMotion key is not a Playwright option and was silently ignored.
    contextOptions: { reducedMotion: 'reduce' },
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
    },
    ...(others
      ? [
          {
            name: 'firefox',
            testIgnore: DEVELOPMENT_ONLY,
            use: { ...devices['Desktop Firefox'] },
          },
          { name: 'webkit', testIgnore: DEVELOPMENT_ONLY, use: { ...devices['Desktop Safari'] } },
        ]
      : []),
  ],

  webServer: {
    command: others ? 'npm run preview -- --port 5173 --strictPort' : 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
})
