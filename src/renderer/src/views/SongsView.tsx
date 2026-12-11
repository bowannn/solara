import { TRACK_GRID, TrackRow } from '@renderer/components/TrackRow'
import { cn } from '@renderer/lib/cn'
import { usePlayerStore } from '@renderer/store/playerStore'

export function SongsView(): React.JSX.Element {
  const queue = usePlayerStore((state) => state.queue)

  return (
    <div className="mx-auto max-w-[1400px] px-8 pt-10 pb-8">
      <h1 className="text-3xl font-bold tracking-tight">Canciones</h1>
      <p className="mt-1 text-sm text-muted">{queue.length} canciones</p>

      <div
        className={cn(
          TRACK_GRID,
          'mt-8 h-10 border-b border-border px-3 text-xs font-medium tracking-wider text-faint uppercase'
        )}
      >
        <span className="text-center">#</span>
        <span>Título</span>
        <span>Álbum</span>
        <span className="text-right">Duración</span>
      </div>

      <div className="mt-2">
        {queue.map((track, index) => (
          <TrackRow key={track.id} track={track} index={index} />
        ))}
      </div>
    </div>
  )
}
