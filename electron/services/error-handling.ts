export type IpcResult<T> = { ok: true; data: T } | { ok: false; error: string; code?: string }

export class AppError extends Error {
  readonly code: string

  constructor(code: string, message: string) {
    super(message)
    this.name = 'AppError'
    this.code = code
  }
}

/** Full details stay in the main process; the renderer only gets a safe message. */
export function publicError(error: unknown): { error: string; code?: string } {
  if (error instanceof AppError) {
    return { error: error.message, code: error.code }
  }
  console.error('[Restaurant_POS] Unhandled error:', error)
  return { error: 'Something went wrong. Please try again.', code: 'INTERNAL_ERROR' }
}

export function ok<T>(data: T): IpcResult<T> {
  return { ok: true, data }
}

export function fail<T>(error: unknown): IpcResult<T> {
  return { ok: false, ...publicError(error) }
}

export function handleIpc<T>(work: () => T): IpcResult<T> {
  try {
    return ok(work())
  } catch (error) {
    return fail<T>(error)
  }
}

export async function handleIpcAsync<T>(work: () => Promise<T>): Promise<IpcResult<T>> {
  try {
    return ok(await work())
  } catch (error) {
    return fail<T>(error)
  }
}
