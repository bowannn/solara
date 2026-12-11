# Solara

Reproductor de música de escritorio con una interfaz oscura y minimalista, inspirada en la esencia de Spotify y la sobriedad de Tidal.

Es la versión renovada de un proyecto que hice en tercer semestre con NetBeans: la misma idea, pero rehecha desde cero con tecnologías modernas.

## Tecnologías

- [Electron](https://www.electronjs.org/) + [electron-vite](https://electron-vite.org/)
- [React](https://react.dev/) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [Zustand](https://zustand.docs.pmnd.rs/) para el estado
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
├── main/        Proceso principal de Electron (ventana, sistema de archivos)
├── preload/     Puente seguro entre Electron y la interfaz
└── renderer/    Interfaz en React
    └── src/
        ├── components/   Piezas de la interfaz (layout, ui)
        ├── views/        Pantallas (Inicio, Canciones...)
        ├── store/        Estado global con Zustand
        ├── hooks/        Hooks reutilizables
        ├── data/         Datos de ejemplo
        ├── lib/          Funciones auxiliares
        └── styles/       Sistema de diseño (colores y tipografía)
```

## Hoja de ruta

- [x] **v0.1.0** · Base del proyecto, sistema de diseño y layout
- [ ] **v0.2.0** · Biblioteca local: escaneo de carpetas, metadatos y carátulas
- [ ] **v0.3.0** · Motor de reproducción real, cola y atajos de teclado
- [ ] **v0.4.0** · Playlists, favoritos, búsqueda y persistencia
- [ ] **v1.0.0** · Pulido, instalador y autoactualización
- [ ] **v1.1.0** · Versión web
- [ ] **v1.2.0** · Integración con una API de streaming

## Lanzar una versión

```bash
npm pkg set version=0.2.0
git add .
git commit -m "chore: versión 0.2.0"
git tag v0.2.0
git push
git push --tags
```

GitHub Actions compila el instalador y lo publica en la pestaña **Releases**.
