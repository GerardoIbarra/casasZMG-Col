import {
  FunnelSimple,
  MagnifyingGlass,
  MapTrifold,
  Rows,
  SquaresFour,
  X,
} from '@phosphor-icons/react'
import { MAX_CATALOG_PRICE } from '../data/catalog'
import type {
  CatalogViewMode,
  FilterState,
  InfonavitStatus,
  Municipality,
  PropertyCategory,
  PropertyType,
  SortOption,
  TransitLine,
} from '../types'
import { CATEGORY_META, formatCompactMxn } from '../utils/format'

interface FilterBarProps {
  filters: FilterState
  onChange: (patch: Partial<FilterState>) => void
  onReset: () => void
  resultCount: number
  totalCount: number
  viewMode?: CatalogViewMode
  onViewModeChange?: (mode: CatalogViewMode) => void
  onOpenMap?: () => void
  showViewToggle?: boolean
}

const CATEGORIES: { value: 'all' | PropertyCategory; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'top', label: 'Top recomendadas' },
  { value: 'infonavit-transit', label: 'Tren + Infonavit' },
  { value: 'transit-ask', label: 'Tren · Preguntar' },
  { value: 'peripheral', label: 'Periféricas' },
  { value: 'houses-open', label: 'Casas (sin tope)' },
  { value: 'cash-only', label: 'Remates / Contado' },
]

const MUNICIPALITIES: Municipality[] = [
  'Guadalajara',
  'Zapopan',
  'Tlaquepaque',
  'Tonalá',
  'Tlajomulco',
]

const TRANSIT_LINES: TransitLine[] = [
  'L1',
  'L2',
  'L3',
  'L4',
  'Macro Calzada',
  'Macro Periférico',
  'Periférico',
]

const PROPERTY_TYPES: PropertyType[] = [
  'Depto',
  'Casa',
  'Suite / Loft',
  'Casa dúplex',
]

