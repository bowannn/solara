import { Disc3, ListMusic, Mic, Search, Settings } from 'lucide-react'
import { PlayerBar } from '@renderer/components/layout/PlayerBar'
import { Sidebar } from '@renderer/components/layout/Sidebar'
import { useNavStore, type ViewId } from '@renderer/store/navStore'
import { HomeView } from '@renderer/views/HomeView'
import { PlaceholderView } from '@renderer/views/PlaceholderView'
import { SongsView } from '@renderer/views/SongsView'

function renderView(view: ViewId): React.JSX.Element {
  switch (view) {
    case 'home':
      return <HomeView />
    case 'songs':
      return <SongsView />
    case 'search':
      return (
        <PlaceholderView
          icon={Search}
          title="Buscar"
          description="Encuentra canciones, álbumes y artistas de tu biblioteca al instante."
          week={4}
        />
      )
    case 'albums':
      return (
        <PlaceholderView
          icon={Disc3}
          title="Álbumes"
          description="Tu música agrupada por álbum, con su carátula."
          week={2}
        />
      )
    case 'artists':
      return (
        <PlaceholderView
          icon={Mic}
          title="Artistas"
          description="Explora tu biblioteca por artista."
          week={2}
        />
      )
    case 'playlists':
      return (
        <PlaceholderView
          icon={ListMusic}
          title="Playlists"
          description="Crea y organiza tus propias listas de reproducción."
          week={4}
        />
      )
    case 'settings':
      return (
        <PlaceholderView
          icon={Settings}
          title="Ajustes"
          description="Carpetas de música, apariencia y atajos de teclado."
          week={5}
        />
      )
  }
}

export function AppLayout(): React.JSX.Element {
  const view = useNavStore((state) => state.view)

  return (
    <div className="grid h-full grid-cols-[248px_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_88px] gap-2 p-2">
      <Sidebar />
      <main className="min-h-0 overflow-y-auto rounded-xl bg-surface">{renderView(view)}</main>
      <div className="col-span-2 grid">
        <PlayerBar />
      </div>
    </div>
  )
}
