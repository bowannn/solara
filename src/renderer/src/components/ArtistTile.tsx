import { Cover } from '@renderer/components/ui/Cover'
import type { Artist } from '@renderer/lib/catalog'
import { coverUrl } from '@renderer/lib/cover'
import { plural } from '@renderer/lib/format'
import { useNavStore } from '@renderer/store/navStore'

export function ArtistTile({ artist }: { artist: Artist }): React.JSX.Element {
  const openArtist = useNavStore((state) => state.openArtist)

  return (
    <button
      onClick={() => openArtist(artist.name)}
      className="rounded-xl bg-elevated/50 p-3 text-left transition-colors hover:bg-elevated"
    >
      <Cover
        src={coverUrl(artist.coverFile)}
        hue={artist.hue}
        className="mx-auto aspect-square w-full rounded-full"
      />
      <p className="mt-3 truncate text-sm font-semibold">{artist.name}</p>
      <p className="truncate text-xs text-muted">
        {plural(artist.trackCount, 'canción', 'canciones')}
      </p>
    </button>
  )
}