export function FilterBar({
  filters,
  onChange,
  onReset,
  resultCount,
  totalCount,
  viewMode = 'cards',
  onViewModeChange,
  onOpenMap,
  showViewToggle = true,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.category !== 'all' ||
    filters.formalOnly ||
    filters.municipality !== 'all' ||
    filters.infonavit !== 'all' ||
    filters.transitLine !== 'all' ||
    filters.propertyType !== 'all' ||
    filters.maxPrice < MAX_CATALOG_PRICE ||
    filters.favoritesOnly ||
    filters.sort !== 'catalog'

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4">
      {/* Row 1: Search + Formal switch + View toggle */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <MagnifyingGlass
            size={17}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Buscar colonia, calle, estación, portal o #ID..."
            aria-label="Buscar propiedades"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-9 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onChange({ search: '' })}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 select-none hover:bg-slate-100">
            <input
              type="checkbox"
              checked={filters.formalOnly}
              onChange={(e) =>
                onChange({
                  formalOnly: e.target.checked,
                  category:
                    e.target.checked && filters.category === 'cash-only'
                      ? 'all'
                      : filters.category,
                })
              }
              className="h-4 w-4 rounded border-slate-300 accent-emerald-700"
            />
            <span>Solo ventas formales (ocultar remates)</span>
          </label>

          {showViewToggle && onViewModeChange && (
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
              <button
                type="button"
                onClick={() => onViewModeChange('cards')}
                aria-pressed={viewMode === 'cards'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'cards'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <SquaresFour size={15} />
                <span>Tarjetas</span>
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('table')}
                aria-pressed={viewMode === 'table'}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Rows size={15} />
                <span>Tabla</span>
              </button>
              {onOpenMap && (
                <button
                  type="button"
                  onClick={onOpenMap}
                  className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 cursor-pointer"
                >
                  <MapTrifold size={15} />
                  <span>Mapa</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Quick budget presets + Category pills */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-slate-500">
          Presupuesto:
        </span>
        {(
          [
            { label: '≤ $900k', value: 900_000 },
            { label: '≤ $1.35M (Unamos)', value: 1_350_000 },
            { label: '≤ $1.5M', value: 1_500_000 },
            { label: 'Sin tope', value: MAX_CATALOG_PRICE },
          ] as const
        ).map((preset) => {
          const isActive = filters.maxPrice === preset.value
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() =>
                onChange({
                  maxPrice: preset.value,
                  category:
                    preset.value <= 1_500_000 &&
                    filters.category === 'houses-open'
                      ? 'all'
                      : filters.category,
                })
              }
              aria-pressed={isActive}
              className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
              }`}
            >
              {preset.label}
            </button>
          )
        })}
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
        {CATEGORIES.map((cat) => {
          const isActive = filters.category === cat.value
          const dotClass =
            cat.value !== 'all' ? CATEGORY_META[cat.value].dotClass : ''
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() =>
                onChange({
                  category: cat.value,
                  formalOnly:
                    cat.value === 'cash-only' ? false : filters.formalOnly,
                })
              }
              aria-pressed={isActive}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'border-emerald-700 bg-emerald-700 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {dotClass && (
                <span
                  className={`h-2 w-2 rounded-full ${
                    isActive ? 'bg-white' : dotClass
                  }`}
                />
              )}
              <span>
                {cat.value === 'all' ? `${cat.label} (${totalCount})` : cat.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Row 3: Selects + Max Price Slider + Sort */}
      <div className="grid grid-cols-2 gap-2.5 border-t border-slate-100 pt-3 sm:grid-cols-3 lg:grid-cols-6">
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-slate-600">
            Municipio
          </span>
          <select
            value={filters.municipality}
            onChange={(e) =>
              onChange({
                municipality: e.target.value as 'all' | Municipality,
              })
            }
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          >
            <option value="all">Todos</option>
            {MUNICIPALITIES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-slate-600">
            Infonavit
          </span>
          <select
            value={filters.infonavit}
            onChange={(e) =>
              onChange({
                infonavit: e.target.value as 'all' | InfonavitStatus,
              })
            }
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          >
            <option value="all">Todos</option>
            <option value="confirmed">Confirmado (SÍ)</option>
            <option value="ask">Preguntar</option>
            <option value="no">No acepta / contado</option>
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-slate-600">
            Transporte
          </span>
          <select
            value={filters.transitLine}
            onChange={(e) =>
              onChange({
                transitLine: e.target.value as 'all' | TransitLine,
              })
            }
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          >
            <option value="all">Todas las líneas</option>
            {TRANSIT_LINES.map((line) => (
              <option key={line} value={line}>
                {line}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-slate-600">Tipo</span>
          <select
            value={filters.propertyType}
            onChange={(e) =>
              onChange({
                propertyType: e.target.value as 'all' | PropertyType,
              })
            }
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          >
            <option value="all">Todos</option>
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="flex items-center justify-between text-[11px] font-medium text-slate-600">
            <span>Precio máx.</span>
            <span className="font-mono font-semibold text-emerald-800 tabular-nums">
              {filters.maxPrice >= MAX_CATALOG_PRICE
                ? 'Sin tope'
                : formatCompactMxn(filters.maxPrice)}
            </span>
          </span>
          <div className="flex h-[30px] items-center">
            <input
              type="range"
              min={300_000}
              max={MAX_CATALOG_PRICE}
              step={50_000}
              value={filters.maxPrice}
              onChange={(e) =>
                onChange({ maxPrice: Number(e.target.value) })
              }
              className="w-full accent-emerald-700 cursor-pointer"
            />
          </div>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-slate-600">
            Ordenar por
          </span>
          <select
            value={filters.sort}
            onChange={(e) =>
              onChange({ sort: e.target.value as SortOption })
            }
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
          >
            <option value="catalog">Orden catálogo</option>
            <option value="price-asc">Precio: menor a mayor</option>
            <option value="price-desc">Precio: mayor a menor</option>
            <option value="area-desc">Mayor superficie (m²)</option>
            <option value="price-m2-asc">Mejor $/m²</option>
          </select>
        </label>
      </div>

      {/* Results footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs">
        <div className="flex items-center gap-1.5 text-slate-600">
          <FunnelSimple size={14} className="text-slate-400" />
          <span>
            Mostrando{' '}
            <strong className="font-semibold text-slate-900 tabular-nums">
              {resultCount}
            </strong>{' '}
            de{' '}
            <span className="font-medium text-slate-700 tabular-nums">
              {totalCount}
            </span>{' '}
            opciones
          </span>
          {filters.favoritesOnly && (
            <span className="ml-1 rounded-md bg-emerald-50 px-1.5 py-0.5 font-medium text-emerald-800">
              Solo favoritos
            </span>
          )}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-50 cursor-pointer"
          >
            <X size={13} />
            <span>Limpiar filtros</span>
          </button>
        )}
      </div>
    </div>
  )
}
