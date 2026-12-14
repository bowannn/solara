/** Convierte el nombre de una carátula guardada en la URL que entiende la interfaz. */
export function coverUrl(file: string | undefined): string | undefined {
  return file ? `solara://cover/${file}` : undefined
}
