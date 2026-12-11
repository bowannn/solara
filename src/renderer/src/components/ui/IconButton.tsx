import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@renderer/lib/cn'

type Size = 'sm' | 'md' | 'lg'
type Variant = 'ghost' | 'accent'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Texto accesible (obligatorio: el botón no tiene texto visible) */
  label: string
  size?: Size
  variant?: Variant
  /** Para botones de tipo interruptor (aleatorio, repetir...) */
  active?: boolean
}

const SIZES: Record<Size, string> = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12'
}

export function IconButton({
  label,
  size = 'md',
  variant = 'ghost',
  active = false,
  className,
  children,
  ...props
}: IconButtonProps): React.JSX.Element {
  return (
    <button
      aria-label={label}
      title={label}
      aria-pressed={props.onClick && variant === 'ghost' ? active : undefined}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-full transition-colors',
        SIZES[size],
        variant === 'accent'
          ? 'bg-accent text-accent-ink hover:scale-105 hover:bg-accent-hover'
          : active
            ? 'text-accent hover:text-accent-hover'
            : 'text-muted hover:text-text',
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
