import { localIsoDate } from '@/features/habits/utils/dates'
import type { ShelfConfig, ShelfInput, ShelfItem } from './shelfTypes'

// Example items for a first visit. Titles are invented, so nothing here is a real recommendation.
const ago = (days: number) => localIsoDate(days)
const item = (
  id: string,
  addedDaysAgo: number,
  p: Partial<ShelfInput> & Pick<ShelfInput, 'title' | 'kind' | 'status'>
): ShelfItem => ({
  id,
  createdAt: `${ago(addedDaysAgo)}T09:00:00.000Z`,
  updatedAt: `${ago(addedDaysAgo)}T09:00:00.000Z`,
  creator: '',
  genre: '',
  rating: null,
  progress: 0,
  total: null,
  lastTouched: null,
  where: '',
  notes: '',
  tags: [],
  ...p,
})

/** LIFE-MUSIC-001 */
export const MUSIC: ShelfConfig = {
  name: 'music',
  title: 'Music',
  description: 'Albums and artists you love, and what to listen to next.',
  kinds: [
    { id: 'album', label: 'Album' },
    { id: 'artist', label: 'Artist' },
    { id: 'song', label: 'Song' },
    { id: 'playlist', label: 'Playlist' },
  ],
  statuses: [
    { id: 'want', label: 'Listen next' },
    { id: 'active', label: 'On repeat' },
    { id: 'done', label: 'Listened' },
    { id: 'dropped', label: 'Not for me' },
  ],
  creatorLabel: 'Artist',
  genreLabel: 'Genre',
  wherePlaceholder: 'Where you listen: an ad-free player, a record, a web link',
  touchedVerb: 'listened to',
  wantListName: 'Listen next',
  touchLabel: 'Listened today',
  emptyHint:
    'Add albums, artists or songs you love or want to hear, and rate them. Suggestions come from your own list.',
  seed: [
    item('demo-music-1', 40, {
      title: 'Harbour Lights',
      kind: 'album',
      creator: 'The Paper Kites Collective',
      genre: 'Indie folk',
      status: 'want',
    }),
    item('demo-music-2', 120, {
      title: 'Night Bus Home',
      kind: 'album',
      creator: 'Mira Okafor',
      genre: 'Indie folk',
      status: 'done',
      rating: 5,
      lastTouched: ago(75),
    }),
    item('demo-music-3', 100, {
      title: 'Small Rooms',
      kind: 'album',
      creator: 'Lowtide',
      genre: 'Indie folk',
      status: 'done',
      rating: 4,
      lastTouched: ago(20),
    }),
    item('demo-music-4', 30, {
      title: 'Focus Mix',
      kind: 'playlist',
      genre: 'Lo-fi',
      status: 'active',
      rating: 4,
      lastTouched: ago(1),
      where: 'Self-hosted music server',
    }),
    item('demo-music-5', 10, {
      title: 'Glasshouse',
      kind: 'artist',
      genre: 'Electronic',
      status: 'want',
    }),
  ],
}

/** LIFE-WATCH-001 */
export const WATCH: ShelfConfig = {
  name: 'watch',
  title: 'Watch & Read',
  description: 'Anime, manga, manhwa and more: what you are on, what is next, what you loved.',
  kinds: [
    { id: 'anime', label: 'Anime', unit: 'episode' },
    { id: 'manga', label: 'Manga', unit: 'chapter' },
    { id: 'manhwa', label: 'Manhwa', unit: 'chapter' },
    { id: 'manhua', label: 'Manhua', unit: 'chapter' },
    { id: 'donghua', label: 'Donghua', unit: 'episode' },
    { id: 'light-novel', label: 'Light novel', unit: 'chapter' },
    { id: 'drama', label: 'Drama', unit: 'episode' },
    { id: 'film', label: 'Film' },
  ],
  statuses: [
    { id: 'active', label: 'Watching / reading' },
    { id: 'want', label: 'Plan to watch / read' },
    { id: 'paused', label: 'On hold' },
    { id: 'done', label: 'Completed' },
    { id: 'dropped', label: 'Dropped' },
  ],
  creatorLabel: 'Studio or author',
  genreLabel: 'Genre',
  wherePlaceholder: 'Where you watch or read, or a link',
  touchedVerb: 'watched or read',
  wantListName: 'plan-to-watch',
  touchLabel: 'Watched today',
  emptyHint:
    'Add anime, manga, manhwa or anything you watch or read. Track episodes and chapters, rate what you finish, and see what to pick up next.',
  seed: [
    item('demo-watch-1', 30, {
      title: 'Starlit Harbour',
      kind: 'anime',
      creator: 'Studio Kumo',
      genre: 'Slice of life',
      status: 'active',
      progress: 6,
      total: 12,
      lastTouched: ago(3),
    }),
    item('demo-watch-2', 50, {
      title: 'The Tower Climber',
      kind: 'manhwa',
      genre: 'Fantasy',
      status: 'active',
      progress: 87,
      total: null,
      lastTouched: ago(9),
    }),
    item('demo-watch-3', 200, {
      title: 'Clockwork Garden',
      kind: 'manga',
      genre: 'Fantasy',
      status: 'done',
      rating: 5,
      progress: 120,
      total: 120,
      lastTouched: ago(90),
    }),
    item('demo-watch-4', 180, {
      title: 'Moonlit Courier',
      kind: 'anime',
      genre: 'Fantasy',
      status: 'done',
      rating: 4,
      progress: 24,
      total: 24,
      lastTouched: ago(40),
    }),
    item('demo-watch-5', 70, {
      title: 'Paper Dragons',
      kind: 'manhua',
      genre: 'Fantasy',
      status: 'want',
    }),
    item('demo-watch-6', 20, {
      title: 'Late Train',
      kind: 'drama',
      genre: 'Romance',
      status: 'want',
      total: 16,
    }),
  ],
}
