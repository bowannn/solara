import { useMemo, useState } from 'react'
import { EmptyLibrary } from '@renderer/components/EmptyLibrary'
import { TrackList } from '@renderer/components/TrackList'
import { cn } from '@renderer/lib/cn'
import { compareByAlbumOrder, compareText } from '@renderer/lib/catalog'
import { plural } from '@renderer/lib/format'
import { useLibraryStore } from '@renderer/store/libraryStore'

type SortKey = 'title' | 'artist' | 'album' | 'recent'

const SORTS: Array<{ key: SortKey; label: string }> = [
  { key: 'title', label: 'Título' },
  { key: 'artist', label: 'Artista' },
  { key: 'album', label: 'Álbum' },
  { key: 'recent', label: 'Recientes' }
]

export function SongsView(): React.JSX.Element {
  const tracks = useLibraryStore((state) => state.tracks)
  const status = useLibraryStore((state) => state.status)
  const [sort, setSort] = useState<SortKey>('title')

  const sorted = useMemo(() => {
    const list = [...tracks]
    switch (sort) {
      case 'title':
        return list.sort((a, b) => compareText(a.title, b.title) || compareText(a.artist, b.artist))
      case 'artist':
        return list.sort(
          (a, b) =>
            compareText(a.artist, b.artist) ||
            compareText(a.album, b.album) ||
            compareByAlbumOrder(a, b)
        )
      case 'album':
        return list.sort((a, b) => compareText(a.album, b.album) || compareByAlbumOrder(a, b))
      case 'recent':
        return list.sort((a, b) => b.addedAt - a.addedAt || compareText(a.title, b.title))
    }
  }, [tracks, sort])

  if (status !== 'loading' && tracks.length === 0) return <EmptyLibrary />

  return (
    <div className="mx-auto max-w-[1400px] px-8 pt-10 pb-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Canciones</h1>
          <p className="mt-1 text-sm text-muted">{plural(tracks.length, 'canción', 'canciones')}</p>
        </div>

        <div role="group" aria-label="Ordenar por" className="flex items-center gap-1 text-sm">
          <span className="mr-2 text-xs text-faint">Ordenar por</span>
          {SORTS.map((option) => (
            <button
              key={option.key}
              onClick={() => setSort(option.key)}
              aria-pressed={sort === option.key}
              className={cn(
                'h-8 rounded-full px-3 text-xs font-medium transition-colors',
                sort === option.key
                  ? 'bg-elevated text-text'
                  : 'text-muted hover:bg-elevated/60 hover:text-text'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <TrackList tracks={sorted} />
      </div>
    </div>
  )
}
