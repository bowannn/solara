import {
  Heart,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume1,
  Volume2,
  VolumeX
} from 'lucide-react'
import { Cover } from '@renderer/components/ui/Cover'
import { IconButton } from '@renderer/components/ui/IconButton'
import { Slider } from '@renderer/components/ui/Slider'
import { hueFor } from '@renderer/lib/catalog'
import { coverUrl } from '@renderer/lib/cover'
import { formatTime } from '@renderer/lib/format'
import { useNavStore } from '@renderer/store/navStore'
import { usePlayerStore } from '@renderer/store/playerStore'

function NowPlaying(): React.JSX.Element {
  const track = usePlayerStore((state) => state.queue[state.currentIndex])
  const isFavorite = usePlayerStore((state) => {
    const current = state.queue[state.currentIndex]
    return current ? state.favoriteIds.includes(current.id) : false
  })
  const toggleFavorite = usePlayerStore((state) => state.toggleFavorite)
  const openArtist = useNavStore((state) => state.openArtist)

  if (!track) {
    return (
      <div className="flex min-w-0 items-center gap-3">
        <Cover hue={200} className="h-14 w-14 opacity-40" />
        <p className="text-sm text-faint">Nada en reproducción</p>
      </div>
    )
  }

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Cover
        src={coverUrl(track.coverFile)}
        hue={hueFor(`${track.albumArtist}\u0000${track.album}`)}
        className="h-14 w-14"
      />
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold">{track.title}</p>
        <button
          onClick={() => openArtist(track.albumArtist)}
          className="block max-w-full truncate text-left text-xs text-muted hover:text-text hover:underline"
        >
          {track.artist}
        </button>
      </div>
      <IconButton
        label={isFavorite ? 'Quitar de favoritos' : 'Añadir a favoritos'}
        size="sm"
        active={isFavorite}
        onClick={() => toggleFavorite(track.id)}
      >
        <Heart className="h-4 w-4" fill={isFavorite ? 'currentColor' : 'none'} />
      </IconButton>
    </div>
  )
}

function Controls(): React.JSX.Element {
  const track = usePlayerStore((state) => state.queue[state.currentIndex])
  const isPlaying = usePlayerStore((state) => state.isPlaying)
  const position = usePlayerStore((state) => state.position)
  const shuffle = usePlayerStore((state) => state.shuffle)
  const repeat = usePlayerStore((state) => state.repeat)
  const { togglePlay, next, previous, seek, toggleShuffle, cycleRepeat } = usePlayerStore.getState()

  const disabled = !track
  const duration = track && track.duration > 0 ? track.duration : 0

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="flex items-center gap-2">
        <IconButton label="Aleatorio" size="sm" active={shuffle} onClick={toggleShuffle}>
          <Shuffle className="h-4 w-4" />
        </IconButton>
        <IconButton label="Anterior" disabled={disabled} onClick={previous}>
          <SkipBack className="h-5 w-5" fill="currentColor" />
        </IconButton>
        <IconButton
          label={isPlaying ? 'Pausar' : 'Reproducir'}
          size="lg"
          variant="accent"
          disabled={disabled}
          className="disabled:opacity-40 disabled:hover:scale-100"
          onClick={togglePlay}
        >
          {isPlaying ? (
            <Pause className="h-5 w-5" fill="currentColor" />
          ) : (
            <Play className="h-5 w-5 translate-x-px" fill="currentColor" />
          )}
        </IconButton>
        <IconButton label="Siguiente" disabled={disabled} onClick={next}>
          <SkipForward className="h-5 w-5" fill="currentColor" />
        </IconButton>
        <IconButton
          label={repeat === 'one' ? 'Repetir: una canción' : 'Repetir'}
          size="sm"
          active={repeat !== 'off'}
          onClick={cycleRepeat}
        >
          {repeat === 'one' ? <Repeat1 className="h-4 w-4" /> : <Repeat className="h-4 w-4" />}
        </IconButton>
      </div>

      <div className="flex w-full items-center gap-3">
        <span className="w-10 text-right text-xs text-muted tabular-nums">
          {formatTime(disabled ? 0 : position)}
        </span>
        <Slider
          label="Progreso de la canción"
          value={disabled ? 0 : Math.min(position, duration)}
          max={duration}
          step={1}
          onChange={seek}
        />
        <span className="w-10 text-xs text-muted tabular-nums">{formatTime(duration)}</span>
      </div>
    </div>
  )
}

function VolumeControl(): React.JSX.Element {
  const volume = usePlayerStore((state) => state.volume)
  const muted = usePlayerStore((state) => state.muted)
  const setVolume = usePlayerStore((state) => state.setVolume)
  const toggleMute = usePlayerStore((state) => state.toggleMute)

  const effective = muted ? 0 : volume
  const VolumeIcon = effective === 0 ? VolumeX : effective < 0.5 ? Volume1 : Volume2

  return (
    <div className="flex items-center justify-end gap-1">
      <IconButton label={muted ? 'Activar sonido' : 'Silenciar'} size="sm" onClick={toggleMute}>
        <VolumeIcon className="h-[18px] w-[18px]" />
      </IconButton>
      <div className="w-28">
        <Slider label="Volumen" value={effective} max={1} step={0.01} onChange={setVolume} />
      </div>
    </div>
  )
}

export function PlayerBar(): React.JSX.Element {
  return (
    <footer className="grid grid-cols-[minmax(0,1fr)_minmax(0,640px)_minmax(0,1fr)] items-center gap-6 rounded-xl bg-surface px-4">
      <NowPlaying />
      <Controls />
      <VolumeControl />
    </footer>
  )
}
