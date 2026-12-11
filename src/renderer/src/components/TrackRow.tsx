import { Play } from 'lucide-react'
import { Cover } from '@renderer/components/ui/Cover'
import { cn } from '@renderer/lib/cn'
import { formatTime } from '@renderer/lib/format'
import type { Track } from '@renderer/data/mockTracks'
import { usePlayerStore } from '@renderer/store/playerStore'

export const TRACK_GRID =
  'grid grid-cols-[40px_minmax(0,1.4fr)_minmax(0,1fr)_56px] items-center gap-4'

interface TrackRowProps {
  track: Track
  index: number
}

export function TrackRow({ track, index }: TrackRowProps): React.JSX.Element {
  const isCurrent = usePlayerStore((state) => state.queue[state.currentIndex].id === track.id)
  const playTrack = usePlayerStore((state) => state.playTrack)

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => playTrack(track.id)}
      onKeyDown={(event) => {
        if (event.key === 'Enter') playTrack(track.id)
      }}
      className={cn(TRACK_GRID, 'group h-14 rounded-ui px-3 transition-colors hover:bg-elevated')}
    >
      <div className="flex justify-center text-sm tabular-nums">
        <span className={cn('group-hover:hidden', isCurrent ? 'text-accent' : 'text-muted')}>
          {index + 1}
        </span>
        <Play className="hidden h-4 w-4 group-hover:block" fill="currentColor" />
      </div>

      <div className="flex min-w-0 items-center gap-3">
        <Cover hue={track.hue} className="h-10 w-10 rounded-md" />
        <div className="min-w-0">
          <p className={cn('truncate text-sm font-medium', isCurrent && 'text-accent')}>
            {track.title}
          </p>
          <p className="truncate text-xs text-muted">{track.artist}</p>
        </div>
      </div>

      <p className="truncate text-sm text-muted">{track.album}</p>
      <p className="text-right text-sm text-muted tabular-nums">{formatTime(track.duration)}</p>
    </div>
  )
}
