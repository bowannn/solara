import { create } from 'zustand'
import type { Track } from '@shared/types'

export type RepeatMode = 'off' | 'all' | 'one'

interface PlayerState {
  queue: Track[]
  /** Posición de la canción actual en la cola; -1 si no hay ninguna */
  currentIndex: number
  isPlaying: boolean
  /** Segundo actual dentro de la canción */
  position: number
  /** 0 a 1 */
  volume: number
  muted: boolean
  shuffle: boolean
  repeat: RepeatMode
  favoriteIds: string[]

  /** Reproduce una lista desde la canción `startIndex` */
  playQueue: (tracks: Track[], startIndex?: number, options?: { shuffle?: boolean }) => void
  togglePlay: () => void
  next: () => void
  previous: () => void
  seek: (seconds: number) => void
  setVolume: (volume: number) => void
  toggleMute: () => void
  toggleShuffle: () => void
  cycleRepeat: () => void
  toggleFavorite: (id: string) => void
  /** Avanza el reloj de reproducción (lo llama el ticker) */
  tick: (deltaSeconds: number) => void
}

/** Índice de la siguiente canción, o null si la cola terminó. */
function pickNextIndex(
  queueLength: number,
  currentIndex: number,
  shuffle: boolean,
  repeat: RepeatMode
): number | null {
  if (queueLength === 0) return null

  if (shuffle && queueLength > 1) {
    let candidate = currentIndex
    while (candidate === currentIndex) {
      candidate = Math.floor(Math.random() * queueLength)
    }
    return candidate
  }

  const following = currentIndex + 1
  if (following < queueLength) return following
  return repeat === 'all' ? 0 : null
}

export const usePlayerStore = create<PlayerState>((set, get) => {
  /** Pasa a la siguiente canción; si no hay más, vuelve al inicio en pausa. */
  const advance = (): void => {
    const { queue, currentIndex, shuffle, repeat } = get()
    const nextIndex = pickNextIndex(queue.length, currentIndex, shuffle, repeat)

    if (nextIndex === null) {
      set({ currentIndex: queue.length > 0 ? 0 : -1, position: 0, isPlaying: false })
    } else {
      set({ currentIndex: nextIndex, position: 0 })
    }
  }

  return {
    queue: [],
    currentIndex: -1,
    isPlaying: false,
    position: 0,
    volume: 0.7,
    muted: false,
    shuffle: false,
    repeat: 'off',
    favoriteIds: [],

    playQueue: (tracks, startIndex = 0, options) => {
      if (tracks.length === 0) return
      const index = Math.min(Math.max(startIndex, 0), tracks.length - 1)
      set({
        queue: tracks,
        currentIndex: index,
        position: 0,
        isPlaying: true,
        ...(options?.shuffle !== undefined ? { shuffle: options.shuffle } : {})
      })
    },

    togglePlay: () => {
      if (get().currentIndex === -1) return
      set((state) => ({ isPlaying: !state.isPlaying }))
    },

    next: () => {
      if (get().currentIndex !== -1) advance()
    },

    previous: () => {
      const { position, currentIndex } = get()
      if (currentIndex === -1) return
      // Pasados 3 segundos, "anterior" reinicia la canción actual (como Spotify).
      if (position > 3 || currentIndex === 0) {
        set({ position: 0 })
      } else {
        set({ currentIndex: currentIndex - 1, position: 0 })
      }
    },

    seek: (seconds) => set({ position: Math.max(0, seconds) }),

    setVolume: (volume) => set({ volume, muted: volume === 0 }),

    toggleMute: () => set((state) => ({ muted: !state.muted })),

    toggleShuffle: () => set((state) => ({ shuffle: !state.shuffle })),

    cycleRepeat: () =>
      set((state) => ({
        repeat: state.repeat === 'off' ? 'all' : state.repeat === 'all' ? 'one' : 'off'
      })),

    toggleFavorite: (id) =>
      set((state) => ({
        favoriteIds: state.favoriteIds.includes(id)
          ? state.favoriteIds.filter((favoriteId) => favoriteId !== id)
          : [...state.favoriteIds, id]
      })),

    tick: (deltaSeconds) => {
      const { isPlaying, position, queue, currentIndex, repeat } = get()
      if (!isPlaying) return

      const track = queue[currentIndex]
      if (!track) return

      // Si la canción no trae duración, se usa un minuto para que el reloj no se atasque.
      const duration = track.duration > 0 ? track.duration : 60
      const newPosition = position + deltaSeconds
      if (newPosition < duration) {
        set({ position: newPosition })
      } else if (repeat === 'one') {
        set({ position: 0 })
      } else {
        advance()
      }
    }
  }
})
