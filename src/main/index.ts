import { app, shell, BrowserWindow, net, protocol } from 'electron'
import { basename, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { getCoversDir } from './library/covers'
import { registerLibraryIpc } from './library/ipc'

// El esquema solara:// sirve las carátulas guardadas en disco a la interfaz.
// Debe registrarse antes de que la app esté lista.
protocol.registerSchemesAsPrivileged([
  { scheme: 'solara', privileges: { standard: true, secure: true, supportFetchAPI: true } }
])

let mainWindow: BrowserWindow | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    show: false,
    autoHideMenuBar: true,
    title: 'Solara',
    // Mismo color que el fondo de la interfaz: evita el parpadeo blanco al abrir
    backgroundColor: '#0b0b0d',
    icon,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => mainWindow?.show())
  mainWindow.on('closed', () => {
    mainWindow = null
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR en desarrollo; en producción se carga el HTML compilado.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// Solo una ventana de Solara a la vez: dos instancias podrían pisarse al guardar la biblioteca.
if (!app.requestSingleInstanceLock()) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (!mainWindow) return
    if (mainWindow.isMinimized()) mainWindow.restore()
    mainWindow.focus()
  })

  app.whenReady().then(() => {
    electronApp.setAppUserModelId('com.bowan.solara')

    // solara://cover/<nombre>.jpg  ->  carátula guardada en la caché de la app
    protocol.handle('solara', (request) => {
      const url = new URL(request.url)
      const name = basename(decodeURIComponent(url.pathname))

      if (url.hostname !== 'cover' || !/^[a-f0-9]{16}\.jpg$/.test(name)) {
        return new Response('No encontrado', { status: 404 })
      }
      return net.fetch(pathToFileURL(join(getCoversDir(), name)).toString())
    })

    registerLibraryIpc(() => mainWindow)

    // F12 abre DevTools en desarrollo; Ctrl+R se ignora en producción.
    app.on('browser-window-created', (_, window) => {
      optimizer.watchWindowShortcuts(window)
    })

    createWindow()

    app.on('activate', function () {
      if (BrowserWindow.getAllWindows().length === 0) createWindow()
    })
  })

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit()
    }
  })
}
