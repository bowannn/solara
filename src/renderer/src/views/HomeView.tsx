import { useMemo } from 'react'
import { AlertTriangle, Shuffle } from 'lucide-react'
import { AlbumTile } from '@renderer/components/AlbumTile'
import { ArtistTile } from '@renderer/components/ArtistTile'
import { EmptyLibrary } from '@renderer/components/EmptyLibrary'
import { Button } from '@renderer/components/ui/Button'
import { compareText } from '@renderer/lib/catalog'
import { greeting, plural } from '@renderer/lib/format'
import { useLibraryStore } from '@renderer/store/libraryStore'
import { usePlayerStore } from '@renderer/store/playerStore'

export function HomeView(): React.JSX.Element {
  const status = useLibraryStore((state) => state.status)
  const tracks = useLibraryStore((state) => state.tracks)
  const albums = useLibraryStore((state) => state.albums)
  const artists = useLibraryStore((state) => state.artists)
  const folders = useLibraryStore((state) => state.folders)
  const playQueue = usePlayerStore((state) => state.playQueue)

  const recentAlbums = useMemo(
    () =>
      [...albums]
        .sort((a, b) => b.addedAt - a.addedAt || compareText(a.title, b.title))
        .slice(0, 12),
    [albums]
  )
  const topArtists = useMemo(
    () => [...artists].sort((a, b) => b.trackCount - a.trackCount).slice(0, 8),
    [artists]
  )

  if (status === 'loading') return <div />
  if (tracks.length === 0) return <EmptyLibrary title="Bienvenido a Solara" />

  const missing = folders.filter((folder) => folder.missing)

  return (
    <div className="bg-linear-to-b from-accent/10 to-transparent to-40%">
      <div className="mx-auto max-w-[1400px] px-8 pt-10 pb-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{greeting(new Date())}</h1>
            <p className="mt-1 text-sm text-muted">
              {plural(tracks.length, 'canción', 'canciones')} ·{' '}
              {plural(albums.length, 'álbum', 'álbumes')} ·{' '}
              {plural(artists.length, 'artista', 'artistas')}
            </p>
          </div>
          <Button
            size="lg"
            icon={<Shuffle className="h-4 w-4" />}
            onClick={() =>
              playQueue(tracks, Math.floor(Math.random() * tracks.length), { shuffle: true })
            }
          >
            Reproducir aleatorio
          </Button>
        </div>

        {missing.length > 0 && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-ui border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200"
          >
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              {missing.length === 1
                ? 'Una de tus carpetas no está disponible'
                : `${missing.length} de tus carpetas no están disponibles`}
              . Si es un disco externo, conéctalo de nuevo. Mientras tanto, sus canciones siguen en
              tu biblioteca.
            </p>
          </div>
        )}

        <h2 className="mt-10 mb-4 text-xl font-bold tracking-tight">Añadido recientemente</h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(172px,1fr))] gap-4">
          {recentAlbums.map((album) => (
            <AlbumTile key={album.key} album={album} />
          ))}
        </div>

        <h2 className="mt-12 mb-4 text-xl font-bold tracking-tight">Tus artistas</h2>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(172px,1fr))] gap-4">
          {topArtists.map((artist) => (
            <ArtistTile key={artist.name} artist={artist} />
          ))}
        </div>
      </div>
    </div>
  )
}
