import { createHash } from 'node:crypto'
import { promises as fs, type Stats } from 'node:fs'
import { basename, dirname, extname, join } from 'node:path'
import { parseFile, selectCover } from 'music-metadata'
import { UNKNOWN_ALBUM, UNKNOWN_ARTIST } from '../../shared/constants'
import type { ScanProgress, Track } from '../../shared/types'

/**
 * Escáner de la biblioteca. No depende de Electron para poder probarse solo.
 * Recorre carpetas, lee las etiquetas (título, artista, álbum...) y las carátulas.
 */

const AUDIO_EXTENSIONS = new Set([
  '.mp3',
  '.flac',
  '.m4a',
  '.aac',
  '.ogg',
  '.opus',
  '.wav',
  '.wma',
  '.aiff',
  '.aif'
])

const IGNORED_FOLDERS = new Set(['$recycle.bin', 'system volume information', 'node_modules'])

const FOLDER_COVER_NAMES = ['cover', 'folder', 'front', 'album', 'albumart', 'artwork']
const FOLDER_COVER_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp']

export interface ScanOptions {
  /** Guarda los bytes de una carátula y devuelve el nombre del archivo guardado */
  saveCover: (data: Uint8Array) => Promise<string | undefined>
  onProgress?: (progress: ScanProgress) => void
  /** Archivos que se leen a la vez (por defecto 8) */
  concurrency?: number
}

export interface ScanOutput {
  tracks: Track[]
  missingFolders: string[]
  failed: number
}

/** Avisa del progreso como máximo ~12 veces por segundo para no saturar la interfaz. */
function createReporter(callback?: (progress: ScanProgress) => void) {
  let last = 0
  return (progress: ScanProgress, force = false): void => {
    if (!callback) return
    const now = Date.now()
    if (force || now - last >= 80) {
      last = now
      callback(progress)
    }
  }
}

async function runPool<T>(
  items: T[],
  limit: number,
  worker: (item: T) => Promise<void>
): Promise<void> {
  let next = 0
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (true) {
      const index = next++
      if (index >= items.length) return
      await worker(items[index])
    }
  })
  await Promise.all(runners)
}

/** Busca archivos de audio en una carpeta y en todas sus subcarpetas. */
async function collectAudioFiles(
  root: string,
  onFound: (count: number) => void
): Promise<string[]> {
  const files: string[] = []
  const pending = [root]

  while (pending.length > 0) {
    const dir = pending.pop() as string
    let entries
    try {
      entries = await fs.readdir(dir, { withFileTypes: true })
    } catch {
      continue // carpeta sin permiso o que desapareció: se ignora
    }

    for (const entry of entries) {
      // Los enlaces y las "uniones" de Windows (Mi música, Mis imágenes...) se saltan
      // para no entrar en bucles ni duplicar canciones.
      if (entry.isSymbolicLink()) continue

      const fullPath = join(dir, entry.name)
      if (entry.isDirectory()) {
        const name = entry.name.toLowerCase()
        if (name.startsWith('.') || IGNORED_FOLDERS.has(name)) continue
        pending.push(fullPath)
      } else if (entry.isFile() && AUDIO_EXTENSIONS.has(extname(entry.name).toLowerCase())) {
        files.push(fullPath)
        if (files.length % 50 === 0) onFound(files.length)
      }
    }
  }

  onFound(files.length)
  return files
}

async function findFolderCoverFile(dir: string): Promise<string | undefined> {
  let names: string[]
  try {
    names = await fs.readdir(dir)
  } catch {
    return undefined
  }

  for (const base of FOLDER_COVER_NAMES) {
    for (const extension of FOLDER_COVER_EXTENSIONS) {
      const wanted = base + extension
      const match = names.find((name) => name.toLowerCase() === wanted)
      if (match) return join(dir, match)
    }
  }
  return undefined
}

function cleanText(value: string | undefined): string | undefined {
  const text = value?.trim()
  return text ? text : undefined
}

function positiveInt(value: number | null | undefined): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined
}

function trackId(path: string): string {
  return createHash('sha1').update(path).digest('hex').slice(0, 16)
}

interface ReadResult {
  track: Track
  /** false si las etiquetas del archivo no se pudieron leer */
  readable: boolean
}

