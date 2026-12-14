import { useMemo } from 'react'
import { AlbumTile } from '@renderer/components/AlbumTile'
import { ArtistTile } from '@renderer/components/ArtistTile'
import { DetailHeader } from '@renderer/components/DetailHeader'
import { EmptyLibrary } from '@renderer/components/EmptyLibrary'
import { TrackList } from '@renderer/components/TrackList'
import { formatTotal, plural } from '@renderer/lib/format'
import { useLibraryStore } from '@renderer/store/libraryStore'
import { useNavStore } from '@renderer/store/navStore'

function ArtistDetail({ name }: { name: string }): React.JSX.Element {
  const artist = useLibraryStore((state) => state.artists.find((a) => a.name === name))
  const back = useNavStore((state) => state.back)

  // Todas las canciones del artista, en el orden de sus álbumes.
  const tracks = useMemo(() => artist?.albums.flatMap((album) => album.tracks) ?? [], [artist])

  if (!artist) {
    queueMicrotask(back)
    return <div />
  }

  const duration = tracks.reduce((total, track) => total + track.duration, 0)

  return (
    <div className="mx-auto max-w-[1400px] px-8 pt-6 pb-8">
      <DetailHeader
        kind="Artista"
        title={artist.name}
        coverFile={artist.coverFile}
        hue={artist.hue}
        round
        tracks={tracks}
        meta={`${plural(artist.albums.length, 'álbum', 'álbumes')} · ${plural(
          tracks.length,
          'canción',
          'canciones'
        )} · ${formatTotal(duration)}`}
      />

      <h2 className="mt-12 mb-4 text-xl font-bold tracking-tight">Álbumes</h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(172px,1fr))] gap-4">
        {artist.albums.map((album) => (
          <AlbumTile
            key={album.key}
            album={album}
            subtitle={`${album.year ? `${album.year} · ` : ''}${plural(album.tracks.length, 'canción', 'canciones')}`}
          />
        ))}
      </div>

      <h2 className="mt-12 mb-4 text-xl font-bold tracking-tight">Canciones</h2>
      <TrackList tracks={tracks} />
    </div>
  )
}

export function ArtistsView({
  detail
}: {
  detail: { type: 'artist'; name: string } | null
}): React.JSX.Element {
  const artists = useLibraryStore((state) => state.artists)
  const status = useLibraryStore((state) => state.status)

  if (detail) return <ArtistDetail name={detail.name} />
  if (status !== 'loading' && artists.length === 0) return <EmptyLibrary />

  return (
    <div className="mx-auto max-w-[1400px] px-8 pt-10 pb-8">
      <h1 className="text-3xl font-bold tracking-tight">Artistas</h1>
      <p className="mt-1 text-sm text-muted">{plural(artists.length, 'artista', 'artistas')}</p>

      <div className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(172px,1fr))] gap-4">
        {artists.map((artist) => (
          <ArtistTile key={artist.name} artist={artist} />
        ))}
      </div>
    </div>
  )
}
