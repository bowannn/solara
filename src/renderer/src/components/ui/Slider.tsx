import type { CSSProperties } from 'react'
import { cn } from '@renderer/lib/cn'

interface SliderProps {
  value: number
  max: number
  step?: number
  /** Texto accesible, por ejemplo "Progreso" o "Volumen" */
  label: string
  onChange: (value: number) => void
  className?: string
}

/** Barra deslizante nativa (accesible con teclado) con el estilo de Solara. */
export function Slider({
  value,
  max,
  step = 1,
  label,
  onChange,
  className
}: SliderProps): React.JSX.Element {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0

  return (
    <input
      type="range"
      className={cn('slider', className)}
      min={0}
      max={max}
      step={step}
      value={value}
      aria-label={label}
      onChange={(event) => onChange(Number(event.target.value))}
      style={{ '--fill': `${percent}%` } as CSSProperties}
    />
  )
}
