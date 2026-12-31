// ============================================================
// Locks a backup file with a password, using the browser's own Web Crypto (LIFE-BACKUP-001).
// AES-256-GCM hides the content and notices any change; PBKDF2 slows down guessing.
// The password is never stored, sent or written to the file.
// ============================================================

export const MIN_PASSWORD = 15

const ITERATIONS = 600_000
// Far above what LifeOS writes, and low enough that a tampered file cannot freeze the browser.
const MAX_ITERATIONS = 5_000_000
const SALT_BYTES = 16
const IV_BYTES = 12

export const UNSUPPORTED =
  'This browser cannot protect or open backups with a password here. Use a current browser on an https address. The ordinary Download still works.'
const WRONG =
  'This password does not open this backup. Check it and try again. If it is right, the file was changed or damaged.'
const DAMAGED = 'This protected backup is damaged and cannot be opened.'

function toBase64(bytes: Uint8Array): string {
  let text = ''
  // In parts: a call with millions of arguments would fail.
  for (let i = 0; i < bytes.length; i += 0x8000)
    text += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(text)
}

function fromBase64(value: unknown): Uint8Array<ArrayBuffer> {
  if (typeof value !== 'string') throw new Error(DAMAGED)
  try {
    return Uint8Array.from(atob(value), (c) => c.charCodeAt(0))
  } catch {
    throw new Error(DAMAGED)
  }
}

async function keyFrom(password: string, salt: Uint8Array<ArrayBuffer>, iterations: number) {
  // The same accented letter can be typed as one or two characters, depending on the device.
  const typed = new TextEncoder().encode(password.normalize('NFC'))
  const base = await crypto.subtle.importKey('raw', typed, 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    base,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  )
}

/** Browsers leave encryption out on addresses that are not https or localhost. */
export const canProtect = () => Boolean(globalThis.crypto?.subtle)

function requireCrypto() {
  if (!canProtect()) throw new Error(UNSUPPORTED)
}

/** Catches only the simplest cases: few different characters, or one part typed over and over. */
export function easyToGuess(password: string): boolean {
  if (new Set(password).size < 5) return true
  if (new Set(password.trim().split(/\s+/)).size === 1 && /\s/.test(password.trim())) return true
  // The pattern gets slow on very long text, which nobody types.
  return password.length <= 200 && /^(.+?)\1+$/u.test(password)
}

/** Turns the text of a backup into the text of a password-protected file. */
export async function protectBackup(text: string, password: string): Promise<string> {
  requireCrypto()
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES))
  const iv = crypto.getRandomValues(new Uint8Array(IV_BYTES))
  const key = await keyFrom(password, salt, ITERATIONS)
  const locked = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(text)
  )
  return JSON.stringify({
    app: 'lifeos',
    version: 2,
    protected: {
      iterations: ITERATIONS,
      salt: toBase64(salt),
      iv: toBase64(iv),
      data: toBase64(new Uint8Array(locked)),
    },
  })
}

function protectedPart(text: string): Record<string, unknown> | null {
  try {
    const file = JSON.parse(text) as { app?: unknown; protected?: unknown } | null
    if (file?.app !== 'lifeos' || !file.protected || typeof file.protected !== 'object') return null
    return file.protected as Record<string, unknown>
  } catch {
    return null
  }
}

/** Whether a chosen file needs a password. */
export const isProtectedBackup = (text: string) => protectedPart(text) !== null

/** Gives back the text of the backup. Throws a readable Error if it cannot be opened. */
export async function unlockBackup(text: string, password: string): Promise<string> {
  const part = protectedPart(text)
  if (!part) throw new Error(DAMAGED)
  requireCrypto()
  const { iterations } = part
  const [salt, iv, data] = [part.salt, part.iv, part.data].map(fromBase64)
  if (
    typeof iterations !== 'number' ||
    !Number.isInteger(iterations) ||
    iterations < 1 ||
    iterations > MAX_ITERATIONS ||
    salt.length !== SALT_BYTES ||
    iv.length !== IV_BYTES
  )
    throw new Error(DAMAGED)
  const key = await keyFrom(password, salt, iterations)
  try {
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data))
  } catch {
    throw new Error(WRONG)
  }
}
