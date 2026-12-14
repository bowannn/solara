import { AlbumTile } from '@renderer/components/AlbumTile'
import { DetailHeader } from '@renderer/components/DetailHeader'
import { EmptyLibrary } from '@renderer/components/EmptyLibrary'
import { TrackList } from '@renderer/components/TrackList'
import { formatTotal, plural } from '@renderer/lib/format'
import { useLibraryStore } from '@renderer/store/libraryStore'
import { useNavStore } from '@renderer/store/navStore'

function AlbumDetail({ albumKey }: { albumKey: string }): React.JSX.Element {
  const album = useLibraryStore((state) => state.albums.find((a) => a.key === albumKey))
  const openArtist = useNavStore((state) => state.openArtist)
  const back = useNavStore((state) => state.back)

  if (!album) {
    // El álbum ya no existe (por ejemplo, se quitó la carpeta): se vuelve a la lista.
    queueMicrotask(back)
    return <div />
  }

  return (
    <div className="mx-auto max-w-[1400px] px-8 pt-6 pb-8">
      <DetailHeader
        kind="Álbum"
        title={album.title}
        coverFile={album.coverFile}
        hue={album.hue}
        tracks={album.tracks}
        meta={
          <>
            <button
              onClick={() => openArtist(album.artist)}
              className="font-semibold text-text hover:underline"
            >
              {album.artist}
            </button>
            {album.year ? ` · ${album.year}` : ''}
            {` · ${plural(album.tracks.length, 'canción', 'canciones')}, ${formatTotal(album.duration)}`}
          </>
        }
      />
      <div className="mt-10">
        <TrackList tracks={album.tracks} showAlbum={false} showCover={false} />
      </div>
    </div>
  )
}

export function AlbumsView({
  detail
}: {
  detail: { type: 'album'; key: string } | null
}): React.JSX.Element {
  const albums = useLibraryStore((state) => state.albums)
  const status = useLibraryStore((state) => state.status)

  if (detail) return <AlbumDetail albumKey={detail.key} />
  if (status !== 'loading' && albums.length === 0) return <EmptyLibrary />

  return (
    <div className="mx-auto max-w-[1400px] px-8 pt-10 pb-8">
      <h1 className="text-3xl font-bold tracking-tight">Álbumes</h1>
      <p className="mt-1 text-sm text-muted">{plural(albums.length, 'álbum', 'álbumes')}</p>

      <div className="mt-8 grid grid-cols-[repeat(auto-fill,minmax(172px,1fr))] gap-4">
        {albums.map((album) => (
          <AlbumTile key={album.key} album={album} />
        ))}
      </div>
    </div>
  )
}
