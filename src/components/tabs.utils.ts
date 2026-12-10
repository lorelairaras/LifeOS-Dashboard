/** Props for the panel that belongs to tab `id` of a `Tabs` list with the same `idBase`. */
export function tabPanelProps(idBase: string, id: string) {
  return { id: `${idBase}-panel-${id}`, role: 'tabpanel' as const, 'aria-labelledby': `${idBase}-tab-${id}`, tabIndex: 0 }
}
