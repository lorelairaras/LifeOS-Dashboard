import { Clapperboard } from 'lucide-react'
import ShelfPage from './ShelfPage'
import { WATCH } from './shelfConfigs'

/** LIFE-WATCH-001 */
export default function WatchReadPage() {
  return <ShelfPage config={WATCH} icon={Clapperboard} />
}
