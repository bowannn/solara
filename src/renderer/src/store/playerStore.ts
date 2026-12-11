import { create } from 'zustand'
import { MOCK_TRACKS, type Track } from '@renderer/data/mockTracks'

export type RepeatMode = 'off' | 'all' | 'one'

interface PlayerState {
  queue: Track[]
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

  playTrack: (id: string) => void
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
      set({ currentIndex: 0, position: 0, isPlaying: false })
    } else {
      set({ currentIndex: nextIndex, position: 0 })
    }
  }

  return {
    queue: MOCK_TRACKS,
    currentIndex: 0,
    isPlaying: false,
    position: 0,
    volume: 0.7,
    muted: false,
    shuffle: false,
    repeat: 'off',
    favoriteIds: [],

    playTrack: (id) => {
      const index = get().queue.findIndex((track) => track.id === id)
      if (index === -1) return
      set({ currentIndex: index, position: 0, isPlaying: true })
    },

    togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

    next: () => advance(),

    previous: () => {
      const { position, currentIndex } = get()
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

      const newPosition = position + deltaSeconds
      if (newPosition < track.duration) {
        set({ position: newPosition })
      } else if (repeat === 'one') {
        set({ position: 0 })
      } else {
        advance()
      }
    }
  }
})
