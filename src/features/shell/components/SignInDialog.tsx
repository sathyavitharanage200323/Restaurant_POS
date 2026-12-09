import { useActionState, useEffect, useEffectEvent, useRef, useState } from 'react'

import { AppIcon } from '../../../components/common/AppIcon'

interface SignInDialogProps {
  error: string | null
  onLogin: (username: string, password: string) => Promise<unknown>
  onSetup: (input: { username: string; fullName: string; password: string }) => Promise<unknown>
  onClose: () => void
}

export function SignInDialog({ error, onLogin, onSetup, onClose }: SignInDialogProps) {
  const [mode, setMode] = useState<'login' | 'setup'>('login')
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const firstField = useRef<HTMLInputElement>(null)

  const close = useEffectEvent(() => onClose())

  useEffect(() => {
    firstField.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  const [localError, submit, busy] = useActionState(async () => {
    try {
      if (mode === 'login') {
        await onLogin(username, password)
      } else {
        await onSetup({ username, fullName, password })
      }
      onClose()
      return null
    } catch (cause) {
      return cause instanceof Error ? cause.message : 'Unable to sign in.'
    }
  }, null)

  return (
    <div className="shell-auth-scrim" onMouseDown={onClose}>
      <div
        className="shell-auth-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Sign in"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header>
          <div>
            <span className="shell-auth-eyebrow">Management access</span>
            <h2>{mode === 'login' ? 'Sign in' : 'Create owner account'}</h2>
            <p>Required for table, reservation and billing changes.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close sign in" title="Close">
            <AppIcon name="close" size={16} />
          </button>
        </header>

        <div className="shell-auth-tabs" role="tablist" aria-label="Account mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'is-active' : ''}
            onClick={() => setMode('login')}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'setup'}
            className={mode === 'setup' ? 'is-active' : ''}
            onClick={() => setMode('setup')}
          >
            First-time setup
          </button>
        </div>

        <form action={submit}>
          {mode === 'setup' ? (
            <label>
              <span>Full name</span>
              <input
                ref={firstField}
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Owner name"
                required
              />
            </label>
          ) : null}
          <label>
            <span>Username</span>
            <input
              ref={mode === 'login' ? firstField : undefined}
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Username"
              minLength={3}
              required
            />
          </label>
          <label>
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              required
            />
          </label>
          {(localError ?? error) ? (
            <p className="shell-auth-error" role="alert">
              {localError ?? error}
            </p>
          ) : null}
          <button type="submit" disabled={busy}>
            <AppIcon name="signIn" size={14} />
            {busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create owner'}
          </button>
        </form>
      </div>
    </div>
  )
}
