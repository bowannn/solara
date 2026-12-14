import type { Track } from '@shared/types'
import { TrackRow } from '@renderer/components/TrackRow'
import { cn } from '@renderer/lib/cn'
import { trackGrid } from '@renderer/lib/trackGrid'
import { usePlayerStore } from '@renderer/store/playerStore'

interface TrackListProps {
  tracks: Track[]
  /** Mostrar la columna del álbum (se oculta dentro de la pantalla de un álbum) */
  showAlbum?: boolean
  /** Mostrar la carátula de cada canción (se oculta dentro de un álbum) */
  showCover?: boolean
}

/** Lista de canciones con cabecera. Al pulsar una, toda la lista pasa a ser la cola. */
export function TrackList({
  tracks,
  showAlbum = true,
  showCover = true
}: TrackListProps): React.JSX.Element {
  const playQueue = usePlayerStore((state) => state.playQueue)

  return (
    <div>
      <div
        className={cn(
          trackGrid(showAlbum),
          'h-10 border-b border-border px-3 text-xs font-medium tracking-wider text-faint uppercase'
        )}
      >
        <span className="text-center">#</span>
        <span>Título</span>
        {showAlbum && <span>Álbum</span>}
        <span className="text-right">Duración</span>
      </div>

      <div className="mt-2">
        {tracks.map((track, index) => (
          <TrackRow
            key={track.id}
            track={track}
            index={index}
            showAlbum={showAlbum}
            showCover={showCover}
            onPlay={() => playQueue(tracks, index)}
          />
        ))}
      </div>
    </div>
  )
}
