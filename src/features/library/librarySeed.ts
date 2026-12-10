import type { LinkInput, LinkItem } from './libraryTypes'

// Example links for a first visit: free, legal resources only (see the spec's content policy).
const seed = (
  id: string,
  p: Omit<LinkInput, 'tags' | 'notes' | 'visited'> & { tags?: string[] }
): LinkItem => ({
  id,
  createdAt: '2026-12-10T09:00:00.000Z',
  updatedAt: '2026-12-10T09:00:00.000Z',
  notes: '',
  visited: false,
  tags: [],
  ...p,
})

export const LINK_SEED: LinkItem[] = [
  seed('demo-link-1', {
    title: 'FMHY',
    url: 'https://fmhy.net/',
    description: 'A large wiki of free sites, tools and software',
    collection: 'Indexes',
    favourite: true,
    tags: ['index'],
  }),
  seed('demo-link-2', {
    title: 'Internet Archive',
    url: 'https://archive.org/',
    description: 'Free books, films, music and saved web pages',
    collection: 'Reading and media',
    favourite: false,
  }),
  seed('demo-link-3', {
    title: 'Project Gutenberg',
    url: 'https://www.gutenberg.org/',
    description: 'Over 70,000 free public-domain ebooks',
    collection: 'Reading and media',
    favourite: false,
    tags: ['books'],
  }),
  seed('demo-link-4', {
    title: 'F-Droid',
    url: 'https://f-droid.org/',
    description: 'Open-source Android apps, no ads or tracking',
    collection: 'Software',
    favourite: false,
    tags: ['open source', 'android'],
  }),
  seed('demo-link-5', {
    title: 'AlternativeTo',
    url: 'https://alternativeto.net/',
    description: 'Find free and open-source alternatives to apps',
    collection: 'Software',
    favourite: false,
  }),
  seed('demo-link-6', {
    title: 'OpenStreetMap',
    url: 'https://www.openstreetmap.org/',
    description: 'The free, community-made world map',
    collection: 'Tools',
    favourite: false,
    tags: ['maps'],
  }),
]
