import { describe, expect, it } from 'vitest'

// Vite copies every VITE_ value it finds in the code into the public files, so none may be read.
const files = import.meta.glob<string>(['/src/**/*.{ts,tsx}', '!/src/**/*.test.{ts,tsx}'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

describe('no secrets in browser code (SEC-A1)', () => {
  it('TC-SEC-001: the app reads only safe build values and calls no AI service', () => {
    expect(Object.keys(files).length).toBeGreaterThan(100)
    // Any other use of import.meta.env, including reading it whole, could publish a key.
    const unsafe =
      /import\.meta\.env(?!\.(BASE_URL|DEV)\b)|\bVITE_[A-Z]|api\.(openai|anthropic)\.com/
    const bad = Object.entries(files)
      .filter(([, code]) => unsafe.test(code))
      .map(([file]) => file)
    expect(bad).toEqual([])
  })
})
