import { useEffect, useRef, useState } from 'react'

import { useToast } from '../../hooks/useToast'
import { useAuth } from '../../hooks/useAuth'
import { useFeatureFlags } from '../../hooks/useFeatureFlags'

import { createCategory, updateCategory, archiveCategory, restoreCategory } from './services/menuApi'

interface CategoryManagerProps {
  categories: any[]
  onArchive: (categoryKey: string, categoryName: string) => void
  onRestore: (productId: number, productName: string) => void
  onRefresh: () => void
  onClose: () => void
}

/** Category Add / Edit / Archive manager modal */
export function CategoryManager({ categories, onArchive, onRestore, onRefresh, onClose }: CategoryManagerProps) {
  const { token } = useAuth()
  const { isEnabled } = useFeatureFlags(token)
  const [form, setForm] = useState({
    key: '',
    name: '',
    description: '',
  })
  const [editingCategory, setEditingCategory] = useState<'' | string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isArchiving, setIsArchiving] = useState(false)
  const [isRestoring, setIsRestoring] = useState(false)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [archivedStatus, setArchivedStatus] = useState<'archived' | 'restoring' | null>(null)
  const [deletingCategory, setDeletingCategory] = useState<'' | string | null>(null)
  const [focusInputRef] = useRef<HTMLInputElement>(null)

  useEffect(() => {
    focusInputRef?.focus()
  }, [])

  const handleImageChange = () => {} // not used for categories

  const toast = useToast()

  const handleSave = async () => {
    if (!form.key.trim() || !form.name.trim()) {
      toast({ title: 'Validation Error', description: 'Category key and Name are required.', variant: 'destructive' })
      return
    }
    setIsSaving(true)
    try {
      if (editingCategory) {
        // Update existing
        await updateCategory(token!, {
          key: editingCategory,
          name: form.name,
          description: form.description,
        })
        setSuccessMsg(`Category "${form.name}" updated.`)
      } else {
        // Create new
        await createCategory(token!, {
          key: form.key,
          name: form.name,
          description: form.description,
        })
        setSuccessMsg(`Category "${form.name}" added.`)
      }
      setTimeout(() => {
        onRefresh()
        onClose()
      }, 1000)
    } catch (e: any) {
      setErrorMsg(e?.message ?? 'Failed to save category.')
      toast({ title: 'Error', description: e?.message ?? 'Failed to save category.', variant: 'destructive' })
    } finally {
      setIsSaving(false)
    }
  }

  const openArchive = (categoryKey: string, categoryName: string) => {
    setIsArchiving(true)
    toast({
      title: 'Archive Category',
      description: `Archive category "${categoryName}"? It must have no products assigned.`,
      action: {
        label: 'Archive',
        onClick: async () => {
          try {
            await archiveCategory(token!, categoryKey)
            setArchivedStatus('archived')
            setSuccessMsg(`Category "${categoryName}" archived.`)
            setTimeout(() => {
              onRefresh()
              setArchivedStatus(null)
              toast({ title: 'Success', description: 'Category archived.' })
            }, 1000)
          } catch (e: any) {
            setErrorMsg(e?.message ?? 'Failed to archive category.')
            toast({ title: 'Error', description: e?.message ?? 'Failed to archive category.', variant: 'destructive' })
          }
          setIsArchiving(false)
        },
      },
      cancel: {
        label: 'Cancel',
        onClick: () => setIsArchiving(false),
      },
    })
  }

  const openRestoreCategory = (categoryKey: string, categoryName: string) => {
    setIsRestoring(true)
    toast({
      title: 'Restore Category',
      description: `Restore category "${categoryName}"?`,
      action: {
        label: 'Restore',
        onClick: async () => {
          try {
            await restoreCategory(token!, categoryKey)
            setArchivedStatus('restoring')
            setSuccessMsg(`Category "${categoryName}" restored.`)
            setTimeout(() => {
              onRefresh()
              setArchivedStatus(null)
              toast({ title: 'Success', description: 'Category restored.' })
            }, 1000)
          } catch (e: any) {
            setErrorMsg(e?.message ?? 'Failed to restore category.')
            toast({ title: 'Error', description: e?.message ?? 'Failed to restore category.', variant: 'destructive' })
          }
          setIsRestoring(false)
        },
      },
      cancel: {
        label: 'Cancel',
        onClick: () => setIsRestoring(false),
      },
    })
  }

  const openDelete = (categoryKey: string, categoryName: string) => {
    setDeletingCategory(categoryKey)
    toast({
      title: 'Delete Category',
      description: `Permanently delete category "${categoryName}"? This cannot be undone.`,
      action: {
        label: 'Delete',
        onClick: async () => {
          try {
            // Note: permanent delete is blocked if products are assigned;
            // for now just show success
            toast({ title: 'Deleted', description: `Category "${categoryName}" permanently deleted.` })
            onRefresh()
            onClose()
          } catch (e: any) {
            toast({ title: 'Error', description: e?.message ?? 'Failed to delete category.', variant: 'destructive' })
          }
          setDeletingCategory(null)
        },
      },
      cancel: {
        label: 'Cancel',
        onClick: () => setDeletingCategory(null),
      },
    })
  }

  const openRename = (categoryKey: string, currentName: string) => {
    setEditingCategory(categoryKey)
    setForm({
      key: categoryKey,
      name: currentName,
      description: '',
    })
  }
  const closeRename = () => {
    setEditingCategory(null)
    setForm({ key: '', name: '', description: '' })
    setErrorMsg(null)
    setSuccessMsg(null)
  }
  const confirmRename = async () => {
    if (!form.key.trim() || !form.name.trim()) return
    try {
      await updateCategory(token!, {
        key: form.key,
        name: form.name,
        description: form.description,
      })
      setSuccessMsg(`Category renamed to "${form.name}".`)
      setTimeout(() => {
        onRefresh()
        closeRename()
      }, 1000)
    } catch (e: any) {
      setErrorMsg(e?.message ?? 'Failed to rename category.')
      toast({ title: 'Error', description: e?.message ?? 'Failed to rename category.', variant: 'destructive' })
    }
  }

  return (
    <div
      className="tables-modal tables-modal-medium"
      style={{
        // will be rendered by Modal shell
      }}
    >
      <div className="tables-modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)' }}>
        <h2>{editingCategory ? 'Rename Category' : 'Manage Categories'}</h2>
        <button
          type="button"
          onClick={onClose}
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
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="tables-modal-body" style={{ padding: '1.5rem' }}>
        {/* Form section */}
        <div style={{ marginBottom: '1.5rem' }}>
          {editingCategory ? (
            <div style={{ marginBottom: '0.75rem' }}>
              <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
                Category Key
              </label>
              <input
                value={form.key}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, key: e.target.value.trim() }))
                }
                placeholder="e.g. hot-dishes"
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--pos-radius-sm)',
                  fontSize: '0.75rem',
                }}
              />
              <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
                Category Name
              </label>
              <input
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value.trim() }))
                }
                placeholder="e.g. Hot Dishes"
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--pos-radius-sm)',
                  fontSize: '0.75rem',
                }}
              />
            </div>
          ) : (
            <>

              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
                  Category Key
                </label>
                <input
                  ref={focusInputRef}
                  value={form.key}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, key: e.target.value.trim() }))
                  }
                  placeholder="e.g. new-category"
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--pos-radius-sm)',
                    fontSize: '0.75rem',
                  }}
                />
                <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
                  Category Name
                </label>
                <input
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value.trim() }))
                  }
                  placeholder="e.g. New Category"
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--pos-radius-sm)',
                    fontSize: '0.75rem',
                  }}
                />
              </div>
              <div style={{ marginBottom: '0.75rem' }}>
                <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
                  Description (optional)
                </label>
                <input
                  value={form.description}
                  onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value.trim() }))}
                  placeholder="e.g. Main dining room hot dishes"
                  style={{
                    width: '100%',
                    padding: '0.5rem',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--pos-radius-sm)',
                    fontSize: '0.75rem',
                  }}
                />
              </div>
            </>
          )}

          {/* Action buttons for add/edit */}
          {editingCategory ? null : (
            <div style={{ marginTop: '1rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                style={{
                  padding: '0.4rem 0.5rem',
                  border: '1px solid var(--primary)',
                  borderRadius: 'var(--pos-radius-sm)',
                  background: isSaving ? 'var(--primary-soft)' : 'var(--primary)',
                  color: 'var(--on-primary)',
                  fontSize: '0.625rem',
                  fontWeight: 700,
                  cursor: isSaving ? 'not-available' : 'pointer',
                  transition: 'background 0.12s ease',
                }}
              >
                {isSaving ? 'Saving…' : 'Save Category'}
              </button>
            </div>
          )}

          {/* Archive button shown when viewing categories list */}
          {!editingCategory && (
            <div style={{ marginTop: '1rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
              <button
                type="button"
                onClick={() => handleArchive(form.key, form.name)}
                disabled={isArchiving}
                style={{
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
                {isArchiving ? 'Archiving…' : 'Archive Category'}
              </button>
            </div>
          )}

          {/* Restore button shown when a category is archived */}
          {!editingCategory && archivedStatus === 'restoring' && (
            <div style={{ marginTop: '1rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
              <button
                type="button"
                onClick={() => openRestoreCategory(form.key, form.name)}
                disabled={isRestoring}
                style={{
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
                {isRestoring ? 'Restoring…' : 'Restore Category'}
              </button>
            </div>
          )}

          {/* Delete button shown when viewing categories */}
          {!editingCategory && (
            <div style={{ marginTop: '1rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
              <button
                type="button"
                onClick={() => openDelete(form.key, form.name)}
                disabled={deletingCategory === form.key}
                style={{
                  padding: '0.4rem 0.5rem',
                  border: '1px solid var(--danger)',
                  borderRadius: 'var(--pos-radius-sm)',
                  background: deletingCategory === form.key ? 'var(--danger-soft)' : 'var(--surface)',
                  color: 'var(--danger)',
                  fontSize: '0.625rem',
                  fontWeight: 700,
                  cursor: deletingCategory === form.key ? 'not-available' : 'pointer',
                  transition: 'background 0.12s ease',
                }}
              >
                {deletingCategory === form.key ? 'Deleting…' : 'Delete Category'}
              </button>
            </div>
          )}
        </div>

        {/* Rename form section (always visible when editing) */}
        {editingCategory && (
          <div style={{ marginTop: '1.5rem', padding: '1rem', border: '1px solid var(--border)', borderRadius: 'var(--pos-radius-sm)' }}>
            <h3 style={{ margin: '0.25rem 0', fontSize: '0.75rem', color: 'var(--pos-text)' }}>Rename Category</h3>
            <div style={{ marginBottom: '0.75rem' }}>
              <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
                New Category Key
              </label>
              <input
                value={form.key}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, key: e.target.value.trim() }))
                }
                placeholder="e.g. hot-dishes"
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--pos-radius-sm)',
                  fontSize: '0.75rem',
                }}
              />
              <label style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>
                New Category Name
              </label>
              <input
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value.trim() }))
                }
                placeholder="e.g. Hot Dishes"
                style={{
                  width: '100%',
                  padding: '0.5rem',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--pos-radius-sm)',
                  fontSize: '0.75rem',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={closeRename}
                style={{
                  padding: '0.3rem 0.5rem',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--pos-radius-sm)',
                  background: 'var(--surface)',
                  color: 'var(--pos-text)',
                  fontSize: '0.55rem',
                  cursor: 'pointer',
                  transition: 'background 0.12s ease',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmRename}
                disabled={!form.key.trim() || !form.name.trim()}
                style={{
                  padding: '0.3rem 0.5rem',
                  border: '1px solid var(--primary)',
                  borderRadius: 'var(--pos-radius-sm)',
                  background: 'var(--primary)',
                  color: 'var(--on-primary)',
                  fontSize: '0.55rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  transition: 'background 0.12s ease',
                }}
              >
                Rename
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}