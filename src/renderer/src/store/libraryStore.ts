import { create } from 'zustand'
import type { LibraryFolder, LibraryState, ScanProgress, ScanResult, Track } from '@shared/types'
import { buildCatalog, type Album, type Artist } from '@renderer/lib/catalog'

type Status = 'loading' | 'ready' | 'scanning'

interface ScanSummary {
  added: number
  removed: number
  failed: number
  missingFolders: string[]
  skippedFolders: string[]
}

interface LibraryStore {
  status: Status
  folders: LibraryFolder[]
  tracks: Track[]
  albums: Album[]
  artists: Artist[]
  scannedAt: number | null
  progress: ScanProgress | null
  lastScan: ScanSummary | null
  error: string | null

  init: () => Promise<void>
  addFolders: () => Promise<void>
  removeFolder: (path: string) => Promise<void>
  rescan: () => Promise<void>
}

function catalogOf(
  state: LibraryState
): Pick<LibraryStore, 'folders' | 'tracks' | 'albums' | 'artists' | 'scannedAt'> {
  const { albums, artists } = buildCatalog(state.tracks)
  return {
    folders: state.folders,
    tracks: state.tracks,
    albums,
    artists,
    scannedAt: state.scannedAt
  }
}

function summaryOf(result: ScanResult): ScanSummary {
  return {
    added: result.added,
    removed: result.removed,
    failed: result.failed,
    missingFolders: result.missingFolders,
    skippedFolders: result.skippedFolders
  }
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.'
}

let initialized = false

export const useLibraryStore = create<LibraryStore>((set, get) => ({
  status: 'loading',
  folders: [],
  tracks: [],
  albums: [],
  artists: [],
  scannedAt: null,
  progress: null,
  lastScan: null,
  error: null,

  init: async () => {
    if (initialized) return
    initialized = true

    // El proceso principal avisa del avance mientras escanea.
    window.api.library.onProgress((progress) => {
      if (progress.phase === 'done') set({ progress: null })
      else set({ status: 'scanning', progress })
    })

    try {
      const state = await window.api.library.get()
      set({ ...catalogOf(state), status: 'ready' })
    } catch (error) {
      set({ status: 'ready', error: messageOf(error) })
    }
  },

  addFolders: async () => {
    set({ error: null })
    try {
      const { canceled, result } = await window.api.library.addFolders()
      if (canceled || !result) return
      set({
        ...catalogOf(result.state),
        lastScan: summaryOf(result),
        status: 'ready',
        progress: null
      })
    } catch (error) {
      set({ status: 'ready', progress: null, error: messageOf(error) })
    }
  },

  removeFolder: async (path) => {
    set({ error: null })
    try {
      const state = await window.api.library.removeFolder(path)
      set({ ...catalogOf(state), lastScan: null })
    } catch (error) {
      set({ error: messageOf(error) })
    }
  },

  rescan: async () => {
    if (get().status === 'scanning') return
    set({ status: 'scanning', progress: null, error: null })
    try {
      const result = await window.api.library.rescan()
      set({
        ...catalogOf(result.state),
        lastScan: summaryOf(result),
        status: 'ready',
        progress: null
      })
    } catch (error) {
      set({ status: 'ready', progress: null, error: messageOf(error) })
    }
  }
}))
