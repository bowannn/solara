import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
import type { ScanProgress, SolaraApi } from '../shared/types'

// Funciones que la interfaz puede usar para hablar con el proceso principal.
const api: SolaraApi = {
  library: {
    get: () => ipcRenderer.invoke('library:get'),
    addFolders: () => ipcRenderer.invoke('library:add-folders'),
    removeFolder: (path) => ipcRenderer.invoke('library:remove-folder', path),
    rescan: () => ipcRenderer.invoke('library:rescan'),
    onProgress: (listener) => {
      const handler = (_event: Electron.IpcRendererEvent, progress: ScanProgress): void =>
        listener(progress)
      ipcRenderer.on('library:progress', handler)
      return () => {
        ipcRenderer.removeListener('library:progress', handler)
      }
    }
  }
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (definido en index.d.ts)
  window.electron = electronAPI
  // @ts-ignore (definido en index.d.ts)
  window.api = api
}
