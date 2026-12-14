# Changelog

Todos los cambios importantes de Solara se anotan aquí.

## [0.2.0] - 2026-12-12

### Añadido

- **Biblioteca local**: elige una o varias carpetas con tu música y Solara las escanea con todas sus subcarpetas.
- Lectura de etiquetas (título, artista, artista del álbum, álbum, año, número de pista y disco, duración) de archivos MP3, FLAC, M4A, AAC, OGG, OPUS, WAV, WMA y AIFF.
- **Carátulas**: toma la imagen incrustada en cada archivo o, si no la tiene, el `cover.jpg` / `folder.jpg` de la carpeta. Se reducen a 600 px y no se repiten.
- Escaneo incremental: al volver a escanear solo se leen los archivos nuevos o modificados.
- La biblioteca se guarda en disco y se carga al instante al abrir la app.
- Pantallas con datos reales: **Inicio** (añadido recientemente y tus artistas), **Canciones** (con orden por título, artista, álbum o recientes), **Álbumes** y **Artistas**, cada una con su pantalla de detalle.
- Botones Reproducir y Aleatorio en álbumes, artistas e Inicio.
- **Ajustes** con la gestión de carpetas, estadísticas de la biblioteca y botón para volver a escanear.
- Barra de progreso del escaneo y aviso cuando una carpeta no está disponible (por ejemplo, un disco externo desconectado).
- **Icono propio** de Solara para la ventana, el instalador y los accesos directos.
- Solo se permite una ventana de Solara abierta a la vez, para no corromper la biblioteca.

### Cambiado

- Las canciones sin artista o álbum aparecen al final de las listas.
- Se eliminaron las canciones de ejemplo: ahora todo sale de tu música.

### Nota

- El audio todavía es simulado (la canción avanza pero no suena). El sonido real llega en la v0.3.0.

## [0.1.0] - 2026-12-11

### Añadido

- Proyecto base con Electron, React y TypeScript.
- Sistema de diseño oscuro (colores, radios y tipografía Inter) con Tailwind CSS.
- Estructura de la aplicación: barra lateral, área de contenido y barra de reproducción.
- Componentes reutilizables: `Button`, `IconButton`, `Slider` y `Cover`.
- Vistas de Inicio y Canciones con datos de ejemplo.
- Reproductor simulado (play, pausa, anterior, siguiente, aleatorio, repetir, volumen y favoritos).
- Workflows de GitHub Actions para verificar el código y publicar releases.
