import { useEffect, useEffectEvent, useRef, type ReactNode } from 'react'

import { AppIcon } from '../../../components/common/AppIcon'

interface ModalProps {
  title: string
  subtitle?: string
  children: ReactNode
  footer?: ReactNode
  onClose: () => void
  size?: 'small' | 'medium' | 'large'
}

export function Modal({ title, subtitle, children, footer, onClose, size = 'medium' }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)

  // The latest onClose, without re-running the effect (which would steal focus) when it changes.
  const close = useEffectEvent(() => onClose())

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKeyDown)
    const focusTarget = dialogRef.current?.querySelector<HTMLElement>(
      'input, select, textarea, button:not([data-modal-close])',
    )
    focusTarget?.focus()
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="tables-modal-scrim" onMouseDown={onClose}>
      <div
        ref={dialogRef}
        className={`tables-modal tables-modal-${size}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="tables-modal-header">
          <div>
            <h2>{title}</h2>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <button
            type="button"
            className="tables-icon-button"
            data-modal-close
            onClick={onClose}
            aria-label="Close dialog"
            title="Close"
          >
            <AppIcon name="close" size={16} />
          </button>
        </header>
        <div className="tables-modal-body">{children}</div>
        {footer ? <footer className="tables-modal-footer">{footer}</footer> : null}
      </div>
    </div>
  )
}
