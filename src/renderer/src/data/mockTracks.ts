export interface Track {
  id: string
  title: string
  artist: string
  album: string
  /** Duración en segundos */
  duration: number
  /** Tono (0-360) con el que se pinta la carátula de relleno */
  hue: number
}

/**
 * Canciones de ejemplo para construir la interfaz.
 * En la semana 2 se reemplazan por los archivos reales de tu biblioteca.
 */
export const MOCK_TRACKS: Track[] = [
  {
    id: 't01',
    title: 'Amanecer Eléctrico',
    artist: 'Marea Alta',
    album: 'Cordillera',
    duration: 214,
    hue: 178
  },
  {
    id: 't02',
    title: 'Cobalto',
    artist: 'Nocturna',
    album: 'Horas Azules',
    duration: 187,
    hue: 215
  },
  {
    id: 't03',
    title: 'Luces de Neón',
    artist: 'Distrito 9',
    album: 'Autopista',
    duration: 241,
    hue: 290
  },
  {
    id: 't04',
    title: 'Rumbo Sur',
    artist: 'Marea Alta',
    album: 'Cordillera',
    duration: 198,
    hue: 24
  },
  {
    id: 't05',
    title: 'Vidrio y Humo',
    artist: 'Pálido Verano',
    album: 'Estática',
    duration: 223,
    hue: 340
  },
  {
    id: 't06',
    title: 'Lento Final',
    artist: 'Nocturna',
    album: 'Horas Azules',
    duration: 265,
    hue: 250
  },
  {
    id: 't07',
    title: 'Eco en la Montaña',
    artist: 'Valle Largo',
    album: 'Altiplano',
    duration: 232,
    hue: 140
  },
  {
    id: 't08',
    title: 'Marfil',
    artist: 'Pálido Verano',
    album: 'Estática',
    duration: 176,
    hue: 48
  },
  {
    id: 't09',
    title: 'Órbita Baja',
    artist: 'Distrito 9',
    album: 'Autopista',
    duration: 209,
    hue: 195
  },
  {
    id: 't10',
    title: 'Tormenta de Arena',
    artist: 'Valle Largo',
    album: 'Altiplano',
    duration: 254,
    hue: 12
  },
  {
    id: 't11',
    title: 'Sin Prisa',
    artist: 'Casa Lumen',
    album: 'Domingo',
    duration: 191,
    hue: 100
  },
  {
    id: 't12',
    title: 'Último Tren',
    artist: 'Casa Lumen',
    album: 'Domingo',
    duration: 228,
    hue: 320
  }
]
