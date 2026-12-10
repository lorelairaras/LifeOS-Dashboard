import {
  BookOpen,
  Brain,
  Briefcase,
  CalendarDays,
  CircleCheck,
  Clapperboard,
  FileText,
  GraduationCap,
  Heart,
  House,
  Inbox,
  Leaf,
  Lightbulb,
  Music,
  NotebookPen,
  Palette,
  Rocket,
  Sparkles,
  Target,
  UtensilsCrossed,
  Wallet,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

/**
 * Page icons are stored by name (e.g. "briefcase") and drawn from the app's icon set.
 * No emoji: the owner wants proper icons throughout.
 */
export const PAGE_ICONS: { name: string; label: string; Icon: LucideIcon }[] = [
  { name: 'file-text', label: 'Page', Icon: FileText },
  { name: 'notebook-pen', label: 'Notes', Icon: NotebookPen },
  { name: 'briefcase', label: 'Work', Icon: Briefcase },
  { name: 'target', label: 'Goal', Icon: Target },
  { name: 'book-open', label: 'Reading', Icon: BookOpen },
  { name: 'graduation-cap', label: 'Learning', Icon: GraduationCap },
  { name: 'lightbulb', label: 'Idea', Icon: Lightbulb },
  { name: 'brain', label: 'Thinking', Icon: Brain },
  { name: 'calendar', label: 'Plan', Icon: CalendarDays },
  { name: 'check', label: 'Done', Icon: CircleCheck },
  { name: 'rocket', label: 'Project', Icon: Rocket },
  { name: 'leaf', label: 'Wellbeing', Icon: Leaf },
  { name: 'house', label: 'Home', Icon: House },
  { name: 'wallet', label: 'Money', Icon: Wallet },
  { name: 'palette', label: 'Creative', Icon: Palette },
  { name: 'wrench', label: 'Tools', Icon: Wrench },
  { name: 'heart', label: 'Personal', Icon: Heart },
  { name: 'inbox', label: 'Inbox', Icon: Inbox },
  { name: 'sparkles', label: 'Highlight', Icon: Sparkles },
  { name: 'utensils', label: 'Food', Icon: UtensilsCrossed },
  { name: 'music', label: 'Music', Icon: Music },
  { name: 'clapperboard', label: 'Watch', Icon: Clapperboard },
]

const BY_NAME = new Map(PAGE_ICONS.map((i) => [i.name, i]))

// Pages saved before icons had names stored an emoji. Show the closest icon instead.
const FROM_EMOJI: Record<string, string> = {
  '📄': 'file-text',
  '📝': 'notebook-pen',
  '💼': 'briefcase',
  '🎯': 'target',
  '📚': 'book-open',
  '📖': 'book-open',
  '💡': 'lightbulb',
  '🧠': 'brain',
  '🗓️': 'calendar',
  '🗓': 'calendar',
  '✅': 'check',
  '🚀': 'rocket',
  '🌿': 'leaf',
  '🏠': 'house',
  '💰': 'wallet',
  '🎨': 'palette',
  '🔧': 'wrench',
  '❤️': 'heart',
  '📥': 'inbox',
  '👋': 'sparkles',
}

/** The icon for a stored value: a known name, an old emoji, or the plain page icon. */
export function pageIconFor(value: string | null | undefined): { name: string; label: string; Icon: LucideIcon } {
  if (!value) return PAGE_ICONS[0]
  return BY_NAME.get(value) ?? BY_NAME.get(FROM_EMOJI[value] ?? '') ?? PAGE_ICONS[0]
}
