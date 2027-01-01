/**
 * The editor library leaves two of its menus without a name, so a screen reader cannot say what they
 * are for (LIFE-NFR-002). They are drawn when needed, so each is named when it appears.
 */
const NAMES: [string, string][] = [
  ['#bn-suggestion-menu[role="listbox"]', 'Blocks'],
  ['.bn-formatting-toolbar [role="combobox"]', 'Block type'],
]

export function nameMenus(): () => void {
  const name = () => {
    for (const [find, label] of NAMES)
      for (const el of document.querySelectorAll(`${find}:not([aria-label])`))
        el.setAttribute('aria-label', label)
  }
  const watcher = new MutationObserver(name)
  watcher.observe(document.body, { childList: true, subtree: true })
  name()
  return () => watcher.disconnect()
}
