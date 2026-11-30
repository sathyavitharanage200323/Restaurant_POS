import { formatLkr } from '../../../utils/currency'
import type { Product } from '../types'
import { FoodImage } from './FoodImage'
import { PosIcon } from './PosIcon'

interface ProductCardProps {
  product: Product
  onAdd: (product: Product) => void
}

export function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <article className="product-card" title={product.description}>
      <div className="product-image-wrap">
        <FoodImage className="product-image" src={product.image} alt={product.name} />
        {product.badge ? <span className="product-badge">{product.badge}</span> : null}
        <span className="favorite-badge" aria-hidden="true">
          <PosIcon name="heart" size={14} />
        </span>
      </div>

      <div className="product-info">
        <div className="product-title-row">
          <h3>{product.name}</h3>
          <span className="product-code">{product.code}</span>
        </div>

        <div className="product-meta">
          <strong className="product-price">{formatLkr(product.price)}</strong>
          <span className="product-stock">
            <span className="stock-dot" />
            In stock
          </span>
        </div>

        <div className="product-footer">
          <button
            type="button"
            className="add-button"
            onClick={() => onAdd(product)}
            title={`Add ${product.name} to order`}
            aria-label={`Add ${product.name} to order`}
          >
            <PosIcon name="cart" size={16} />
            Add
          </button>
        </div>
      </div>
    </article>
  )
}
