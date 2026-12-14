import {
  Disc3,
  House,
  ListMusic,
  Mic,
  Music,
  Search,
  Settings,
  type LucideIcon
} from 'lucide-react'
import { ScanProgressBar } from '@renderer/components/ScanProgressBar'
import { cn } from '@renderer/lib/cn'
import { useNavStore, type ViewId } from '@renderer/store/navStore'

interface NavEntry {
  id: ViewId
  label: string
  icon: LucideIcon
}

const MAIN: NavEntry[] = [
  { id: 'home', label: 'Inicio', icon: House },
  { id: 'search', label: 'Buscar', icon: Search }
]

const LIBRARY: NavEntry[] = [
  { id: 'songs', label: 'Canciones', icon: Music },
  { id: 'albums', label: 'Álbumes', icon: Disc3 },
  { id: 'artists', label: 'Artistas', icon: Mic },
  { id: 'playlists', label: 'Playlists', icon: ListMusic }
]

function NavItem({ entry }: { entry: NavEntry }): React.JSX.Element {
  const view = useNavStore((state) => state.view)
  const navigate = useNavStore((state) => state.navigate)
  const isActive = view === entry.id
  const Icon = entry.icon

  return (
    <button
      onClick={() => navigate(entry.id)}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex h-10 w-full items-center gap-3 rounded-ui px-3 text-sm font-medium transition-colors',
        isActive ? 'bg-elevated text-text' : 'text-muted hover:bg-elevated/60 hover:text-text'
      )}
    >
      <Icon className={cn('h-[18px] w-[18px]', isActive && 'text-accent')} />
      {entry.label}
    </button>
  )
}

export function Sidebar(): React.JSX.Element {
  return (
    <nav className="flex min-h-0 flex-col rounded-xl bg-surface p-3" aria-label="Navegación">
      <div className="flex h-12 items-center gap-2.5 px-3">
        <span className="h-3 w-3 rounded-full bg-accent shadow-[0_0_14px_var(--color-accent)]" />
        <span className="text-lg font-bold tracking-tight">Solara</span>
      </div>

      <div className="mt-2 flex flex-col gap-1">
        {MAIN.map((entry) => (
          <NavItem key={entry.id} entry={entry} />
        ))}
      </div>

      <p className="mt-6 mb-2 px-3 text-xs font-semibold tracking-wider text-faint uppercase">
        Tu biblioteca
      </p>
      <div className="flex flex-col gap-1">
        {LIBRARY.map((entry) => (
          <NavItem key={entry.id} entry={entry} />
        ))}
      </div>

      <div className="mt-auto flex flex-col gap-3 pt-3">
        <div className="px-3 empty:hidden">
          <ScanProgressBar />
        </div>
        <NavItem entry={{ id: 'settings', label: 'Ajustes', icon: Settings }} />
      </div>
    </nav>
  )
}
