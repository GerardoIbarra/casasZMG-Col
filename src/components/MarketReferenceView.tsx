import { useState } from 'react'
import { Info } from '@phosphor-icons/react'
import { MARKET_REFERENCES } from '../data/catalog'
import { formatCompactMxn, formatMxn } from '../utils/format'

type ZoneFilter = 'all' | 'Cerca de Plaza del Sol' | 'Corredor Revolución / L3'

const MAX_SCALE = 5_000_000
const BUDGET_PCT = (1_500_000 / MAX_SCALE) * 100
const COFINAVIT_MIN_PCT = (1_800_000 / MAX_SCALE) * 100
const COFINAVIT_MAX_PCT = (2_100_000 / MAX_SCALE) * 100

export function MarketReferenceView() {
  const [zone, setZone] = useState<ZoneFilter>('all')

  const filtered =
    zone === 'all'
      ? MARKET_REFERENCES
      : MARKET_REFERENCES.filter((r) => r.zone === zone)

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Referencia de precios reales mínimos (&gt; $1.5M MXN)
        </h2>
        <p className="mt-1 max-w-3xl text-sm text-slate-600">
          Precios de entrada reales (sin remates bancarios ni “solo contado”)
          verificados en colonias bonitas durante la búsqueda. La banda azulada
          muestra el rango estimado de{' '}
          <strong className="font-semibold text-slate-800">
            Cofinavit ($1.8M – $2.1M)
          </strong>{' '}
          si decides ampliar presupuesto.
        </p>

        {/* Zone filter pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {(
            [
              'all',
              'Cerca de Plaza del Sol',
              'Corredor Revolución / L3',
            ] as ZoneFilter[]
          ).map((z) => {
            const isActive = zone === z
            return (
              <button
                key={z}
                type="button"
                onClick={() => setZone(z)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'border-emerald-700 bg-emerald-700 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {z === 'all' ? `Todas (${MARKET_REFERENCES.length})` : z}
              </button>
            )
          })}
        </div>
      </div>

      {/* Horizontal comparison chart */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="h-3 w-0.5 bg-emerald-700" />
              Presupuesto actual: <strong className="font-mono">$1.5M</strong>
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-700">
              <span className="h-3 w-3 rounded-sm bg-sky-100 border border-sky-300" />
              Rango Cofinavit: <strong className="font-mono">$1.8M – $2.1M</strong>
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-500">
            Escala: $0 – $5M MXN
          </span>
        </div>

        <div className="space-y-4">
          {filtered.map((item) => {
            const minPct = Math.min((item.priceMin / MAX_SCALE) * 100, 100)
            const maxPct = Math.min((item.priceMax / MAX_SCALE) * 100, 100)
            const diffFromBudget = item.priceMin - 1_500_000
            const inCofinavit = item.priceMin <= 2_100_000

            return (
              <div
                key={item.id}
                className="grid grid-cols-1 gap-2 border-b border-slate-100 pb-4 last:border-b-0 last:pb-0 md:grid-cols-[260px_1fr_190px] md:items-center md:gap-4"
              >
                {/* Colony label */}
                <div className="min-w-0">
                  <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                    {item.zone}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 leading-snug">
                    {item.colony}
                  </div>
                  <div className="text-xs text-slate-500">
                    {item.propertySummary}
                  </div>
                </div>

                {/* Bar track */}
                <div className="relative h-8 w-full rounded-lg bg-slate-100 overflow-hidden">
                  {/* Cofinavit band */}
                  <div
                    className="absolute inset-y-0 bg-sky-100/80 border-x border-sky-300/70"
                    style={{
                      left: `${COFINAVIT_MIN_PCT}%`,
                      width: `${COFINAVIT_MAX_PCT - COFINAVIT_MIN_PCT}%`,
                    }}
                  />

                  {/* Current budget line */}
                  <div
                    className="absolute inset-y-0 z-10 w-0.5 bg-emerald-700"
                    style={{ left: `${BUDGET_PCT}%` }}
                  />

                  {/* Entry price bar */}
                  <div
                    className={`absolute top-1.5 bottom-1.5 rounded-r-md transition-all ${
                      inCofinavit ? 'bg-sky-700' : 'bg-slate-700'
                    }`}
                    style={{
                      left: 0,
                      width: `${minPct}%`,
                    }}
                  />

                  {/* Range extension if max > min */}
                  {maxPct > minPct && (
                    <div
                      className={`absolute top-2.5 bottom-2.5 rounded-r-sm ${
                        inCofinavit ? 'bg-sky-400/70' : 'bg-slate-400/60'
                      }`}
                      style={{
                        left: `${minPct}%`,
                        width: `${Math.max(maxPct - minPct, 1)}%`,
                      }}
                    />
                  )}
                </div>

                {/* Price text + delta */}
                <div className="md:text-right">
                  <div className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                    {item.priceLabel}
                  </div>
                  <div
                    className={`mt-0.5 text-[11px] font-medium tabular-nums ${
                      inCofinavit ? 'text-sky-800' : 'text-slate-500'
                    }`}
                  >
                    +{formatCompactMxn(diffFromBudget)} sobre $1.5M
                    {inCofinavit ? ' · viable Cofinavit' : ''}
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Bottom insight */}
        <div className="mt-5 flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-xs text-sky-900">
          <Info size={16} className="mt-0.5 shrink-0 text-sky-700" />
          <span>
            <strong>Lectura rápida:</strong> Las colonias más cercanas a tu
            tope actual son <strong>El Rosario</strong> (
            {formatMxn(1_630_000)}, apenas +$130k) y{' '}
            <strong>Camichines Alborada / Lomas de San Pedrito</strong> (
            {formatMxn(1_630_900)} – {formatMxn(1_696_000)}). Si calificas a
            Cofinavit, también entran las opciones de entrada cerca de{' '}
            <strong>Plaza del Sol</strong> (~$1.9M+).
          </span>
        </div>
      </div>
    </div>
  )
}
