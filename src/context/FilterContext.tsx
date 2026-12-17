import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { filterSkus, skus, type Sku } from '../data/mock'

export type PortfolioFilters = {
  parentBrand: string
  category: string
  brand: string
  sku: string
  strategicRole: string
}

const emptyFilters: PortfolioFilters = {
  parentBrand: '',
  category: '',
  brand: '',
  sku: '',
  strategicRole: '',
}

type FilterContextValue = {
  filters: PortfolioFilters
  setFilter: <K extends keyof PortfolioFilters>(key: K, value: PortfolioFilters[K]) => void
  setFilters: (next: PortfolioFilters) => void
  clearFilters: () => void
  filteredSkus: Sku[]
  hasActiveFilters: boolean
}

const FilterContext = createContext<FilterContextValue | null>(null)

export function FilterProvider({ children }: { children: ReactNode }) {
  const [filters, setFiltersState] = useState<PortfolioFilters>(emptyFilters)

  const setFilter = useCallback(
    <K extends keyof PortfolioFilters>(key: K, value: PortfolioFilters[K]) => {
      setFiltersState((prev) => {
        const next = { ...prev, [key]: value }
        // Cascata: marca-mãe altera marcas disponíveis; limpa marca se ficar inválida
        if (key === 'parentBrand') {
          const brands = skus
            .filter((s) => !value || s.parentBrand === value)
            .map((s) => s.brand)
          if (next.brand && !brands.includes(next.brand)) next.brand = ''
        }
        if (key === 'category') {
          const brands = skus
            .filter((s) => !value || s.category === value)
            .filter((s) => !next.parentBrand || s.parentBrand === next.parentBrand)
            .map((s) => s.brand)
          if (next.brand && !brands.includes(next.brand)) next.brand = ''
        }
        return next
      })
    },
    [],
  )

  const setFilters = useCallback((next: PortfolioFilters) => {
    setFiltersState(next)
  }, [])

  const clearFilters = useCallback(() => {
    setFiltersState(emptyFilters)
  }, [])

  const filteredSkus = useMemo(() => filterSkus(skus, filters), [filters])

  const hasActiveFilters = Boolean(
    filters.parentBrand ||
      filters.category ||
      filters.brand ||
      filters.sku.trim() ||
      filters.strategicRole,
  )

  const value = useMemo(
    () => ({
      filters,
      setFilter,
      setFilters,
      clearFilters,
      filteredSkus,
      hasActiveFilters,
    }),
    [filters, setFilter, setFilters, clearFilters, filteredSkus, hasActiveFilters],
  )

  return <FilterContext.Provider value={value}>{children}</FilterContext.Provider>
}

export function usePortfolioFilters() {
  const ctx = useContext(FilterContext)
  if (!ctx) throw new Error('usePortfolioFilters must be used within FilterProvider')
  return ctx
}
