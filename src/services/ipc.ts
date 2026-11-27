import type { IpcResult } from '../types/electron-api'

/** Convert a safe IPC result into a normal value or throw a user-friendly error. */
export function unwrap<T>(result: IpcResult<T>): T {
  if (!result.ok) {
    throw new Error(result.error)
  }
  return result.data
}
