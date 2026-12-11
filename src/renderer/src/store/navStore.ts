import { create } from 'zustand'

export type ViewId = 'home' | 'search' | 'songs' | 'albums' | 'artists' | 'playlists' | 'settings'

interface NavState {
  view: ViewId
  navigate: (view: ViewId) => void
}

export const useNavStore = create<NavState>((set) => ({
  view: 'home',
  navigate: (view) => set({ view })
}))
