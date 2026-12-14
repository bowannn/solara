import { app, dialog, ipcMain, type BrowserWindow, type OpenDialogOptions } from 'electron'
import type { AddFoldersResult, LibraryState, ScanResult } from '../../shared/types'
import * as library from './service'

/** Conecta la biblioteca con la interfaz (los canales `library:*`). */
export function registerLibraryIpc(getWindow: () => BrowserWindow | null): void {
  const runScan = (skippedFolders: string[] = []): Promise<ScanResult> =>
    library.scan((progress) => {
      const window = getWindow()
      if (window && !window.isDestroyed()) window.webContents.send('library:progress', progress)
    }, skippedFolders)

  ipcMain.handle('library:get', (): Promise<LibraryState> => library.getState())

  ipcMain.handle('library:add-folders', async (): Promise<AddFoldersResult> => {
    const options: OpenDialogOptions = {
      title: 'Elige las carpetas con tu música',
      defaultPath: app.getPath('music'),
      properties: ['openDirectory', 'multiSelections']
    }
    const window = getWindow()
    const choice = window
      ? await dialog.showOpenDialog(window, options)
      : await dialog.showOpenDialog(options)

    if (choice.canceled || choice.filePaths.length === 0) return { canceled: true }

    const { skipped } = await library.addFolders(choice.filePaths)
    return { canceled: false, result: await runScan(skipped) }
  })

  ipcMain.handle('library:remove-folder', (_event, path: string): Promise<LibraryState> =>
    library.removeFolder(path)
  )

  ipcMain.handle('library:rescan', (): Promise<ScanResult> => runScan())
}
