import type { ElectronApi, IpcResult } from '../types/electron-api'
import { browserMock } from './browserMock'

/** Return the Electron preload API when running inside the desktop app,
 *  or the localStorage-backed browser mock when running in a browser tab. */
export function getElectronApi(): ElectronApi {
  const api = typeof window === 'undefined' ? undefined : window.electronAPI
  return api ?? browserMock
}

/** True in a plain browser tab, where settings and other writes are mocked in
 *  localStorage instead of going through the main process. */
export function usingBrowserMock(): boolean {
  return typeof window !== 'undefined' && !window.electronAPI
}

/** Convert a safe IPC result into a normal value or throw a user-friendly error. */
export function unwrap<T>(result: IpcResult<T>): T {
  if (!result.ok) {
    throw new Error(result.error)
  }
  return result.data
}
