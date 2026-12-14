import { useMemo } from 'react'
import { FolderCheck, FolderPlus, FolderX, RefreshCw, Trash2 } from 'lucide-react'
import { ScanProgressBar } from '@renderer/components/ScanProgressBar'
import { Button } from '@renderer/components/ui/Button'
import { IconButton } from '@renderer/components/ui/IconButton'
import { formatTotal, plural } from '@renderer/lib/format'
import { useLibraryStore } from '@renderer/store/libraryStore'

function Stat({ label, value }: { label: string; value: string }): React.JSX.Element {
  return (
    <div className="rounded-ui bg-elevated/60 p-4">
      <p className="text-2xl font-bold tracking-tight tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted">{label}</p>
    </div>
  )
}

export function SettingsView(): React.JSX.Element {
  const folders = useLibraryStore((state) => state.folders)
  const tracks = useLibraryStore((state) => state.tracks)
  const albums = useLibraryStore((state) => state.albums)
  const artists = useLibraryStore((state) => state.artists)
  const scannedAt = useLibraryStore((state) => state.scannedAt)
  const status = useLibraryStore((state) => state.status)
  const lastScan = useLibraryStore((state) => state.lastScan)
  const error = useLibraryStore((state) => state.error)
  const addFolders = useLibraryStore((state) => state.addFolders)
  const removeFolder = useLibraryStore((state) => state.removeFolder)
  const rescan = useLibraryStore((state) => state.rescan)

  const totalDuration = useMemo(
    () => tracks.reduce((total, track) => total + track.duration, 0),
    [tracks]
  )
  const scanning = status === 'scanning'

  return (
    <div className="mx-auto max-w-[900px] px-8 pt-10 pb-8">
      <h1 className="text-3xl font-bold tracking-tight">Ajustes</h1>

      <section className="mt-10" aria-labelledby="library-title">
        <h2 id="library-title" className="text-xl font-bold tracking-tight">
          Biblioteca
        </h2>
        <p className="mt-1 text-sm text-muted">
          Solara busca música en estas carpetas y en todas sus subcarpetas (MP3, FLAC, M4A, OGG, WAV
          y más).
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Button
            icon={<FolderPlus className="h-4 w-4" />}
            disabled={scanning}
            onClick={() => void addFolders()}
          >
            Añadir carpeta
          </Button>
          <Button
            variant="secondary"
            icon={<RefreshCw className={scanning ? 'h-4 w-4 animate-spin' : 'h-4 w-4'} />}
            disabled={scanning || folders.length === 0}
            onClick={() => void rescan()}
          >
            Volver a escanear
          </Button>
        </div>

        <div className="mt-5 empty:hidden">
          <ScanProgressBar />
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-ui bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </p>
        )}

        {lastScan && !scanning && (
          <p className="mt-4 text-sm text-muted">
            Último escaneo: {plural(lastScan.added, 'canción nueva', 'canciones nuevas')},{' '}
            {plural(lastScan.removed, 'eliminada', 'eliminadas')}
            {lastScan.failed > 0
              ? `, ${plural(lastScan.failed, 'archivo', 'archivos')} sin etiquetas legibles`
              : ''}
            .
            {lastScan.skippedFolders.length > 0 &&
              ' Alguna carpeta se ignoró porque ya estaba incluida en otra.'}
          </p>
        )}

        {folders.length === 0 ? (
          <p className="mt-6 rounded-ui border border-dashed border-border p-6 text-center text-sm text-muted">
            Todavía no has añadido ninguna carpeta.
          </p>
        ) : (
          <ul className="mt-6 flex flex-col gap-2">
            {folders.map((folder) => (
              <li
                key={folder.path}
                className="flex items-center gap-3 rounded-ui bg-elevated/60 py-2 pr-2 pl-4"
              >
                {folder.missing ? (
                  <FolderX className="h-5 w-5 shrink-0 text-amber-300" />
                ) : (
                  <FolderCheck className="h-5 w-5 shrink-0 text-accent" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium" title={folder.path}>
                    {folder.path}
                  </p>
                  <p className="text-xs text-muted">
                    {folder.missing
                      ? 'No disponible: conecta el disco o revisa la ruta'
                      : plural(
                          tracks.filter((track) => track.folder === folder.path).length,
                          'canción',
                          'canciones'
                        )}
                  </p>
                </div>
                <IconButton
                  label="Quitar carpeta de la biblioteca"
                  size="sm"
                  disabled={scanning}
                  onClick={() => void removeFolder(folder.path)}
                >
                  <Trash2 className="h-4 w-4" />
                </IconButton>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-3 text-xs text-faint">
          Quitar una carpeta solo la saca de Solara. Tus archivos no se borran.
        </p>

        {tracks.length > 0 && (
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label="Canciones" value={tracks.length.toLocaleString('es')} />
            <Stat label="Álbumes" value={albums.length.toLocaleString('es')} />
            <Stat label="Artistas" value={artists.length.toLocaleString('es')} />
            <Stat label="Duración total" value={formatTotal(totalDuration)} />
          </div>
        )}

        {scannedAt && (
          <p className="mt-3 text-xs text-faint">
            Biblioteca actualizada el {new Date(scannedAt).toLocaleString('es')}
          </p>
        )}
      </section>

      <section className="mt-14" aria-labelledby="about-title">
        <h2 id="about-title" className="text-xl font-bold tracking-tight">
          Acerca de Solara
        </h2>
        <p className="mt-2 text-sm text-muted">
          Versión {__APP_VERSION__} ·{' '}
          <a
            href="https://github.com/bowannn/solara"
            target="_blank"
            rel="noreferrer"
            className="text-accent hover:underline"
          >
            Código en GitHub
          </a>
        </p>
      </section>
    </div>
  )
}
