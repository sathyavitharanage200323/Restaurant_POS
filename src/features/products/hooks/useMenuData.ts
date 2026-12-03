import { useEffect, useState } from 'react'

import { useAuth } from '../../../hooks/useAuth'
import { useFeatureFlags } from '../../../hooks/useFeatureFlags'

import { getProductCategories, getProductsForAdmin, createProduct, updateProduct, archiveProduct as apiArchiveProduct, restoreProduct } from '../services/menuApi'

interface MenuData {
  products: ProductView[]
  categories: CategoryView[]
  loading: boolean
  error: string | null
  refresh: () => Promise<{ products: ProductView[]; categories: CategoryView[] }>
  mutate: (opts: { type: string; id?: number; variables?: any }) => Promise<any>
}

export function useMenuData(): MenuData {
  const { token } = useAuth()
  const _isEnabled = useFeatureFlags(token)
  const [products, setProducts] = useState<ProductView[]>([])
  const [categories, setCategories] = useState<CategoryView[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      try {
        setLoading(true)
        const [cats, prods] = await Promise.all([
          getProductCategories(token),
          getProductsForAdmin(token),
        ])
        setCategories(cats)
        setProducts(prods)
      } catch (e: any) {
        setError(e?.message ?? 'Failed to load menu data.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [token])

  const refresh = async () => {
    setLoading(true)
    try {
      const [cats, prods] = await Promise.all([
        getProductCategories(token),
        getProductsForAdmin(token),
      ])
      setCategories(cats)
      setProducts(prods)
    } catch (e: any) {
      setError(e?.message ?? 'Failed to refresh menu data.')
    } finally {
      setLoading(false)
    }
  }

  const mutate = async (opts: { type: string; id?: number; variables?: any }) => {
    const { type, id, variables } = opts
    switch (type) {
      case 'create':
        if (!id) throw new Error('Product ID required for create')
        return await createProduct(token!, variables as any)
      case 'update':
        if (!id) throw new Error('Product ID required for update')
        return await updateProduct(token!, id, variables as any)
      case 'archive':
        if (!id) throw new Error('Product ID required for archive')
        return await apiArchiveProduct(token!, variables!.productId, { userId: 1, action: 'product.archive', module: 'menu_management', recordRef: `product:${variables!.productId}` })
      case 'restore':
        if (!id) throw new Error('Product ID required for restore')
        return await restoreProduct(token!, id, { userId: 1, action: 'product.restore', module: 'menu_management', recordRef: `product:${id}` })
      default:
        throw new Error(`Unknown mutate type: ${type}`)
    }
  }

  return { products, categories, loading, error, refresh, mutate }
}