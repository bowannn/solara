import { ElectronAPI } from '@electron-toolkit/preload'
import type { SolaraApi } from '../shared/types'

declare global {
  interface Window {
    electron: ElectronAPI
    api: SolaraApi
  }
}