async function readTrack(
  file: string,
  root: string,
  stats: Stats,
  addedAt: number,
  options: ScanOptions,
  folderCovers: Map<string, Promise<string | undefined>>
): Promise<ReadResult> {
  let metadata: Awaited<ReturnType<typeof parseFile>> | undefined
  try {
    metadata = await parseFile(file)
  } catch {
    metadata = undefined
  }

  const common = metadata?.common
  const title = cleanText(common?.title) ?? basename(file, extname(file))
  const artist = cleanText(common?.artist) ?? cleanText(common?.albumArtist) ?? UNKNOWN_ARTIST
  const albumArtist = cleanText(common?.albumArtist) ?? artist
  const album = cleanText(common?.album) ?? UNKNOWN_ALBUM

  // 1) carátula incrustada en el archivo; 2) cover.jpg / folder.jpg de la carpeta
  let coverFile: string | undefined
  const picture = common ? selectCover(common.picture) : undefined
  if (picture) coverFile = await options.saveCover(picture.data)

  if (!coverFile) {
    const dir = dirname(file)
    let pending = folderCovers.get(dir)
    if (!pending) {
      pending = findFolderCoverFile(dir).then(async (coverPath) => {
        if (!coverPath) return undefined
        try {
          return await options.saveCover(await fs.readFile(coverPath))
        } catch {
          return undefined
        }
      })
      folderCovers.set(dir, pending)
    }
    coverFile = await pending
  }

  return {
    readable: metadata !== undefined,
    track: {
      id: trackId(file),
      path: file,
      folder: root,
      title,
      artist,
      albumArtist,
      album,
      year: positiveInt(common?.year),
      trackNo: positiveInt(common?.trackNumber),
      discNo: positiveInt(common?.discNumber),
      genre: cleanText(common?.genres?.[0]),
      duration: Math.max(0, Math.round(metadata?.format.duration ?? 0)),
      coverFile,
      mtimeMs: stats.mtimeMs,
      size: stats.size,
      addedAt
    }
  }
}

/**
 * Escanea las carpetas indicadas.
 * Las canciones que no cambiaron desde el último escaneo se reutilizan sin volver a leerlas.
 */
export async function scanLibrary(
  folders: string[],
  previous: Track[],
  options: ScanOptions
): Promise<ScanOutput> {
  const report = createReporter(options.onProgress)
  const previousByPath = new Map(previous.map((track) => [track.path, track]))

  const missingFolders: string[] = []
  const keptTracks: Track[] = []
  const queue: Array<{ file: string; root: string }> = []
  const seen = new Set<string>()

  for (const root of folders) {
    const available = await fs
      .stat(root)
      .then((stats) => stats.isDirectory())
      .catch(() => false)

    if (!available) {
      // Disco desconectado o carpeta movida: se conservan sus canciones tal cual.
      missingFolders.push(root)
      for (const track of previous) if (track.folder === root) keptTracks.push(track)
      continue
    }

    const base = queue.length
    const files = await collectAudioFiles(root, (count) =>
      report({ phase: 'discovering', done: base + count, total: 0 })
    )
    for (const file of files) {
      if (seen.has(file)) continue
      seen.add(file)
      queue.push({ file, root })
    }
  }

  const tracks: Track[] = []
  const folderCovers = new Map<string, Promise<string | undefined>>()
  const total = queue.length
  let done = 0
  let failed = 0

  report({ phase: 'reading', done: 0, total }, true)

  await runPool(queue, options.concurrency ?? 8, async ({ file, root }) => {
    try {
      const stats = await fs.stat(file)
      const before = previousByPath.get(file)

      if (before && before.mtimeMs === stats.mtimeMs && before.size === stats.size) {
        tracks.push({ ...before, folder: root })
      } else {
        const result = await readTrack(
          file,
          root,
          stats,
          before?.addedAt ?? Date.now(),
          options,
          folderCovers
        )
        if (!result.readable) failed++
        tracks.push(result.track)
      }
    } catch {
      failed++ // el archivo desapareció mientras se escaneaba
    }

    done++
    report({ phase: 'reading', done, total })
  })

  const all = [...tracks, ...keptTracks].sort((a, b) => a.path.localeCompare(b.path))
  report({ phase: 'done', done: total, total }, true)

  return { tracks: all, missingFolders, failed }
}
