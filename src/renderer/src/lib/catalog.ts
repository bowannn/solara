import { UNKNOWN_ALBUM, UNKNOWN_ARTIST } from '@shared/constants'
import type { Track } from '@shared/types'

/** Un álbum: todas las canciones que comparten artista del álbum y título. */
export interface Album {
  key: string
  title: string
  artist: string
  year?: number
  coverFile?: string
  /** Tono (0-360) del degradado cuando el álbum no tiene carátula */
  hue: number
  tracks: Track[]
  duration: number
  /** Cuándo entró el álbum más reciente a la biblioteca */
  addedAt: number
}

export interface Artist {
  name: string
  albums: Album[]
  trackCount: number
  coverFile?: string
  hue: number
}

const collator = new Intl.Collator('es', { sensitivity: 'base', numeric: true })

function isUnknown(text: string): boolean {
  return text === UNKNOWN_ARTIST || text === UNKNOWN_ALBUM
}

/** Orden alfabético en español; "Artista/Álbum desconocido" siempre queda al final. */
export function compareText(a: string, b: string): number {
  const aUnknown = isUnknown(a)
  const bUnknown = isUnknown(b)
  if (aUnknown !== bUnknown) return aUnknown ? 1 : -1
  return collator.compare(a, b)
}

/** Texto -> número estable entre 0 y 359 (para colorear carátulas de relleno). */
export function hueFor(text: string): number {
  let hash = 0
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0
  return hash % 360
}

export function compareByAlbumOrder(a: Track, b: Track): number {
  return (
    (a.discNo ?? 1) - (b.discNo ?? 1) ||
    (a.trackNo ?? 9999) - (b.trackNo ?? 9999) ||
    compareText(a.title, b.title)
  )
}

/** Agrupa las canciones en álbumes y los álbumes en artistas. */
export function buildCatalog(tracks: Track[]): { albums: Album[]; artists: Artist[] } {
  const albumMap = new Map<string, Album>()

  for (const track of tracks) {
    const key = `${track.albumArtist}\u0000${track.album}`
    let album = albumMap.get(key)
    if (!album) {
      album = {
        key,
        title: track.album,
        artist: track.albumArtist,
        year: track.year,
        coverFile: track.coverFile,
        hue: hueFor(key),
        tracks: [],
        duration: 0,
        addedAt: 0
      }
      albumMap.set(key, album)
    }

    album.tracks.push(track)
    album.duration += track.duration
    if (!album.coverFile && track.coverFile) album.coverFile = track.coverFile
    if (!album.year && track.year) album.year = track.year
    if (track.addedAt > album.addedAt) album.addedAt = track.addedAt
  }

  const albums = [...albumMap.values()]
  for (const album of albums) album.tracks.sort(compareByAlbumOrder)
  albums.sort((a, b) => compareText(a.title, b.title) || compareText(a.artist, b.artist))

  const artistMap = new Map<string, Artist>()
  for (const album of albums) {
    let artist = artistMap.get(album.artist)
    if (!artist) {
      artist = {
        name: album.artist,
        albums: [],
        trackCount: 0,
        coverFile: album.coverFile,
        hue: hueFor(album.artist)
      }
      artistMap.set(album.artist, artist)
    }
    artist.albums.push(album)
    artist.trackCount += album.tracks.length
    if (!artist.coverFile && album.coverFile) artist.coverFile = album.coverFile
  }

  const artists = [...artistMap.values()].sort((a, b) => compareText(a.name, b.name))
  return { albums, artists }
}
