import { useMemo } from 'react'

import type { ProductView } from '../types/product-types'

interface ProductGridProps {
  products: ProductView[]
  onArchive: (productId: number, productName: string, productImage: string | undefined) => void
  onRestore: (productId: number, productName: string) => void
  onRename: (productId: number, currentName: string) => void
  onDelete: (productId: number, productName: string, productImage: string | undefined) => void
}

export function ProductGrid({ products, onArchive, onRestore, onRename, onDelete }: ProductGridProps) {
  const rows = useMemo(() => {
    return products.map((product) => ({
      id: product.id,
      sku: product.sku,
      name: product.name,
      description: product.description,
      price: product.price,
      imageRef: product.imageRef,
      categoryKey: product.categoryKey,
      isAvailable: product.isAvailable,
      isArchived: product.isArchived,
      tags: product.tags,
      modifiers: product.modifiers,
      stockTracked: product.stockTracked,
      stockQty: product.stockQty,
    }))
  }, [products])

  return (
    <div className="product-grid">
      {rows.length === 0 ? (
        <div className="empty-state" style={{ padding: '2rem', textAlign: 'center' }}>
          <strong>No products</strong>
          <span>Products will appear here once added.</span>
        </div>
      ) : (
        <div>
          {rows.map((product) => (
            <article
              key={product.id}
              className="product-card"
              style={{
                // ensure card stays visible even when archived; UI will show disabled state
              }}
            >
              <div className="product-image-wrap">
                <img
                  className="product-image"
                  src={product.imageRef || '/assets/food-placeholder.svg'}
                  alt={product.name}
                  loading="lazy"
                />
                {product.isArchived && (
                  <span
                    className="product-badge is-archived"
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      background: 'var(--danger)',
                      color: 'white',
                      borderRadius: '50%',
                      padding: '2px 5px',
                      fontSize: '0.5rem',
                      fontWeight: 700,
                    }}
                  >
                    ARCHIVED
                  </span>
                )}
                {!product.isAvailable && (
                  <span
                    className="product-badge is-unavailable"
                    style={{
                      position: 'absolute',
                      top: 4,
                      right: 4,
                      background: 'var(--danger)',
                      color: 'white',
                      borderRadius: '50%',
                      padding: '2px 5px',
                      fontSize: '0.5rem',
                      fontWeight: 700,
                    }}
                  >
                    UNAVAILABLE
                  </span>
                )}
              </div>

              <div className="product-info">
                <div className="product-title-row">
                  <h3 title={product.name}>{product.name}</h3>
                  <span className="product-code">{product.sku}</span>
                </div>

                <div className="product-meta">
                  <strong className="product-price">{product.price}</strong>
                  <span className="product-stock">
                    <span className="stock-dot" />
                    {product.isAvailable ? 'In stock' : 'Unavailable'}
                  </span>
                </div>

                {product.description && (
                  <div className="product-description" style={{ fontSize: '0.65rem', color: 'var(--pos-text-muted)', margin: '0.25rem 0', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: '2', WebkitBoxSizing: 'border-box', height: '3.2rem' }}>
                    {product.description}
                  </div>
                )}

                <div className="product-footer">
                  <div style={{ display: 'flex', gap: '0.15rem' }}>
                    {product.tags && product.tags.length > 0 && (
                      <span style={{ fontSize: '0.55rem', color: 'var(--pos-text-muted)', whiteSpace: 'nowrap' }}>
                        {product.tags.slice(0, 2).join(', ')}
                      </span>
                    )}

                    {product.modifiers && product.modifiers.length > 0 && (
                      <span style={{ fontSize: '0.55rem', color: 'var(--primary)', whiteSpace: 'nowrap' }}>
                        {product.modifiers.slice(0, 2).join(', ')}
                      </span>
                    )}
                  </div>

                  <div style={{ marginTop: '0.25rem', display: 'flex', justifyContent: 'flex-end', gap: '0.1rem' }}>
                    <button
                      type="button"
                      className="action-button edit"
                      title="Edit product"
                      onClick={() => onRename(product.id, product.name)}
                      style={{
                        padding: '0.1rem 0.2rem',
                        fontSize: '0.45rem',
                      }}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className={product.isArchived ? 'action-button archive' : product.isUnavailable ? 'action-button archive' : 'action-button menu'}
                      title={product.isArchived ? 'Restore product' : !product.isAvailable ? 'Make available' : 'Open menu'}
                      onClick={() => {
                        if (product.isArchived) onRestore(product.id, product.name)
                        else if (!product.isAvailable) /* make available */ alert('Make available')
                        else onArchive(product.id, product.name, product.imageRef!)
                      }}
                      style={{
                        padding: '0.1rem 0.2rem',
                        fontSize: '0.45rem',
                      }}
                    >
                      {product.isArchived ? 'Restore' : product.isUnavailable ? 'Available' : 'Menu'}
                    </button>

                    <button
                      type="button"
                      className="action-button delete"
                      title="Delete product"
                      onClick={() => onDelete(product.id, product.name, product.imageRef)}
                      style={{
                        padding: '0.1rem 0.2rem',
                        fontSize: '0.45rem',
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}