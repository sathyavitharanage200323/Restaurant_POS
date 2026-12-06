import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'

import { CATEGORIES } from '../pos/data/sampleData'
import type { CategoryKey } from '../pos/types'
import type { NewMenuItemInput } from '../pos/hooks/useProductCatalog'

interface AddMenuItemDialogProps {
  open: boolean
  onClose: () => void
  onAdd: (input: NewMenuItemInput) => void
}

const CATEGORY_OPTIONS = CATEGORIES.filter((c) => c.key !== 'all')

const INITIAL_FORM = {
  name: '',
  code: '',
  description: '',
  price: '',
  image: '',
  category: 'hot-dishes' as CategoryKey,
  badge: '',
}

export function AddMenuItemDialog({ open, onClose, onAdd }: AddMenuItemDialogProps) {
  const [form, setForm] = useState(INITIAL_FORM)
  const [error, setError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  if (!open) return null

  const update = (key: keyof typeof INITIAL_FORM, value: string) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleImageFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be under 2MB.')
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = typeof e.target?.result === 'string' ? e.target.result : ''
      if (dataUrl) {
        setForm((current) => ({ ...current, image: dataUrl }))
        setError(null)
      }
    }
    reader.readAsDataURL(file)
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    const name = form.name.trim()
    const price = Number(form.price)
    if (!name) {
      setError('Product name is required.')
      return
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError('Enter a valid price greater than 0.')
      return
    }

    try {
      onAdd({
        name,
        code: form.code.trim(),
        description: form.description.trim(),
        price,
        image: form.image.trim(),
        category: form.category,
        badge: form.badge.trim() || undefined,
      })
      setForm(INITIAL_FORM)
      if (fileRef.current) fileRef.current.value = ''
      onClose()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to add menu item.')
    }
  }

  const close = () => {
    setError(null)
    onClose()
  }

  return (
    <div className="pos-dialog-backdrop" role="dialog" aria-modal="true" aria-label="Add new menu item">
      <div className="pos-dialog add-menu-dialog">
        <header className="pos-dialog-header">
          <div>
            <h2>Add New Menu Item</h2>
            <p>Create a new product for the menu catalog.</p>
          </div>
          <button type="button" className="pos-dialog-close" onClick={close} aria-label="Close add menu item dialog">
            Close
          </button>
        </header>

        <form onSubmit={submit}>
          <div className="pos-dialog-body add-menu-form">
            <div className="add-menu-form-grid">
              <label className="add-menu-field">
                <span>Product name *</span>
                <input value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="e.g. Chicken Kottu" autoFocus />
              </label>

              <label className="add-menu-field">
                <span>Item code</span>
                <input value={form.code} onChange={(e) => update('code', e.target.value)} placeholder="e.g. KT-201" />
              </label>

              <label className="add-menu-field">
                <span>Category *</span>
                <select value={form.category} onChange={(e) => update('category', e.target.value)}>
                  {CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat.key} value={cat.key}>{cat.label}</option>
                  ))}
                </select>
              </label>

              <label className="add-menu-field">
                <span>Price (LKR) *</span>
                <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => update('price', e.target.value)} placeholder="0.00" />
              </label>
            </div>

            <label className="add-menu-field">
              <span>Description</span>
              <textarea value={form.description} onChange={(e) => update('description', e.target.value)} placeholder="Short description" rows={2} />
            </label>

            <div className="add-menu-form-grid">
              <label className="add-menu-field">
                <span>Image URL</span>
                <input value={form.image.startsWith('data:') ? '' : form.image} onChange={(e) => update('image', e.target.value)} placeholder="https://..." />
              </label>

              <label className="add-menu-field">
                <span>Badge</span>
                <input value={form.badge} onChange={(e) => update('badge', e.target.value)} placeholder="e.g. New, Popular" />
              </label>
            </div>

            <div className="add-menu-image-row">
              <label className="add-menu-field">
                <span>Or upload image</span>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleImageFile} />
              </label>
              {form.image ? (
                <div className="add-menu-image-preview">
                  <img src={form.image} alt="Preview" />
                  <button type="button" className="pos-dialog-btn" onClick={() => { update('image', ''); if (fileRef.current) fileRef.current.value = '' }}>
                    Remove
                  </button>
                </div>
              ) : null}
            </div>

            {error ? <div className="pos-checkout-error" role="alert">{error}</div> : null}
          </div>

          <footer className="pos-dialog-footer">
            <button type="button" className="pos-dialog-btn" onClick={close}>Cancel</button>
            <button type="submit" className="pos-dialog-btn primary">Add Item</button>
          </footer>
        </form>
      </div>
    </div>
  )
}
