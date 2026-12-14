import { cn } from '@renderer/lib/cn'

/** Columnas de la lista de canciones: se comparten con la cabecera para que queden alineadas. */
export function trackGrid(showAlbum: boolean): string {
  return cn(
    'grid items-center gap-4',
    showAlbum
      ? 'grid-cols-[40px_minmax(0,1.4fr)_minmax(0,1fr)_56px]'
      : 'grid-cols-[40px_minmax(0,1fr)_56px]'
  )
}
