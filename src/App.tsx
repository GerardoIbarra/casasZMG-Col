import { useMemo, useState } from 'react'
import {
  Info,
  MagnifyingGlass,
  ShieldWarning,
  X,
} from '@phosphor-icons/react'
import { ChecklistAndPortalsView } from './components/ChecklistAndPortalsView'
import { CompareModal } from './components/CompareModal'
import { FilterBar } from './components/FilterBar'
import { MarketReferenceView } from './components/MarketReferenceView'
import { ProfileSummaryBar } from './components/ProfileSummaryBar'
import { PropertyCard } from './components/PropertyCard'
import { PropertyDetailDrawer } from './components/PropertyDetailDrawer'
import { PropertyTable } from './components/PropertyTable'
import { TopNav } from './components/TopNav'
import { ZmgMapView } from './components/ZmgMapView'
import {
  CHECKLIST_ITEMS,
  MAX_CATALOG_PRICE,
  PROPERTIES,
  SEARCH_PROFILE,
} from './data/catalog'
import { useBuyerState } from './hooks/useBuyerState'
import type {
  ActiveTab,
  CatalogViewMode,
  FilterState,
  Property,
} from './types'
import { getPricePerM2, matchesSearch } from './utils/format'

const DEFAULT_FILTERS: FilterState = {
  search: '',
  category: 'all',
  formalOnly: false,
  municipality: 'all',
  infonavit: 'all',
  transitLine: 'all',
  propertyType: 'all',
  maxPrice: MAX_CATALOG_PRICE,
  favoritesOnly: false,
  sort: 'catalog',
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog')
  const [viewMode, setViewMode] = useState<CatalogViewMode>('cards')
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(
    null,
  )
  const [compareOpen, setCompareOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const buyer = useBuyerState()

  const showToast = (message: string) => {
    setToast(message)
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev))
    }, 2600)
  }

  const updateFilters = (patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }))
  }

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS)
  }

  const activeQuickFilter = useMemo(() => {
    if (
      filters.category === 'top' &&
      filters.infonavit === 'all' &&
      !filters.formalOnly
    )
      return 'top'
    if (filters.infonavit === 'confirmed' && filters.category === 'all')
      return 'confirmed'
    if (filters.infonavit === 'ask' && filters.category === 'all') return 'ask'
    if (filters.category === 'houses-open' && filters.infonavit === 'all')
      return 'houses-open'
    if (filters.category === 'cash-only' && filters.infonavit === 'all')
      return 'cash-only'
    return null
  }, [filters])

  const handleQuickFilter = (
    key: 'top' | 'confirmed' | 'ask' | 'houses-open' | 'cash-only',
  ) => {
    if (activeQuickFilter === key) {
      resetFilters()
      return
    }
    if (key === 'top') {
      setFilters({ ...DEFAULT_FILTERS, category: 'top' })
    } else if (key === 'confirmed') {
      setFilters({ ...DEFAULT_FILTERS, infonavit: 'confirmed' })
    } else if (key === 'ask') {
      setFilters({ ...DEFAULT_FILTERS, infonavit: 'ask' })
    } else if (key === 'houses-open') {
      setFilters({ ...DEFAULT_FILTERS, category: 'houses-open' })
    } else {
      setFilters({ ...DEFAULT_FILTERS, category: 'cash-only' })
    }
  }

  const handleToggleCompare = (id: number) => {
    const ok = buyer.toggleCompare(id)
    if (!ok) {
      showToast('Máximo 3 propiedades simultáneas en el comparador.')
    }
  }

  const filteredProperties = useMemo(() => {
    const result = PROPERTIES.filter((property) => {
      if (filters.formalOnly && property.category === 'cash-only') return false
      if (filters.category !== 'all' && property.category !== filters.category)
        return false
      if (
        filters.municipality !== 'all' &&
        property.municipality !== filters.municipality
      )
        return false
      if (
        filters.infonavit !== 'all' &&
        property.infonavitStatus !== filters.infonavit
      )
        return false
      if (
        filters.transitLine !== 'all' &&
        !property.transitLines.includes(filters.transitLine)
      )
        return false
      if (
        filters.propertyType !== 'all' &&
        property.propertyType !== filters.propertyType
      )
        return false
      if (property.priceMin > filters.maxPrice) return false
      if (filters.favoritesOnly && !buyer.favorites.includes(property.id))
        return false
      if (!matchesSearch(property, filters.search)) return false
      return true
    })

    const sorted = [...result]
    switch (filters.sort) {
      case 'price-asc':
        sorted.sort((a, b) => a.priceMin - b.priceMin || a.id - b.id)
        break
      case 'price-desc':
        sorted.sort((a, b) => b.priceMin - a.priceMin || a.id - b.id)
        break
      case 'area-desc':
        sorted.sort(
          (a, b) => (b.areaM2 ?? -1) - (a.areaM2 ?? -1) || a.id - b.id,
        )
        break
      case 'price-m2-asc':
        sorted.sort((a, b) => {
          const av = getPricePerM2(a) ?? Number.POSITIVE_INFINITY
          const bv = getPricePerM2(b) ?? Number.POSITIVE_INFINITY
          return av - bv || a.id - b.id
        })
        break
      default:
        sorted.sort((a, b) => a.id - b.id)
    }

    return sorted
  }, [filters, buyer.favorites])

  const comparedProperties = useMemo(
    () =>
      buyer.compareIds
        .map((id) => PROPERTIES.find((p) => p.id === id))
        .filter((p): p is Property => Boolean(p)),
    [buyer.compareIds],
  )

  const checklistDone = CHECKLIST_ITEMS.filter(
    (item) => buyer.checkedChecklist[item.id],
  ).length

  const showingCashOnly =
    filters.category === 'cash-only' ||
    (!filters.formalOnly &&
      filteredProperties.some((p) => p.category === 'cash-only') &&
      filters.infonavit === 'no')

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[#F7F8FA] text-slate-900">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        totalCount={PROPERTIES.length}
        checklistDone={checklistDone}
        checklistTotal={CHECKLIST_ITEMS.length}
        favoritesCount={buyer.favorites.length}
        favoritesOnly={filters.favoritesOnly}
        onToggleFavoritesOnly={() =>
          updateFilters({ favoritesOnly: !filters.favoritesOnly })
        }
        compareCount={buyer.compareIds.length}
        onOpenCompare={() => setCompareOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 space-y-5 px-4 py-5 sm:px-6 sm:py-6">
        {activeTab === 'catalog' && (
          <>
            <ProfileSummaryBar
              properties={PROPERTIES}
              activeQuickFilter={activeQuickFilter}
              onQuickFilter={handleQuickFilter}
            />

            <FilterBar
              filters={filters}
              onChange={updateFilters}
              onReset={resetFilters}
              resultCount={filteredProperties.length}
              totalCount={PROPERTIES.length}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              onOpenMap={() => setActiveTab('map')}
              showViewToggle
            />

            {showingCashOnly && (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-900">
                <ShieldWarning
                  size={18}
                  weight="fill"
                  className="mt-0.5 shrink-0 text-rose-700"
                />
                <p className="leading-relaxed">
                  <strong>Aviso importante:</strong>{' '}
                  {SEARCH_PROFILE.cashOnlyWarning}
                </p>
              </div>
            )}

            {!showingCashOnly &&
              filteredProperties.some((p) => p.infonavitStatus === 'ask') && (
                <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
                  <Info
                    size={16}
                    className="mt-0.5 shrink-0 text-emerald-700"
                  />
                  <p className="leading-relaxed">
                    {SEARCH_PROFILE.generalNote}
                  </p>
                </div>
              )}

            {filteredProperties.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                  <MagnifyingGlass size={24} />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900">
                  Sin resultados con estos filtros
                </h3>
                <p className="mt-1 max-w-sm text-xs text-slate-500">
                  Prueba ampliar el precio máximo, cambiar de municipio o
                  desactivar algún filtro activo.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
                >
                  Limpiar filtros
                </button>
              </div>
            ) : viewMode === 'cards' ? (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredProperties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    isFavorite={buyer.favorites.includes(property.id)}
                    isCompared={buyer.compareIds.includes(property.id)}
                    compareFull={buyer.compareIds.length >= 3}
                    userStatus={buyer.statusById[property.id]}
                    hasNote={Boolean(buyer.notesById[property.id]?.trim())}
                    onToggleFavorite={buyer.toggleFavorite}
                    onToggleCompare={handleToggleCompare}
                    onSelect={setSelectedProperty}
                  />
                ))}
              </div>
            ) : (
              <PropertyTable
                properties={filteredProperties}
                favorites={buyer.favorites}
                compareIds={buyer.compareIds}
                statusById={buyer.statusById}
                onToggleFavorite={buyer.toggleFavorite}
                onToggleCompare={handleToggleCompare}
                onSelect={setSelectedProperty}
              />
            )}
          </>
        )}

        {activeTab === 'map' && (
          <>
            <FilterBar
              filters={filters}
              onChange={updateFilters}
              onReset={resetFilters}
              resultCount={filteredProperties.length}
              totalCount={PROPERTIES.length}
              showViewToggle={false}
            />
            <ZmgMapView
              properties={filteredProperties}
              onSelectProperty={setSelectedProperty}
            />
          </>
        )}

        {activeTab === 'reference' && <MarketReferenceView />}

        {activeTab === 'checklist' && (
          <ChecklistAndPortalsView
            checkedChecklist={buyer.checkedChecklist}
            onToggleChecklist={buyer.toggleChecklist}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            Datos recopilados del README de{' '}
            <a
              href="https://github.com/GerardoIbarra/casasZMG-Col"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-slate-700 underline underline-offset-2 hover:text-emerald-700"
            >
              GerardoIbarra/casasZMG-Col
            </a>{' '}
            ({SEARCH_PROFILE.updatedAt}).
          </span>
          <span>
            Favoritos, notas y checklist se guardan únicamente en tu navegador.
          </span>
        </div>
      </footer>

      <PropertyDetailDrawer
        property={selectedProperty}
        isFavorite={
          selectedProperty ? buyer.favorites.includes(selectedProperty.id) : false
        }
        isCompared={
          selectedProperty
            ? buyer.compareIds.includes(selectedProperty.id)
            : false
        }
        compareFull={buyer.compareIds.length >= 3}
        userStatus={
          selectedProperty
            ? (buyer.statusById[selectedProperty.id] ?? 'pending')
            : 'pending'
        }
        note={selectedProperty ? (buyer.notesById[selectedProperty.id] ?? '') : ''}
        onClose={() => setSelectedProperty(null)}
        onToggleFavorite={buyer.toggleFavorite}
        onToggleCompare={handleToggleCompare}
        onStatusChange={buyer.setPropertyStatus}
        onNoteChange={buyer.setNote}
      />

      <CompareModal
        isOpen={compareOpen}
        properties={comparedProperties}
        onClose={() => setCompareOpen(false)}
        onRemove={buyer.removeCompare}
        onClear={buyer.clearCompare}
        onSelectProperty={setSelectedProperty}
      />

      {toast && (
        <div
          role="status"
          className="fixed right-4 bottom-4 z-[1100] flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Cerrar aviso"
            className="text-slate-400 hover:text-white cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  )
}
