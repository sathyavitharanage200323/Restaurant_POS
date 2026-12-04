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
      </div>

      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-price-line">{formatLkr(product.price)}</p>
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
    </article>
  )
}
