import { Play } from 'lucide-react'
import type { Track } from '@shared/types'
import { Cover } from '@renderer/components/ui/Cover'
import { cn } from '@renderer/lib/cn'
import { coverUrl } from '@renderer/lib/cover'
import { hueFor } from '@renderer/lib/catalog'
import { formatTime } from '@renderer/lib/format'
import { trackGrid } from '@renderer/lib/trackGrid'
import { usePlayerStore } from '@renderer/store/playerStore'

interface TrackRowProps {
  track: Track
  index: number
  showAlbum: boolean
  showCover: boolean
  onPlay: () => void
}

export function TrackRow({
  track,
  index,
  showAlbum,
  showCover,
  onPlay
}: TrackRowProps): React.JSX.Element {
  const isCurrent = usePlayerStore((state) => state.queue[state.currentIndex]?.id === track.id)

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onPlay}
      onKeyDown={(event) => {
        if (event.key === 'Enter') onPlay()
      }}
      className={cn(
        trackGrid(showAlbum),
        'row-lazy group h-14 rounded-ui px-3 transition-colors hover:bg-elevated'
      )}
    >
      <div className="flex justify-center text-sm tabular-nums">
        <span className={cn('group-hover:hidden', isCurrent ? 'text-accent' : 'text-muted')}>
          {track.trackNo && !showCover ? track.trackNo : index + 1}
        </span>
        <Play className="hidden h-4 w-4 group-hover:block" fill="currentColor" />
      </div>

      <div className="flex min-w-0 items-center gap-3">
        {showCover && (
          <Cover
            src={coverUrl(track.coverFile)}
            hue={hueFor(`${track.albumArtist}\u0000${track.album}`)}
            className="h-10 w-10 rounded-md"
          />
        )}
        <div className="min-w-0">
          <p className={cn('truncate text-sm font-medium', isCurrent && 'text-accent')}>
            {track.title}
          </p>
          <p className="truncate text-xs text-muted">{track.artist}</p>
        </div>
      </div>

      {showAlbum && <p className="truncate text-sm text-muted">{track.album}</p>}
      <p className="text-right text-sm text-muted tabular-nums">
        {track.duration > 0 ? formatTime(track.duration) : '–:––'}
      </p>
    </div>
  )
}
