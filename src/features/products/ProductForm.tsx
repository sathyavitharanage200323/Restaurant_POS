import React from 'react'
import { useEffect, useRef, useState } from 'react'

import { useNavigate } from 'react-router-dom'

import { useAuth } from '../../../hooks/useAuth'
import { useFeatureFlags } from '../../../hooks/useFeatureFlags'

import { archiveProduct, restoreProduct } from '../services/menuApi'

interface ProductFormProps {
  onSave: (product: {
    sku: string
    name: string
    description: string
    categoryKey: string
    price: number
    costPrice?: number
    imageRef?: string
    badge?: string
    tags?: string[]
    modifiers?: string[]
    isAvailable?: boolean
    stockTracked?: boolean
    stockQty?: number
  }) => Promise<void>
  onCancel: () => void
  initial?: {
    sku: string
    name: string
    description?: string
    categoryKey: string
    price: number
    costPrice?: number
    imageRef?: string
    badge?: string
    tags?: string[]
    modifiers?: string[]
    isAvailable?: boolean
    stockTracked?: boolean
    stockQty?: number
  }
}

/** Product Add / Edit form modal */
export function ProductForm({ onSave, onCancel, initial }: ProductFormProps) {
  const _navigate = useNavigate()
  const { token } = useAuth()
  const _isEnabled = useFeatureFlags(token)
  const { toast } = useToast()
  const [form, setForm] = useState({
    sku: initial?.sku ?? '',
    name: initial?.name ?? '',
    description: initial?.description ?? '',
    categoryKey: initial?.categoryKey ?? 'hot-dishes',
    price: initial?.price ?? 0,
    costPrice: initial?.costPrice ?? 0,
    imageRef: initial?.imageRef ?? '',
    badge: initial?.badge ?? '',
    tags: initial?.tags ?? [],
    modifiers: initial?.modifiers ?? [],
    isAvailable: initial?.isAvailable ?? true,
    stockTracked: initial?.stockTracked ?? false,
    stockQty: initial?.stockQty ?? 0,
  })
  const [imagePreview, setImagePreview] = useState<string | null>(initial?.imageRef ?? null)
  const [isSaving, setIsSaving] = useState(false)
  const [isArchiving, setIsArchiving] = useState(false)
  const [isRestoring, setIsRestoring] = useState(false)
  const _archivedStatus = useState<'archived' | 'restoring' | null>(null)[0]
  const setArchivedStatus = useState<'archived' | 'restoring' | null>(null)[1]
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const imageRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (successMsg) {
      const timer = setTimeout(() => setSuccessMsg(null), 3000)
      return () => clearTimeout(timer)
    }
  }, [successMsg])

  useEffect(() => {
    if (errorMsg) {
      const timer = setTimeout(() => setErrorMsg(null), 5000)
      return () => clearTimeout(timer)
    }
  }, [errorMsg])

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate type
    if (!file.type.startsWith('image/')) {
      toast({ title: 'Invalid File', description: 'Please select an image file.', variant: 'destructive' })
      return
    }

    // Validate size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: 'File Too Large', description: 'Image must be under 2MB.', variant: 'destructive' })
      return
    }

    // Read as data URL
    const reader = new FileReader()
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string
      setImagePreview(dataUrl)
      // Pass the data URL through; service will store it
      setForm((prev) => ({ ...prev, imageRef: dataUrl }))
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if (!form.sku.trim() || !form.name.trim()) {
      toast({ title: 'Validation Error', description: 'SKU and Product Name are required.', variant: 'destructive' })
      return
    }
    if (form.price < 0) {
      toast({ title: 'Validation Error', description: 'Price must be non-negative.', variant: 'destructive' })
      return
    }
    setIsSaving(true)
    try {
      await onSave({
        ...form,
        imageRef: form.imageRef ?? undefined,
      })
      setSuccessMsg(`Product "${form.name}" ${initial ? 'updated' : 'added'} successfully.`)
      setTimeout(() => onCancel(), 1500)
    } catch (e: any) {
      setErrorMsg(e?.message ?? 'Failed to save product.')
      toast({ title: 'Error', description: e?.message ?? 'Failed to save product.', variant: 'destructive' })
    } finally {
      setIsSaving(false)
    }
  }

  const handleArchive = async () => {
    setIsArchiving(true)
    try {
      await archiveProduct(form.sku, form.name)
      setArchivedStatus('archived')
      setSuccessMsg(`Product "${form.name}" archived.`)
      setTimeout(() => {
        setIsArchiving(false)
        setArchivedStatus(null)
        onCancel()
      }, 1500)
    } catch (e: any) {
      setErrorMsg(e?.message ?? 'Failed to archive product.')
      toast({ title: 'Error', description: e?.message ?? 'Failed to archive product.', variant: 'destructive' })
      setIsArchiving(false)
    }
  }

  const handleRestore = async () => {
    setIsRestoring(true)
    try {
      await restoreProduct(form.sku, form.name)
      setArchivedStatus('restoring')
      setSuccessMsg(`Product "${form.name}" restored.`)
      setTimeout(() => {
        setIsRestoring(false)
        setArchivedStatus(null)
        onCancel()
      }, 1500)
    } catch (e: any) {
      setErrorMsg(e?.message ?? 'Failed to restore product.')
      toast({ title: 'Error', description: e?.message ?? 'Failed to restore product.', variant: 'destructive' })
      setIsRestoring(false)
    }
  }

  return (
    <div className="tables-modal tables-modal-medium">
      <div className="tables-modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
        <h2>{initial ? 'Edit Product' : 'Add Product'}</h2>
        <button
          type="button"
          onClick={onCancel}
          className="tables-icon-button"
          aria-label="Close"
          style={{ color: 'var(--text-muted)' }}
        >
          <svg
            width={18}
            height={18}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ color: 'var(--text-muted)' }}
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="tables-modal-body" style={{ padding: '1.5rem' }}>
        {/* Image preview and upload section */}
        <div style={{ marginBottom: '1rem' }}>
          {imagePreview ? (
            <img
              src={imagePreview}
              alt={form.name}
              style={{
                width: '100%',
                maxWidth: '200px',
                height: 'auto',
                borderRadius: 'var(--pos-radius-sm)',
                objectFit: 'cover',
                marginBottom: '0.5rem',
              }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '120px',
                border: `2px dashed var(--border)`,
                borderRadius: 'var(--pos-radius-sm)',
                background: 'var(--surface-alt)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-muted)',
                marginBottom: '0.5rem',
              }}
            >
              <svg
                width={32}
                height={32}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                style={{ color: 'var(--text-muted)' }}
              >
                <circle cx={9} cy={21} r={1} />
                <circle cx={20} cy={10} r={1} />
                <circle cx={9} cy={10} r={1} />
              </svg>
              <span style={{ marginLeft: '0.5rem' }}>Add product image</span>
            </div>
          )}
          <label
            style={{
              display: 'block',
              marginTop: '0.5rem',
              cursor: 'pointer',
              fontSize: '0.6875rem',
              color: 'var(--primary)',
            }}
          >
            <input
              ref={imageRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              style={{
                position: 'absolute',
                width: '1px',
                height: '1px',
                padding: 0,
                overflow: 'hidden',
                clip: 'rect(0 0 0 0)',
                whiteSpace: 'nowrap',
                border: 0,
              }}
            />
            <svg
              width={16}
              height={16}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              style={{ marginRight: '0.25rem' }}
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
            Choose File
          </label>
        </div>

        {/* Form fields */}
        <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1rem' }}>
          <div>
            <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
              SKU / Product Code
            </label>
            <input
              value={form.sku}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, sku: e.target.value.trim() }))
              }
              placeholder="e.g. KT-101"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid var(--border)',
                borderRadius: 'var(--pos-radius-sm)',
                fontSize: '0.75rem',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
              Product Name
            </label>
            <input
              value={form.name}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, name: e.target.value.trim() }))
              }
              placeholder="e.g. Seafood Cheese Kottu"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid var(--border)',
                borderRadius: 'var(--pos-radius-sm)',
                fontSize: '0.75rem',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
              Category
            </label>
            <select
              value={form.categoryKey}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, categoryKey: e.target.value }))
              }
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid var(--border)',
                borderRadius: 'var(--pos-radius-sm)',
                fontSize: '0.75rem',
              }}
            >
              <option value="hot-dishes">Hot Dishes</option>
              <option value="cold-dishes">Cold Dishes</option>
              <option value="appetizer">Appetizer</option>
              <option value="dessert">Dessert</option>
              <option value="beverage">Beverage</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
              Price (LKR)
            </label>
            <input
              type="number"
              value={form.price}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, price: Number(e.target.value) || 0 }))
              }
              min="0"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid var(--border)',
                borderRadius: 'var(--pos-radius-sm)',
                fontSize: '0.75rem',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
              Cost Price (LKR)
            </label>
            <input
              type="number"
              value={form.costPrice}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, costPrice: Number(e.target.value) || 0 }))
              }
              min="0"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid var(--border)',
                borderRadius: 'var(--pos-radius-sm)',
                fontSize: '0.75rem',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
              Badge (optional)
            </label>
            <input
              value={form.badge}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, badge: e.target.value.trim() }))
              }
              placeholder="e.g. Chef's Pick, Signature, Popular"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid var(--border)',
                borderRadius: 'var(--pos-radius-sm)',
                fontSize: '0.75rem',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
              Tags (comma-separated)
            </label>
            <input
              value={form.tags.join(', ')}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  tags: e.target.value
                    .split(',')
                    .map((t) => t.trim())
                    .filter((t) => t.length > 0),
                }))
              }
              placeholder="e.g. most-ordered, spiced, chef-pick"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid var(--border)',
                borderRadius: 'var(--pos-radius-sm)',
                fontSize: '0.75rem',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
              Modifiers (comma-separated)
            </label>
            <input
              value={form.modifiers.join(', ')}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  modifiers: e.target.value
                    .split(',')
                    .map((t) => t.trim())
                    .filter((t) => t.length > 0),
                }))
              }
              placeholder="e.g. Extra cheese, Extra spicy"
              style={{
                width: '100%',
                padding: '0.5rem',
                border: '1px solid var(--border)',
                borderRadius: 'var(--pos-radius-sm)',
                fontSize: '0.75rem',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
              Availability
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, isAvailable: e.target.checked }))
                }/>
              {' '}
              Available
            </label>
          </div>

          <div>
            <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
              Stock Tracking
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                checked={form.stockTracked}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, stockTracked: e.target.checked }))
                }/>
              {' '}
              Track stock
            </label>
            {form.stockTracked ? (
              <React.Fragment>
                <input
                  type="number"
                  value={form.stockQty}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, stockQty: Number(e.target.value) || 0 }))
                  }
                  min="0"
                  style={{
                    width: '60px',
                    padding: '0.3rem',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--pos-radius-sm)',
                    fontSize: '0.625rem',
                  }}
                />
                <span style={{ fontSize: '0.625rem', color: 'var(--pos-text-muted)' }}>/ qty</span>
              </React.Fragment>
            ) : null}
          </div>
        </div>

        {/* Action buttons */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '0.5rem',
            marginTop: '1rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--border)',
          }}
        >
          {initial && (
            <button
              type="button"
              onClick={handleArchive}
              disabled={isArchiving}
              style={{
                flex: 1,
                padding: '0.4rem 0.5rem',
                border: '1px solid var(--danger)',
                borderRadius: 'var(--pos-radius-sm)',
                background: isArchiving ? 'var(--danger-soft)' : 'var(--surface)',
                color: 'var(--danger)',
                fontSize: '0.625rem',
                fontWeight: 700,
                cursor: isArchiving ? 'not-available' : 'pointer',
                transition: 'background 0.12s ease',
              }}
            >
              {isArchiving ? 'Archiving…' : 'Archive Product'}
            </button>
          )}

          <button
            type="button"
            onClick={handleRestore}
            disabled={isRestoring}
            style={{
              flex: 1,
              padding: '0.4rem 0.5rem',
              border: '1px solid var(--primary)',
              borderRadius: 'var(--pos-radius-sm)',
              background: isRestoring ? 'var(--primary-soft)' : 'var(--surface)',
              color: 'var(--primary)',
              fontSize: '0.625rem',
              fontWeight: 700,
              cursor: isRestoring ? 'not-available' : 'pointer',
              transition: 'background 0.12s ease',
            }}
          >
            {isRestoring ? 'Restoring…' : 'Restore Product'}
          </button>

          <button
            type="button"
            onClick={onCancel}
            style={{
              flex: 1,
              padding: '0.4rem 0.5rem',
              border: '1px solid var(--pos-border)',
              borderRadius: 'var(--pos-radius-sm)',
              background: 'var(--surface)',
              color: 'var(--pos-text)',
              fontSize: '0.625rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'background 0.12s ease',
            }}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            style={{
              flex: 1,
              padding: '0.4rem 0.5rem',
              border: '1px solid var(--primary)',
              borderRadius: 'var(--pos-radius-sm)',
              background: isSaving ? 'var(--primary-soft)' : 'var(--primary)',
              color: 'var(--on-primary)',
              fontSize: '0.625rem',
              fontWeight: 800,
              cursor: isSaving ? 'not-available' : 'pointer',
              transition: 'background 0.12s ease',
            }}
          >
            {isSaving ? 'Saving…' : initial ? 'Update' : 'Save Product'}
          </button>
        </div>
      </div>
    </div>
  )
}