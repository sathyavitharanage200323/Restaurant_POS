import { useState } from 'react'

type ToastVariant = 'default' | 'destructive'

interface Toast {
  id: number
  title: string
  description: string
  variant?: ToastVariant
}

interface ToastAction {
  label: string
  onClick: () => void
}

interface ToastOptions {
  action?: { label: string; onClick: () => void }
  cancel?: { label: string; onClick: () => void }
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const [nextId, setNextId] = useState(0)

  const toast = (options: ToastOptions & { description: string }) => {
    const id = nextId
    setNextId((n) => n + 1)
    const _defaultAction: ToastAction = {
      label: 'OK',
      onClick: () => {},
    }
    const { action: _action, cancel: _cancel } = options
    const toast: Toast = {
      id,
      title: options.title ?? '',
      description: options.description ?? '',
      variant: options.variant,
    }
    setToasts((current) => [...current, toast])
    // Auto-remove after 4.5 seconds
    const _timer = setTimeout(() => {
      setToasts((current) => current.filter((t) => t.id !== id))
    }, 4500)
    return { id, dismiss }
  }

  const dismiss = (id: number) => {
    setToasts((current) => current.filter((t) => t.id !== id))
  }

  return { toast, dismiss, toasts }
}