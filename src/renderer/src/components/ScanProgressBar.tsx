import { useLibraryStore } from '@renderer/store/libraryStore'

/** Barra con el avance del escaneo de la biblioteca. */
export function ScanProgressBar(): React.JSX.Element | null {
  const status = useLibraryStore((state) => state.status)
  const progress = useLibraryStore((state) => state.progress)

  if (status !== 'scanning') return null

  const reading = progress?.phase === 'reading' && progress.total > 0
  const percent = reading && progress ? Math.round((progress.done / progress.total) * 100) : 0

  const label = reading
    ? `Leyendo canciones… ${progress?.done.toLocaleString('es')} de ${progress?.total.toLocaleString('es')}`
    : 'Buscando canciones…'

  return (
    <div role="status" aria-live="polite">
      <p className="text-xs text-muted">{label}</p>
      <div className="mt-2 h-1 overflow-hidden rounded-full bg-track">
        <div
          className={
            reading ? 'h-full bg-accent transition-[width]' : 'h-full w-1/3 animate-pulse bg-accent'
          }
          style={reading ? { width: `${percent}%` } : undefined}
        />
      </div>
    </div>
  )
}
