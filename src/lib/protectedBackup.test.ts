import { afterEach, describe, expect, it, vi } from 'vitest'
import { easyToGuess, isProtectedBackup, protectBackup, unlockBackup } from './protectedBackup'

// TC-BACKUP-U — the password-protected backup file (LIFE-BACKUP-001)

const PASSWORD = 'seven quiet green lamps'
const TEXT = JSON.stringify({
  app: 'lifeos',
  version: 1,
  data: { tasks: [{ title: 'Señora ☕' }] },
})

// Locked once: turning a password into a key is slow on purpose.
const locked = protectBackup(TEXT, PASSWORD)

const edited = async (change: (p: Record<string, unknown>) => void) => {
  const file = JSON.parse(await locked)
  change(file.protected)
  return JSON.stringify(file)
}

describe('protected backup', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('TC-BACKUP-U01: the right password gives back exactly what went in', async () => {
    const file = await protectBackup(TEXT, PASSWORD)
    expect(isProtectedBackup(file)).toBe(true)
    expect(await unlockBackup(file, PASSWORD)).toBe(TEXT)
    for (const secret of ['tasks', 'Señora', PASSWORD, btoa(PASSWORD)])
      expect(file).not.toContain(secret)
    expect(Object.keys(JSON.parse(file)).sort()).toEqual(['app', 'protected', 'version'])
  })

  it('TC-BACKUP-U02: every file has its own salt and start value, and the agreed strength', async () => {
    const [a, b] = await Promise.all([1, 2].map(() => protectBackup(TEXT, PASSWORD)))
    const [x, y] = [a, b].map((f) => JSON.parse(f).protected)
    expect(x.salt).not.toBe(y.salt)
    expect(x.iv).not.toBe(y.iv)
    expect(x.data).not.toBe(y.data)
    expect(x.iterations).toBe(600_000)
    expect([atob(x.salt).length, atob(x.iv).length]).toEqual([16, 12])
  })

  it('TC-BACKUP-U03: a wrong password is refused', async () => {
    const file = await protectBackup(TEXT, PASSWORD)
    await expect(unlockBackup(file, PASSWORD + ' ')).rejects.toThrow('does not open this backup')
    await expect(unlockBackup(file, '')).rejects.toThrow('does not open this backup')
  })

  it('TC-BACKUP-U04: a file changed by one character is refused', async () => {
    const file = await edited((p) => {
      const d = p.data as string
      p.data = (d[0] === 'A' ? 'B' : 'A') + d.slice(1)
    })
    await expect(unlockBackup(file, PASSWORD)).rejects.toThrow('does not open this backup')
  })

  it('TC-BACKUP-U05: a damaged file is named as damaged, and cannot freeze the browser', async () => {
    const damage: ((p: Record<string, unknown>) => void)[] = [
      (p) => delete p.salt,
      (p) => (p.iv = 'not base64!'),
      (p) => (p.iv = btoa('short')),
      (p) => (p.data = 7),
      (p) => (p.iterations = 4_000_000_000),
      (p) => (p.iterations = 0),
      (p) => (p.iterations = '600000'),
    ]
    for (const change of damage)
      await expect(unlockBackup(await edited(change), PASSWORD)).rejects.toThrow('is damaged')
  })

  it('TC-BACKUP-U06: ordinary backups and other files are not taken for protected ones', () => {
    for (const other of [TEXT, '', 'hello', 'null', '[]', '{"protected":{}}', '{"app":"lifeos"}'])
      expect(isProtectedBackup(other)).toBe(false)
  })

  it('TC-BACKUP-U07: an accent typed on another device still opens the file', async () => {
    const file = await protectBackup(TEXT, 'caf\u00e9 by the quiet sea')
    expect(await unlockBackup(file, 'cafe\u0301 by the quiet sea')).toBe(TEXT)
  })

  it('TC-BACKUP-U08: a browser without encryption gets a clear message', async () => {
    const file = await locked
    vi.stubGlobal('crypto', {})
    await expect(protectBackup(TEXT, PASSWORD)).rejects.toThrow('cannot protect or open')
    await expect(unlockBackup(file, PASSWORD)).rejects.toThrow('cannot protect or open')
  })

  it('TC-BACKUP-U09: repeated characters and repeated words are easy to guess', () => {
    for (const weak of [
      'aaaaaaaaaaaaaaa',
      'ababababababababab',
      'passwordpassword',
      '111122223333444',
      'password password',
      ' password  password password ',
    ])
      expect(easyToGuess(weak)).toBe(true)
    for (const good of [PASSWORD, 'the old boat sank twice', '8361750294417305'])
      expect(easyToGuess(good)).toBe(false)
    // A very long paste must not freeze the tab.
    const from = performance.now()
    easyToGuess('a'.repeat(50_000) + 'bcde')
    expect(performance.now() - from).toBeLessThan(200)
  })
})
