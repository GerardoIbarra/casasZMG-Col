import { useState } from 'react'
import {
  Briefcase,
  CaretDown,
  CaretUp,
  CheckCircle,
  CurrencyDollar,
  House,
  HouseLine,
  IdentificationCard,
  Question,
  ShieldWarning,
  Star,
  Train,
  WarningCircle,
} from '@phosphor-icons/react'
import { SEARCH_PROFILE } from '../data/catalog'
import type { Property } from '../types'
import { formatMxn } from '../utils/format'

interface ProfileSummaryBarProps {
  properties: Property[]
  activeQuickFilter: string | null
  onQuickFilter: (
    key: 'top' | 'confirmed' | 'ask' | 'houses-open' | 'cash-only',
  ) => void
}

export function ProfileSummaryBar({
  properties,
  activeQuickFilter,
  onQuickFilter,
}: ProfileSummaryBarProps) {
  const [profileExpanded, setProfileExpanded] = useState(false)

  const underBudgetCount = properties.filter(
    (p) => p.priceMin <= SEARCH_PROFILE.budgetMax,
  ).length
  const topCount = properties.filter((p) => p.category === 'top').length
  const confirmedCount = properties.filter(
    (p) => p.infonavitStatus === 'confirmed',
  ).length
  const askCount = properties.filter((p) => p.infonavitStatus === 'ask').length
  const openHousesCount = properties.filter(
    (p) => p.category === 'houses-open',
  ).length
  const cashOnlyCount = properties.filter(
    (p) => p.category === 'cash-only',
  ).length

  const profileFacts = [
    {
      icon: CurrencyDollar,
      label: 'Presupuesto máx.',
      value: formatMxn(SEARCH_PROFILE.budgetMax),
    },
    {
      icon: IdentificationCard,
      label: 'Crédito',
      value: SEARCH_PROFILE.credit,
    },
    {
      icon: Briefcase,
      label: 'Trabajo actual',
      value: SEARCH_PROFILE.work,
    },
    {
      icon: HouseLine,
      label: 'Renta actual',
      value: SEARCH_PROFILE.currentRent,
    },
    {
      icon: Train,
      label: 'Movilidad',
      value: 'Sin carro (L1–L4, Mi Macro)',
    },
    {
      icon: WarningCircle,
      label: 'Preferencia',
      value: SEARCH_PROFILE.preference,
    },
  ]

  const kpis: {
    key: 'top' | 'confirmed' | 'ask' | 'houses-open' | 'cash-only'
    label: string
    sub: string
    count: number
    icon: typeof Star
    accent: string
    activeRing: string
  }[] = [
    {
      key: 'top',
      label: 'Top recomendadas',
      sub: 'Mejor equilibrio ≤ $1.5M',
      count: topCount,
      icon: Star,
      accent: 'text-emerald-700 bg-emerald-50',
      activeRing: 'border-emerald-700 ring-1 ring-emerald-700 bg-emerald-50/40',
    },
    {
      key: 'confirmed',
      label: 'Infonavit confirmado',
      sub: 'Incluye casas y deptos',
      count: confirmedCount,
      icon: CheckCircle,
      accent: 'text-sky-700 bg-sky-50',
      activeRing: 'border-sky-700 ring-1 ring-sky-700 bg-sky-50/40',
    },
    {
      key: 'ask',
      label: 'Por confirmar crédito',
      sub: 'Ventas formales sin leyenda',
      count: askCount,
      icon: Question,
      accent: 'text-slate-700 bg-slate-100',
      activeRing: 'border-slate-700 ring-1 ring-slate-700 bg-slate-100/70',
    },
    {
      key: 'houses-open',
      label: 'Casas sin tope',
      sub: 'Formales de $2M a $14.5M',
      count: openHousesCount,
      icon: House,
      accent: 'text-indigo-700 bg-indigo-50',
      activeRing: 'border-indigo-700 ring-1 ring-indigo-700 bg-indigo-50/40',
    },
    {
      key: 'cash-only',
      label: 'Remates / Contado',
      sub: 'NO aceptan Infonavit',
      count: cashOnlyCount,
      icon: ShieldWarning,
      accent: 'text-rose-700 bg-rose-50',
      activeRing: 'border-rose-700 ring-1 ring-rose-700 bg-rose-50/40',
    },
  ]

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Casas y Departamentos en Venta — ZMG
            </h1>
            <p className="max-w-3xl text-sm text-slate-600">
              Recopilación verificada en{' '}
              <span className="font-medium text-slate-800">
                {SEARCH_PROFILE.updatedAt.toLowerCase()}
              </span>{' '}
              en Inmuebles24, Vivanuncios y Mercado Libre. Total:{' '}
              <span className="font-semibold text-slate-900 tabular-nums">
                {SEARCH_PROFILE.totalCount} opciones únicas
              </span>{' '}
              ({underBudgetCount} hasta $1.5M + {SEARCH_PROFILE.openHousesCount}{' '}
              casas sin tope; {SEARCH_PROFILE.formalCount} ventas formales y{' '}
              {SEARCH_PROFILE.cashOnlyCount} remates / solo contado).
            </p>
          </div>

          <button
            type="button"
            onClick={() => setProfileExpanded((prev) => !prev)}
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 sm:hidden cursor-pointer"
          >
            <span>Perfil de búsqueda</span>
            {profileExpanded ? <CaretUp size={14} /> : <CaretDown size={14} />}
          </button>
        </div>

        {/* Profile facts grid: always visible on sm+, collapsible on mobile */}
        <div
          className={`mt-4 grid grid-cols-1 gap-2.5 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-3 ${
            profileExpanded ? 'grid' : 'hidden sm:grid'
          }`}
        >
          {profileFacts.map((fact) => {
            const Icon = fact.icon
            return (
              <div
                key={fact.label}
                className="flex items-start gap-2.5 rounded-lg bg-slate-50/80 px-3 py-2"
              >
                <Icon
                  size={16}
                  className="mt-0.5 shrink-0 text-emerald-700"
                  weight="duotone"
                />
                <div className="min-w-0">
                  <div className="text-[11px] font-medium text-slate-500">
                    {fact.label}
                  </div>
                  <div className="truncate text-xs font-semibold text-slate-800 sm:whitespace-normal">
                    {fact.value}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 5 clickable KPI quick filters */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          const isActive = activeQuickFilter === kpi.key
          return (
            <button
              key={kpi.key}
              type="button"
              onClick={() => onQuickFilter(kpi.key)}
              aria-pressed={isActive}
              className={`group flex flex-col justify-between rounded-xl border p-3.5 text-left transition-all cursor-pointer sm:p-4 ${
                isActive
                  ? kpi.activeRing
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg ${kpi.accent}`}
                >
                  <Icon size={18} weight={isActive ? 'fill' : 'duotone'} />
                </span>
                <span className="font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {kpi.count}
                </span>
              </div>
              <div className="mt-2.5">
                <div className="text-sm font-semibold text-slate-900">
                  {kpi.label}
                </div>
                <div className="text-xs text-slate-500">{kpi.sub}</div>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}
