import { useEffect } from 'react'
import { usePlayerStore } from '@renderer/store/playerStore'

const TICK_MS = 250

/** Hace avanzar la posición de la canción mientras está en reproducción. */
export function usePlaybackTicker(): void {
  const isPlaying = usePlayerStore((state) => state.isPlaying)
  const tick = usePlayerStore((state) => state.tick)

  useEffect(() => {
    if (!isPlaying) return

    const id = window.setInterval(() => tick(TICK_MS / 1000), TICK_MS)
    return () => window.clearInterval(id)
  }, [isPlaying, tick])
}
