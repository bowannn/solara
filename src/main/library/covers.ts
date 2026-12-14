import { createHash } from 'node:crypto'
import { promises as fs } from 'node:fs'
import { join } from 'node:path'
import { app, nativeImage } from 'electron'

/** Las carátulas se guardan como JPEG de como máximo 600 px en la carpeta de datos de la app. */
const MAX_SIZE = 600

export function getCoversDir(): string {
  return join(app.getPath('userData'), 'covers')
}

const inflight = new Map<string, Promise<string | undefined>>()

async function writeCover(name: string, data: Uint8Array): Promise<string | undefined> {
  const target = join(getCoversDir(), name)

  try {
    await fs.access(target)
    return name // ya estaba guardada (otro álbum con la misma imagen)
  } catch {
    // no existe todavía: se crea
  }

  try {
    const image = nativeImage.createFromBuffer(Buffer.from(data))
    if (image.isEmpty()) return undefined

    const { width } = image.getSize()
    const final = width > MAX_SIZE ? image.resize({ width: MAX_SIZE, quality: 'better' }) : image

    await fs.mkdir(getCoversDir(), { recursive: true })
    await fs.writeFile(target, final.toJPEG(88))
    return name
  } catch {
    return undefined
  }
}

/** Guarda una carátula (sin repetir las idénticas) y devuelve el nombre del archivo. */
export function saveCover(data: Uint8Array): Promise<string | undefined> {
  const hash = createHash('sha1').update(data).digest('hex').slice(0, 16)
  const name = `${hash}.jpg`

  let job = inflight.get(name)
  if (!job) {
    job = writeCover(name, data).finally(() => inflight.delete(name))
    inflight.set(name, job)
  }
  return job
}

/** Borra las carátulas que ya no usa ninguna canción. */
export async function pruneCovers(inUse: Set<string>): Promise<void> {
  let names: string[]
  try {
    names = await fs.readdir(getCoversDir())
  } catch {
    return
  }

  await Promise.all(
    names
      .filter((name) => name.endsWith('.jpg') && !inUse.has(name))
      .map((name) => fs.unlink(join(getCoversDir(), name)).catch(() => undefined))
  )
}
