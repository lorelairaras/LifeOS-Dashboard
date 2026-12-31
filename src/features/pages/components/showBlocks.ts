import { blockToNode, type BlockNoteEditor, type PartialBlock } from '@blocknote/core'
import { ReplaceStep } from 'prosemirror-transform'

/** A block without its ids, to compare what it says. */
const words = (block: PartialBlock): string =>
  JSON.stringify(block, (key, value: unknown) => (key === 'id' ? undefined : value))
const idsOf = (blocks: PartialBlock[]): (string | undefined)[] =>
  blocks.flatMap((b) => [b.id, ...idsOf(b.children ?? [])])

function matchIds(shown: PartialBlock[], next: PartialBlock[]): PartialBlock[] {
  const most = Math.min(shown.length, next.length)
  let start = 0
  while (start < most && words(shown[start]) === words(next[start])) start++
  let end = 0
  while (
    end < most - start &&
    words(shown[shown.length - 1 - end]) === words(next[next.length - 1 - end])
  )
    end++
  const paired = shown.length === next.length
  return next.map((block, i) => {
    const fromEnd = next.length - i
    const match =
      paired || i < start ? shown[i] : fromEnd <= end ? shown[shown.length - fromEnd] : null
    if (!match) return block
    return {
      ...block,
      id: match.id,
      children: matchIds(match.children ?? [], block.children ?? []),
    }
  })
}

/**
 * Blocks stored without ids (examples, imports) get new ones in every tab. Blocks that match what
 * is on screen keep the ids they have there, so only real differences are changed below.
 */
function keepIds(shown: PartialBlock[], next: PartialBlock[]): PartialBlock[] {
  const matched = matchIds(shown, next)
  const ids = idsOf(matched).filter(Boolean)
  // Never two blocks with one id: that can happen when a block moved.
  return new Set(ids).size === ids.length ? matched : next
}

/**
 * Shows blocks another tab saved (LIFE-SAVE-001). Only the part that differs is replaced, so the
 * cursor stays where the user is writing. It is left out of this editor's undo history, so Ctrl+Z
 * takes back only what was typed here. Taking back a whole paragraph also removes words the other
 * tab wrote inside it; Ctrl+Y brings both back.
 */
export function showBlocks(editor: BlockNoteEditor, blocks: PartialBlock[]) {
  const next = keepIds(editor.document as PartialBlock[], blocks)
  editor.transact((tr) => {
    const group = tr.doc.firstChild
    if (!group) return
    const nodes = next.map((b) => blockToNode(b, editor.pmSchema))
    const doc = tr.doc.type.create(tr.doc.attrs, group.type.create(group.attrs, nodes))
    const start = tr.doc.content.findDiffStart(doc.content)
    const end = tr.doc.content.findDiffEnd(doc.content)
    if (start === null || !end) return
    // The two searches can overlap when the same letters repeat (one "l" added to "hello").
    const overlap = Math.max(0, start - Math.min(end.a, end.b))
    // An exact step, not tr.replace(): that one re-fits what it inserts, and splits or pads the
    // rows of a table when several cells changed.
    const { failed } = tr.maybeStep(
      new ReplaceStep(start, end.a + overlap, doc.slice(start, end.b + overlap))
    )
    // Never show, and then save, anything but what the other tab stored.
    if (failed || !tr.doc.eq(doc))
      tr.step(new ReplaceStep(0, tr.doc.content.size, doc.slice(0, doc.content.size)))
    tr.setMeta('addToHistory', false)
  })
}
