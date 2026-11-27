import { formatLkr } from '../../../utils/currency'
import type { Product } from '../types'
import { PosIcon } from './PosIcon'

interface ProductCardProps {
  product: Product
  onAdd: (product: Product) => void
}

export function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        {product.badge ? <span className="product-badge">{product.badge}</span> : null}
      </div>

      <div className="product-info">
        <div className="product-title-row">
          <h3>{product.name}</h3>
          <span className="product-code">{product.code}</span>
        </div>
        <p>{product.description}</p>
        <div className="product-footer">
          <strong className="product-price">{formatLkr(product.price)}</strong>
          <button type="button" className="add-button" onClick={() => onAdd(product)}>
            <PosIcon name="plus" size={14} />
            Add
          </button>
        </div>
      </div>
    </article>
  )
}
