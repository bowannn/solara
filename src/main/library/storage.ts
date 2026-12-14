import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import { app } from 'electron'
import type { Track } from '../../shared/types'

export interface PersistedLibrary {
  version: 1
  folders: string[]
  tracks: Track[]
  scannedAt: number | null
}

const EMPTY: PersistedLibrary = { version: 1, folders: [], tracks: [], scannedAt: null }

function libraryFile(): string {
  return join(app.getPath('userData'), 'library.json')
}

export async function loadLibraryFile(): Promise<PersistedLibrary> {
  try {
    const raw = await fs.readFile(libraryFile(), 'utf-8')
    const parsed = JSON.parse(raw) as Partial<PersistedLibrary>
    return {
      version: 1,
      folders: Array.isArray(parsed.folders) ? parsed.folders : [],
      tracks: Array.isArray(parsed.tracks) ? parsed.tracks : [],
      scannedAt: typeof parsed.scannedAt === 'number' ? parsed.scannedAt : null
    }
  } catch {
    return { ...EMPTY, folders: [], tracks: [] }
  }
}

/** Escribe primero en un archivo temporal y luego lo renombra: así nunca queda a medias. */
export async function saveLibraryFile(data: PersistedLibrary): Promise<void> {
  const target = libraryFile()
  const temporary = `${target}.tmp`
  await fs.mkdir(app.getPath('userData'), { recursive: true })
  await fs.writeFile(temporary, JSON.stringify(data), 'utf-8')
  await fs.rename(temporary, target)
}
