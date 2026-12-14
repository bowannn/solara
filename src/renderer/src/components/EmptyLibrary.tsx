import { FolderPlus, Music2 } from 'lucide-react'
import { Button } from '@renderer/components/ui/Button'
import { useLibraryStore } from '@renderer/store/libraryStore'

interface EmptyLibraryProps {
  title?: string
  description?: string
}

/** Se muestra cuando todavía no hay canciones: invita a añadir la primera carpeta. */
export function EmptyLibrary({
  title = 'Tu biblioteca está vacía',
  description = 'Elige la carpeta donde guardas tu música y Solara leerá tus canciones, álbumes y carátulas.'
}: EmptyLibraryProps): React.JSX.Element {
  const addFolders = useLibraryStore((state) => state.addFolders)
  const status = useLibraryStore((state) => state.status)
  const hasFolders = useLibraryStore((state) => state.folders.length > 0)

  return (
    <div className="flex h-full min-h-[420px] flex-col items-center justify-center px-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-elevated text-accent">
        <Music2 className="h-7 w-7" />
      </div>
      <h1 className="mt-6 text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">
        {hasFolders
          ? 'No encontramos canciones en tus carpetas. Revisa que contengan archivos MP3, FLAC, M4A u otros formatos de audio.'
          : description}
      </p>
      <Button
        className="mt-6"
        size="lg"
        icon={<FolderPlus className="h-4 w-4" />}
        disabled={status === 'scanning'}
        onClick={() => void addFolders()}
      >
        Añadir carpeta de música
      </Button>
    </div>
  )
}
