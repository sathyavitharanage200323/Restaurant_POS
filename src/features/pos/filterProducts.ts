import { FILTER_CHIPS } from './data/sampleData'
import type { CategoryKey, Product } from './types'

/** Menu filtering shared by the POS and Products screens. */
export function filterProducts(
  products: Product[],
  { search, category, activeChip }: { search: string; category: CategoryKey; activeChip: string | null },
): Product[] {
  const query = search.trim().toLowerCase()
  const chipTag = activeChip ? FILTER_CHIPS.find((chip) => chip.key === activeChip)?.tag : undefined

  return products.filter(
    (product) =>
      (category === 'all' || product.categories.includes(category)) &&
      (!chipTag || product.tags.includes(chipTag)) &&
      (!query ||
        [product.code, product.name, product.description, ...product.tags, ...product.categories]
          .join(' ')
          .toLowerCase()
          .includes(query)),
  )
}
