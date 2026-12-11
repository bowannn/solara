import { Play } from 'lucide-react'
import { Button } from '@renderer/components/ui/Button'
import { Cover } from '@renderer/components/ui/Cover'
import { greeting } from '@renderer/lib/format'
import { usePlayerStore } from '@renderer/store/playerStore'

export function HomeView(): React.JSX.Element {
  const queue = usePlayerStore((state) => state.queue)
  const playTrack = usePlayerStore((state) => state.playTrack)

  const quickAccess = queue.slice(0, 6)
  const recommended = queue.slice(0, 12)

  return (
    <div className="bg-linear-to-b from-accent/10 to-transparent to-40%">
      <div className="mx-auto max-w-[1400px] px-8 pt-10 pb-8">
        <div className="flex items-end justify-between">
          <h1 className="text-3xl font-bold tracking-tight">{greeting(new Date())}</h1>
          <Button
            size="lg"
            icon={<Play className="h-4 w-4" fill="currentColor" />}
            onClick={() => playTrack(queue[0].id)}
          >
            Reproducir
          </Button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {quickAccess.map((track) => (
            <button
              key={track.id}
              onClick={() => playTrack(track.id)}
              className="flex h-16 items-center gap-4 overflow-hidden rounded-ui bg-elevated/70 pr-4 text-left transition-colors hover:bg-hover"
            >
              <Cover hue={track.hue} className="h-16 w-16 rounded-none" />
              <span className="truncate text-sm font-semibold">{track.title}</span>
            </button>
          ))}
        </div>

        <h2 className="mt-12 mb-4 text-xl font-bold tracking-tight">Recomendado para ti</h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(172px,1fr))] gap-4">
          {recommended.map((track) => (
            <button
              key={track.id}
              onClick={() => playTrack(track.id)}
              className="rounded-xl bg-elevated/50 p-3 text-left transition-colors hover:bg-elevated"
            >
              <Cover hue={track.hue} className="aspect-square w-full" />
              <p className="mt-3 truncate text-sm font-semibold">{track.title}</p>
              <p className="truncate text-xs text-muted">{track.artist}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
