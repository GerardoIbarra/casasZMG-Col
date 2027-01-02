import {
  Buildings,
  ChartBar,
  CheckSquare,
  Heart,
  MapTrifold,
  Scales,
} from '@phosphor-icons/react'
import type { ActiveTab } from '../types'

interface TopNavProps {
  activeTab: ActiveTab
  onSelectTab: (tab: ActiveTab) => void
  totalCount: number
  checklistDone: number
  checklistTotal: number
  favoritesCount: number
  favoritesOnly: boolean
  onToggleFavoritesOnly: () => void
  compareCount: number
  onOpenCompare: () => void
}

const NAV_ITEMS: {
  id: ActiveTab
  label: string
  shortLabel: string
  icon: typeof Buildings
}[] = [
  { id: 'catalog', label: 'Catálogo', shortLabel: 'Catálogo', icon: Buildings },
  { id: 'map', label: 'Mapa ZMG', shortLabel: 'Mapa', icon: MapTrifold },
  {
    id: 'reference',
    label: 'Referencia >$1.5M',
    shortLabel: '>$1.5M',
    icon: ChartBar,
  },
  {
    id: 'checklist',
    label: 'Checklist y Portales',
    shortLabel: 'Checklist',
    icon: CheckSquare,
  },
]

export function TopNav({
  activeTab,
  onSelectTab,
  totalCount,
  checklistDone,
  checklistTotal,
  favoritesCount,
  favoritesOnly,
  onToggleFavoritesOnly,
  compareCount,
  onOpenCompare,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand mark */}
        <button
          type="button"
          onClick={() => onSelectTab('catalog')}
          className="flex shrink-0 items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-700 text-white shadow-xs">
            <Buildings size={20} weight="bold" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[15px] font-bold tracking-tight text-slate-900">
              casasZMG
            </span>
            <span className="hidden font-mono text-[11px] font-medium text-slate-500 sm:inline tabular-nums">
              ZMG · ≤$1.5M + sin tope
            </span>
          </span>
        </button>

        {/* Desktop navigation */}
        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon size={16} weight={isActive ? 'fill' : 'regular'} />
                <span>{item.label}</span>
                {item.id === 'catalog' && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                      isActive
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {totalCount}
                  </span>
                )}
                {item.id === 'checklist' && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                      isActive
                        ? 'bg-emerald-700 text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {checklistDone}/{checklistTotal}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Right actions */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              onToggleFavoritesOnly()
              if (activeTab !== 'catalog' && activeTab !== 'map') {
                onSelectTab('catalog')
              }
            }}
            aria-pressed={favoritesOnly}
            title="Filtrar solo favoritos"
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              favoritesOnly
                ? 'border-emerald-700 bg-emerald-700 text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Heart
              size={16}
              weight={favoritesOnly || favoritesCount > 0 ? 'fill' : 'regular'}
              className={
                favoritesOnly
                  ? 'text-white'
                  : favoritesCount > 0
                    ? 'text-emerald-700'
                    : 'text-slate-500'
              }
            />
            <span className="hidden sm:inline">Favoritos</span>
            <span
              className={`font-mono text-xs tabular-nums ${
                favoritesOnly ? 'text-emerald-100' : 'text-slate-500'
              }`}
            >
              {favoritesCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCompare}
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
              compareCount > 0
                ? 'border-slate-900 bg-slate-900 text-white hover:bg-slate-800'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <Scales size={16} weight={compareCount > 0 ? 'fill' : 'regular'} />
            <span className="hidden sm:inline">Comparar</span>
            <span
              className={`font-mono text-xs tabular-nums ${
                compareCount > 0 ? 'text-slate-300' : 'text-slate-500'
              }`}
            >
              {compareCount}/3
            </span>
          </button>
        </div>
      </div>

      {/* Mobile tab bar */}
      <nav
        aria-label="Navegación móvil"
        className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-3 py-1.5 md:hidden no-scrollbar"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const isActive = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon size={14} weight={isActive ? 'fill' : 'regular'} />
              <span>{item.shortLabel}</span>
              {item.id === 'catalog' && (
                <span className="font-mono text-[10px] opacity-75 tabular-nums">
                  {totalCount}
                </span>
              )}
              {item.id === 'checklist' && (
                <span className="font-mono text-[10px] opacity-75 tabular-nums">
                  {checklistDone}/{checklistTotal}
                </span>
              )}
            </button>
          )
        })}
      </nav>
    </header>
  )
}
