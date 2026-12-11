import { Music } from 'lucide-react'
import { cn } from '@renderer/lib/cn'

interface CoverProps {
  /** Tono (0-360) del degradado de relleno */
  hue: number
  /** Define el tamaño, por ejemplo "h-12 w-12" */
  className?: string
}

/**
 * Carátula de relleno. En la semana 2 mostrará la imagen real del archivo
 * y esto quedará como respaldo cuando una canción no tenga carátula.
 */
export function Cover({ hue, className }: CoverProps): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      className={cn('relative shrink-0 overflow-hidden rounded-lg', className)}
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 72% 48%), hsl(${(hue + 48) % 360} 62% 22%))`
      }}
    >
      <Music className="absolute inset-0 m-auto h-1/3 w-1/3 text-white/40" />
    </div>
  )
}
