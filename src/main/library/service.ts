import { promises as fs } from 'node:fs'
import { isAbsolute, relative, resolve } from 'node:path'
import type { LibraryState, ScanProgress, ScanResult } from '../../shared/types'
import { pruneCovers, saveCover } from './covers'
import { scanLibrary } from './scanner'
import { loadLibraryFile, saveLibraryFile, type PersistedLibrary } from './storage'

let data: PersistedLibrary | undefined
let scanning = false

async function ensureLoaded(): Promise<PersistedLibrary> {
  if (!data) data = await loadLibraryFile()
  return data
}

/** En Windows las rutas no distinguen mayúsculas de minúsculas. */
function normalize(path: string): string {
  const full = resolve(path)
  return process.platform === 'win32' ? full.toLowerCase() : full
}

function isSame(a: string, b: string): boolean {
  return normalize(a) === normalize(b)
}

/** true si `child` está dentro de `parent` (sin ser la misma carpeta). */
function isInside(child: string, parent: string): boolean {
  const rel = relative(normalize(parent), normalize(child))
  return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel)
}

async function isAvailable(path: string): Promise<boolean> {
  try {
    return (await fs.stat(path)).isDirectory()
  } catch {
    return false
  }
}

export async function getState(): Promise<LibraryState> {
  const library = await ensureLoaded()
  const folders = await Promise.all(
    library.folders.map(async (path) => ({ path, missing: !(await isAvailable(path)) }))
  )
  return { folders, tracks: library.tracks, scannedAt: library.scannedAt }
}

/** Añade carpetas evitando duplicados y carpetas anidadas. Devuelve las que se ignoraron. */
export async function addFolders(paths: string[]): Promise<{ skipped: string[] }> {
  const library = await ensureLoaded()
  const skipped: string[] = []

  for (const raw of paths) {
    const path = resolve(raw)

    const alreadyCovered = library.folders.some(
      (existing) => isSame(existing, path) || isInside(path, existing)
    )
    if (alreadyCovered) {
      skipped.push(path)
      continue
    }

    // Si la carpeta nueva contiene a otras ya añadidas, estas pasan a ser redundantes.
    library.folders = library.folders.filter((existing) => !isInside(existing, path))
    library.folders.push(path)
  }

  await saveLibraryFile(library)
  return { skipped }
}

export async function removeFolder(path: string): Promise<LibraryState> {
  const library = await ensureLoaded()
  library.folders = library.folders.filter((folder) => !isSame(folder, path))
  library.tracks = library.tracks.filter((track) => !isSame(track.folder, path))
  await saveLibraryFile(library)

  await pruneCovers(new Set(library.tracks.flatMap((t) => (t.coverFile ? [t.coverFile] : []))))
  return getState()
}

export async function scan(
  onProgress: (progress: ScanProgress) => void,
  skippedFolders: string[] = []
): Promise<ScanResult> {
  const library = await ensureLoaded()

  if (scanning) {
    return {
      state: await getState(),
      added: 0,
      removed: 0,
      failed: 0,
      missingFolders: [],
      skippedFolders,
      busy: true
    }
  }

  scanning = true
  try {
    const before = new Set(library.tracks.map((track) => track.path))

    const output = await scanLibrary(library.folders, library.tracks, { saveCover, onProgress })

    const after = new Set(output.tracks.map((track) => track.path))
    let added = 0
    for (const path of after) if (!before.has(path)) added++
    let removed = 0
    for (const path of before) if (!after.has(path)) removed++

    library.tracks = output.tracks
    library.scannedAt = Date.now()
    await saveLibraryFile(library)

    await pruneCovers(new Set(output.tracks.flatMap((t) => (t.coverFile ? [t.coverFile] : []))))

    return {
      state: await getState(),
      added,
      removed,
      failed: output.failed,
      missingFolders: output.missingFolders,
      skippedFolders,
      busy: false
    }
  } finally {
    scanning = false
  }
}
