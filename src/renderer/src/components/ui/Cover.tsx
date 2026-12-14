import { useState } from 'react'
import { Music } from 'lucide-react'
import { cn } from '@renderer/lib/cn'

interface CoverProps {
  /** URL de la carátula; si falta o no carga, se muestra un degradado */
  src?: string
  /** Tono (0-360) del degradado de relleno */
  hue: number
  /** Define el tamaño, por ejemplo "h-12 w-12" (y opcionalmente el redondeo) */
  className?: string
}

/** Carátula con respaldo: si la canción no trae imagen se pinta un degradado con su color. */
export function Cover({ src, hue, className }: CoverProps): React.JSX.Element {
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined)
  const showImage = src !== undefined && failedSrc !== src

  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative shrink-0 overflow-hidden bg-elevated',
        !className?.includes('rounded') && 'rounded-lg',
        className
      )}
      style={
        showImage
          ? undefined
          : {
              background: `linear-gradient(135deg, hsl(${hue} 72% 48%), hsl(${(hue + 48) % 360} 62% 22%))`
            }
      }
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          onError={() => setFailedSrc(src)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Music className="absolute inset-0 m-auto h-1/3 w-1/3 text-white/40" />
      )}
    </div>
  )
}
