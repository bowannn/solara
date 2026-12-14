import type { ReactNode } from 'react'
import { ArrowLeft, Play, Shuffle } from 'lucide-react'
import type { Track } from '@shared/types'
import { Button } from '@renderer/components/ui/Button'
import { Cover } from '@renderer/components/ui/Cover'
import { IconButton } from '@renderer/components/ui/IconButton'
import { cn } from '@renderer/lib/cn'
import { coverUrl } from '@renderer/lib/cover'
import { useNavStore } from '@renderer/store/navStore'
import { usePlayerStore } from '@renderer/store/playerStore'

interface DetailHeaderProps {
  kind: string
  title: string
  /** Línea con los datos (año, número de canciones, duración...) */
  meta: ReactNode
  coverFile?: string
  hue: number
  round?: boolean
  /** Canciones que se reproducen con los botones */
  tracks: Track[]
}

/** Cabecera de las pantallas de álbum y artista. */
export function DetailHeader({
  kind,
  title,
  meta,
  coverFile,
  hue,
  round = false,
  tracks
}: DetailHeaderProps): React.JSX.Element {
  const back = useNavStore((state) => state.back)
  const playQueue = usePlayerStore((state) => state.playQueue)

  return (
    <div>
      <IconButton label="Volver" onClick={back} className="-ml-2">
        <ArrowLeft className="h-5 w-5" />
      </IconButton>

      <div className="mt-4 flex flex-wrap items-end gap-8">
        <Cover
          src={coverUrl(coverFile)}
          hue={hue}
          className={cn(
            'h-56 w-56 shadow-2xl shadow-black/60',
            round ? 'rounded-full' : 'rounded-xl'
          )}
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wider text-muted uppercase">{kind}</p>
          <h1 className="mt-2 text-5xl font-extrabold tracking-tight">{title}</h1>
          <div className="mt-3 text-sm text-muted">{meta}</div>

          <div className="mt-6 flex gap-3">
            <Button
              size="lg"
              icon={<Play className="h-4 w-4" fill="currentColor" />}
              onClick={() => playQueue(tracks, 0, { shuffle: false })}
            >
              Reproducir
            </Button>
            <Button
              size="lg"
              variant="secondary"
              icon={<Shuffle className="h-4 w-4" />}
              onClick={() =>
                playQueue(tracks, Math.floor(Math.random() * tracks.length), { shuffle: true })
              }
            >
              Aleatorio
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
