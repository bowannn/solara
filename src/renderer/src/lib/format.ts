/** 214 -> "3:34" */
export function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds))
  const minutes = Math.floor(safe / 60)
  const seconds = safe % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

/** 4320 -> "1 h 12 min" */
export function formatTotal(totalSeconds: number): string {
  if (totalSeconds > 0 && totalSeconds < 60) return `${Math.round(totalSeconds)} s`
  const minutes = Math.max(0, Math.round(totalSeconds / 60))
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}

/** plural(1, 'canción', 'canciones') -> "1 canción" */
export function plural(count: number, one: string, many: string): string {
  return `${count.toLocaleString('es')} ${count === 1 ? one : many}`
}

/** Saludo según la hora local. */
export function greeting(date: Date): string {
  const hour = date.getHours()
  if (hour < 6) return 'Buenas noches'
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}
