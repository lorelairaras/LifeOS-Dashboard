import { Music } from 'lucide-react'
import ShelfPage from './ShelfPage'
import { MUSIC } from './shelfConfigs'

/** LIFE-MUSIC-001 */
export default function MusicPage() {
  return <ShelfPage config={MUSIC} icon={Music} />
}
