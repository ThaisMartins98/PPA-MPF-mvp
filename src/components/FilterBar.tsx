import { useEffect, useState, type FormEvent } from 'react'
import { strategicPapers, skus, uniqueValues } from '../data/mock'
import {
  usePortfolioFilters,
  type PortfolioFilters,
} from '../context/FilterContext'
import { useConfirmedActions } from '../context/ConfirmedActionsContext'
import { FloraButton } from './dsgb/FloraButton'
import { FloraSelect } from './dsgb/FloraSelect'
import iconFilter from '../assets/gport/icon-filter.svg'
import iconClose from '../assets/gport/icon-close.svg'
import iconSearch from '../assets/gport/icon-search.svg'

const CHIP_LABEL: Record<keyof PortfolioFilters, string> = {
  parentBrand: 'Marca-mãe',
  category: 'Categoria',
  brand: 'Marca',
  strategicRole: 'Papel',
  sku: 'SKU',
}

const CHIP_KEYS: (keyof PortfolioFilters)[] = [
  'parentBrand',
  'category',
  'brand',
  'strategicRole',
  'sku',
]

export function FilterBar() {
  const { filters, setFilter, setFilters, clearFilters, filteredSkus, hasActiveFilters } =
    usePortfolioFilters()
  const { confirmed } = useConfirmedActions()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<PortfolioFilters>(filters)

  const parentBrands = uniqueValues(skus, 'parentBrand')
  const categories = uniqueValues(skus, 'category')

  const brands = uniqueValues(
    skus.filter((s) => {
      if (draft.parentBrand && s.parentBrand !== draft.parentBrand) return false
      if (draft.category && s.category !== draft.category) return false
      return true
    }),
    'brand',
  )

  const chips = CHIP_KEYS.flatMap((key) => {
    const value = filters[key].trim()
    if (!value) return []
    return [{ key, label: CHIP_LABEL[key], value }]
  })

  function openDrawer() {
    setDraft(filters)
    setOpen(true)
  }

  function closeDrawer() {
    setOpen(false)
  }

  function setDraftField<K extends keyof PortfolioFilters>(key: K, value: PortfolioFilters[K]) {
    setDraft((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'parentBrand' || key === 'category') {
        const valid = skus
          .filter((s) => !next.parentBrand || s.parentBrand === next.parentBrand)
          .filter((s) => !next.category || s.category === next.category)
          .map((s) => s.brand)
        if (next.brand && !valid.includes(next.brand)) next.brand = ''
      }
      return next
    })
  }

  function clearDraft() {
    setDraft({
      parentBrand: '',
      category: '',
      brand: '',
      strategicRole: '',
      sku: filters.sku,
    })
  }

  function applyDraft() {
    setFilters({ ...draft, sku: filters.sku })
    setOpen(false)
  }

  function onSearchSubmit(e: FormEvent) {
    e.preventDefault()
  }

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="recorte-bar">
      <div className="recorte-strip">
        <div className="recorte-strip-main">
          <form className="recorte-search" onSubmit={onSearchSubmit} role="search">
            <label htmlFor="recorte-sku-search" className="sr-only">
              Buscar SKU
            </label>
            <input
              id="recorte-sku-search"
              type="search"
              className="recorte-search-input"
              placeholder="Buscar:"
              value={filters.sku}
              onChange={(e) => setFilter('sku', e.target.value)}
              autoComplete="off"
            />
            <button type="submit" className="recorte-search-btn" aria-label="Buscar">
              <span className="recorte-icon">
                <img src={iconSearch} alt="" />
              </span>
            </button>
          </form>
          <p className="recorte-summary" aria-live="polite">
            <strong>
              {filteredSkus.length} de {skus.length} SKUs
            </strong>
            <span aria-hidden> · </span>
            <span>Abra o filtro para restringir a amostra</span>
            {confirmed.length > 0
              ? ` · ${confirmed.length} ${confirmed.length === 1 ? 'ação confirmada' : 'ações confirmadas'}`
              : ''}
          </p>
        </div>

        <button
          type="button"
          className={`recorte-filter-btn${open || hasActiveFilters ? ' is-on' : ''}`}
          aria-expanded={open}
          aria-controls="recorte-drawer"
          onClick={openDrawer}
        >
          Filtrar
          <span className="recorte-icon">
            <img src={iconFilter} alt="" />
          </span>
        </button>
      </div>

      {chips.length > 0 ? (
        <div className="recorte-chips" aria-label="Recorte do portfólio">
          {chips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              className="recorte-chip"
              onClick={() => setFilter(chip.key, '')}
              title={`Remover ${chip.label}`}
            >
              <span>
                {chip.label}: {chip.value}
              </span>
              <span aria-hidden>×</span>
            </button>
          ))}
          {hasActiveFilters ? (
            <button type="button" className="recorte-clear" onClick={() => clearFilters()}>
              Limpar recorte
            </button>
          ) : null}
        </div>
      ) : null}

      {open ? (
        <div
          className="recorte-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDrawer()
          }}
        >
          <aside
            id="recorte-drawer"
            className="recorte-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="recorte-drawer-title"
          >
            <header className="recorte-drawer-head">
              <h2 id="recorte-drawer-title">Filtrar</h2>
              <button type="button" className="recorte-drawer-close" onClick={closeDrawer} aria-label="Fechar">
                <span className="recorte-icon recorte-icon--lg">
                  <img src={iconClose} alt="" />
                </span>
              </button>
            </header>

            <div className="recorte-drawer-body">
              <p className="recorte-drawer-section">Recorte do portfólio</p>
              <FloraSelect
                id="filter-parent-brand"
                label="Marca-mãe"
                value={draft.parentBrand}
                onChange={(e) => setDraftField('parentBrand', e.target.value)}
                options={[
                  { value: '', label: 'Selecione' },
                  ...parentBrands.map((v) => ({ value: v, label: v })),
                ]}
              />
              <FloraSelect
                id="filter-category"
                label="Categoria"
                value={draft.category}
                onChange={(e) => setDraftField('category', e.target.value)}
                options={[
                  { value: '', label: 'Selecione' },
                  ...categories.map((v) => ({ value: v, label: v })),
                ]}
              />
              <FloraSelect
                id="filter-brand"
                label="Marca"
                value={draft.brand}
                onChange={(e) => setDraftField('brand', e.target.value)}
                options={[
                  { value: '', label: 'Selecione' },
                  ...brands.map((v) => ({ value: v, label: v })),
                ]}
              />
              <FloraSelect
                id="filter-role"
                label="Papel estratégico"
                value={draft.strategicRole}
                onChange={(e) => setDraftField('strategicRole', e.target.value)}
                options={[
                  { value: '', label: 'Selecione' },
                  ...strategicPapers.map((p) => ({ value: p.role, label: p.role })),
                ]}
              />
            </div>

            <footer className="recorte-drawer-foot">
              <FloraButton type="button" variant="ghost" size="md" onClick={clearDraft}>
                Limpar filtros
              </FloraButton>
              <FloraButton type="button" variant="primary" size="md" onClick={applyDraft}>
                Aplicar filtros
              </FloraButton>
            </footer>
          </aside>
        </div>
      ) : null}
    </div>
  )
}
