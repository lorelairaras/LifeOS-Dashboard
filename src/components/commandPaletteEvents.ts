// The dashboard layout owns the command palette; anything can ask it to open.
export const OPEN_PALETTE_EVENT = 'lifeos-open-palette'

export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))
}
