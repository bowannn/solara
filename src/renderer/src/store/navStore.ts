import { create } from 'zustand'

export type ViewId = 'home' | 'search' | 'songs' | 'albums' | 'artists' | 'playlists' | 'settings'

/** Pantalla de detalle abierta dentro de Álbumes o Artistas. */
export type Detail = { type: 'album'; key: string } | { type: 'artist'; name: string } | null

interface NavState {
  view: ViewId
  detail: Detail
  navigate: (view: ViewId) => void
  openAlbum: (key: string) => void
  openArtist: (name: string) => void
  /** Cierra el detalle y vuelve a la lista */
  back: () => void
}

export const useNavStore = create<NavState>((set) => ({
  view: 'home',
  detail: null,
  navigate: (view) => set({ view, detail: null }),
  openAlbum: (key) => set({ view: 'albums', detail: { type: 'album', key } }),
  openArtist: (name) => set({ view: 'artists', detail: { type: 'artist', name } }),
  back: () => set({ detail: null })
}))
