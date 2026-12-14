import type { LucideIcon } from 'lucide-react'

interface PlaceholderViewProps {
  icon: LucideIcon
  title: string
  description: string
  /** Versión del plan en la que se construye esta pantalla, por ejemplo "v0.5.0" */
  version: string
}

/** Pantalla provisional para las secciones que aún no se construyen. */
export function PlaceholderView({
  icon: Icon,
  title,
  description,
  version
}: PlaceholderViewProps): React.JSX.Element {
  return (
    <div className="flex h-full min-h-[420px] flex-col items-center justify-center px-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-elevated text-accent">
        <Icon className="h-7 w-7" />
      </div>
      <h1 className="mt-6 text-2xl font-bold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-sm text-sm text-muted">{description}</p>
      <span className="mt-5 rounded-full border border-border px-3 py-1 text-xs text-faint">
        Próximamente · {version}
      </span>
    </div>
  )
}
