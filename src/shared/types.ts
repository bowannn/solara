/**
 * Tipos compartidos entre el proceso principal (Electron) y la interfaz (React).
 * Aquí solo hay tipos: no debe haber código que se ejecute.
 */

export interface Track {
  /** Identificador estable, calculado a partir de la ruta del archivo */
  id: string
  /** Ruta absoluta del archivo de audio */
  path: string
  /** Carpeta de la biblioteca a la que pertenece */
  folder: string
  title: string
  artist: string
  /** Artista del álbum (sirve para agrupar discos de varios artistas) */
  albumArtist: string
  album: string
  year?: number
  trackNo?: number
  discNo?: number
  genre?: string
  /** Duración en segundos */
  duration: number
  /** Nombre del archivo de carátula guardado en la caché de la app */
  coverFile?: string
  /** Fecha de modificación del archivo (para el escaneo incremental) */
  mtimeMs: number
  size: number
  /** Momento en que la canción entró a la biblioteca */
  addedAt: number
}

export interface LibraryFolder {
  path: string
  /** true si la carpeta ya no está disponible (disco desconectado, borrada...) */
  missing: boolean
}

export interface LibraryState {
  folders: LibraryFolder[]
  tracks: Track[]
  scannedAt: number | null
}

export interface ScanProgress {
  phase: 'discovering' | 'reading' | 'done'
  done: number
  total: number
}

export interface ScanResult {
  state: LibraryState
  added: number
  removed: number
  /** Archivos cuyas etiquetas no se pudieron leer */
  failed: number
  missingFolders: string[]
  /** Carpetas ignoradas porque ya estaban incluidas en otra */
  skippedFolders: string[]
  /** true si ya había un escaneo en curso y no se lanzó otro */
  busy: boolean
}

export interface AddFoldersResult {
  canceled: boolean
  result?: ScanResult
}

export interface SolaraApi {
  library: {
    get: () => Promise<LibraryState>
    addFolders: () => Promise<AddFoldersResult>
    removeFolder: (path: string) => Promise<LibraryState>
    rescan: () => Promise<ScanResult>
    /** Devuelve una función para dejar de escuchar */
    onProgress: (listener: (progress: ScanProgress) => void) => () => void
  }
}
