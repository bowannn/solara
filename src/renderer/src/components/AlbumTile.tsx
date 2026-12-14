import { Cover } from '@renderer/components/ui/Cover'
import type { Album } from '@renderer/lib/catalog'
import { coverUrl } from '@renderer/lib/cover'
import { useNavStore } from '@renderer/store/navStore'

interface AlbumTileProps {
  album: Album
  /** Texto bajo el título; por defecto "año · artista" */
  subtitle?: string
}

export function AlbumTile({ album, subtitle }: AlbumTileProps): React.JSX.Element {
  const openAlbum = useNavStore((state) => state.openAlbum)

  return (
    <button
      onClick={() => openAlbum(album.key)}
      className="rounded-xl bg-elevated/50 p-3 text-left transition-colors hover:bg-elevated"
    >
      <Cover src={coverUrl(album.coverFile)} hue={album.hue} className="aspect-square w-full" />
      <p className="mt-3 truncate text-sm font-semibold">{album.title}</p>
      <p className="truncate text-xs text-muted">
        {subtitle ?? [album.year, album.artist].filter(Boolean).join(' · ')}
      </p>
    </button>
  )
}
