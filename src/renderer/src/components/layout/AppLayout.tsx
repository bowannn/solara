import { useEffect, useRef } from 'react'
import { ListMusic, Search } from 'lucide-react'
import { PlayerBar } from '@renderer/components/layout/PlayerBar'
import { Sidebar } from '@renderer/components/layout/Sidebar'
import { useNavStore, type Detail, type ViewId } from '@renderer/store/navStore'
import { AlbumsView } from '@renderer/views/AlbumsView'
import { ArtistsView } from '@renderer/views/ArtistsView'
import { HomeView } from '@renderer/views/HomeView'
import { PlaceholderView } from '@renderer/views/PlaceholderView'
import { SettingsView } from '@renderer/views/SettingsView'
import { SongsView } from '@renderer/views/SongsView'

function renderView(view: ViewId, detail: Detail): React.JSX.Element {
  switch (view) {
    case 'home':
      return <HomeView />
    case 'songs':
      return <SongsView />
    case 'albums':
      return <AlbumsView detail={detail?.type === 'album' ? detail : null} />
    case 'artists':
      return <ArtistsView detail={detail?.type === 'artist' ? detail : null} />
    case 'settings':
      return <SettingsView />
    case 'search':
      return (
        <PlaceholderView
          icon={Search}
          title="Buscar"
          description="Encuentra canciones, álbumes y artistas de tu biblioteca al instante."
          version="v0.5.0"
        />
      )
    case 'playlists':
      return (
        <PlaceholderView
          icon={ListMusic}
          title="Playlists"
          description="Crea y organiza tus propias listas de reproducción."
          version="v0.5.0"
        />
      )
  }
}

export function AppLayout(): React.JSX.Element {
  const view = useNavStore((state) => state.view)
  const detail = useNavStore((state) => state.detail)
  const scrollRef = useRef<HTMLElement>(null)

  // Al cambiar de pantalla, vuelve arriba del todo.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 })
  }, [view, detail])

  return (
    <div className="grid h-full grid-cols-[248px_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_88px] gap-2 p-2">
      <Sidebar />
      <main ref={scrollRef} className="min-h-0 overflow-y-auto rounded-xl bg-surface">
        {renderView(view, detail)}
      </main>
      <div className="col-span-2 grid">
        <PlayerBar />
      </div>
    </div>
  )
}
