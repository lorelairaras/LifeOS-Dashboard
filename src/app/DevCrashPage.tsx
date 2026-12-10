/**
 * Development-only page that fails on purpose, so tests can check the page error state
 * (LIFE-STATES-001, TC-STATES-E07). Not included in production builds.
 */
export default function DevCrashPage(): never {
  throw new Error('Test failure for the page error state')
}
