# Solara

Reproductor de música de escritorio con una interfaz oscura y minimalista, inspirada en la esencia de Spotify y la sobriedad de Tidal.

Es la versión renovada de un proyecto que hice en tercer semestre con NetBeans: la misma idea, pero rehecha desde cero con tecnologías modernas.

## Qué puede hacer hoy (v0.2.0)

- Escanear tus carpetas de música y leer etiquetas y carátulas (MP3, FLAC, M4A, OGG, WAV y más).
- Explorar tu biblioteca por canciones, álbumes y artistas.
- Guardar la biblioteca para abrir la app al instante.
- El audio todavía es simulado: el sonido real llega en la v0.3.0.

## Tecnologías

- [Electron](https://www.electronjs.org/) + [electron-vite](https://electron-vite.org/)
- [React](https://react.dev/) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [Zustand](https://zustand.docs.pmnd.rs/) para el estado
- [music-metadata](https://github.com/Borewit/music-metadata) para leer etiquetas y carátulas
- [Lucide](https://lucide.dev/) para los íconos

## Cómo ejecutarlo

Necesitas Node.js 22 o superior.

```bash
npm install
npm run dev
```

## Comandos útiles

| Comando             | Qué hace                                   |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Abre la app en modo desarrollo             |
| `npm run typecheck` | Revisa los tipos de TypeScript             |
| `npm run lint`      | Revisa el estilo del código                |
| `npm run build:win` | Genera el instalador de Windows en `dist/` |

## Estructura

```
src/
├── main/           Proceso principal de Electron
│   └── library/    Escáner, carátulas, almacenamiento y comunicación con la interfaz
├── preload/        Puente seguro entre Electron y la interfaz
├── shared/         Tipos y constantes compartidos
└── renderer/       Interfaz en React
    └── src/
        ├── components/   Piezas de la interfaz (layout, ui)
        ├── views/        Pantallas (Inicio, Canciones, Álbumes, Artistas, Ajustes...)
        ├── store/        Estado global con Zustand
        ├── hooks/        Hooks reutilizables
        ├── lib/          Funciones auxiliares
        └── styles/       Sistema de diseño (colores y tipografía)
```

## Dónde guarda sus datos

Solara guarda la biblioteca (`library.json`) y las carátulas reducidas (`covers/`) en la carpeta de datos de la aplicación (en Windows, `%APPDATA%\solara`). Tus archivos de música nunca se modifican ni se mueven.

## Hoja de ruta

- [x] **v0.1.0** · Base del proyecto, sistema de diseño y layout
- [x] **v0.2.0** · Biblioteca local: escaneo de carpetas, metadatos y carátulas, e icono propio
- [ ] **v0.3.0** · Audio real, cola y atajos de teclado, y actualización con un clic
- [ ] **v0.4.0** · Temas (negro puro y blanco perla), color de acento y modo de bajos recursos
- [ ] **v0.5.0** · Playlists, búsqueda, persistencia y organización de playlists y mixes
- [ ] **v0.6.0** · Novedades en Inicio, selector de iconos y temas personalizados
- [ ] **v1.0.0** · Pulido general
- [ ] Después · Versión web y conexión con Spotify y Tidal

## Lanzar una versión

```bash
npm version 0.3.0 --no-git-tag-version
git add .
git commit -m "feat: audio real (v0.3.0)"
git push
git tag v0.3.0
git push origin v0.3.0
```

GitHub Actions compila el instalador y lo publica en la pestaña **Releases**.
