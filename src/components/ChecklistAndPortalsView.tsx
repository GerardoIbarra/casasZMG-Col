import {
  ArrowSquareOut,
  CheckCircle,
  Circle,
  Info,
  MagnifyingGlass,
  WarningCircle,
} from '@phosphor-icons/react'
import {
  CHECKLIST_ITEMS,
  PORTAL_SEARCHES,
  SEARCH_PROFILE,
} from '../data/catalog'

interface ChecklistAndPortalsViewProps {
  checkedChecklist: Record<string, boolean>
  onToggleChecklist: (id: string) => void
}

export function ChecklistAndPortalsView({
  checkedChecklist,
  onToggleChecklist,
}: ChecklistAndPortalsViewProps) {
  const completedCount = CHECKLIST_ITEMS.filter(
    (item) => checkedChecklist[item.id],
  ).length
  const pct = Math.round((completedCount / CHECKLIST_ITEMS.length) * 100)

  const mlLinks = PORTAL_SEARCHES.filter((l) => l.portal === 'Mercado Libre')
  const vvLinks = PORTAL_SEARCHES.filter((l) => l.portal === 'Vivanuncios')

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Left column: Checklist */}
      <section className="space-y-4 lg:col-span-7">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                Checklist antes de visitar o apartar
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                Tu progreso se guarda automáticamente en este navegador.
              </p>
            </div>
            <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-800 tabular-nums">
              {completedCount}/{CHECKLIST_ITEMS.length} · {pct}%
            </span>
          </div>

          {/* Progress bar */}
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-700 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          {/* Checklist items */}
          <ul className="mt-4 divide-y divide-slate-100">
            {CHECKLIST_ITEMS.map((item) => {
              const checked = Boolean(checkedChecklist[item.id])
              return (
                <li key={item.id} className="py-3 first:pt-1 last:pb-1">
                  <button
                    type="button"
                    onClick={() => onToggleChecklist(item.id)}
                    aria-pressed={checked}
                    className="flex w-full items-start gap-3 rounded-lg p-1.5 text-left transition-colors hover:bg-slate-50 cursor-pointer"
                  >
                    {checked ? (
                      <CheckCircle
                        size={20}
                        weight="fill"
                        className="mt-0.5 shrink-0 text-emerald-700"
                      />
                    ) : (
                      <Circle
                        size={20}
                        className="mt-0.5 shrink-0 text-slate-300"
                      />
                    )}
                    <div className="min-w-0">
                      <div
                        className={`text-sm font-semibold ${
                          checked
                            ? 'text-slate-400 line-through'
                            : 'text-slate-900'
                        }`}
                      >
                        {item.title}
                      </div>
                      <p
                        className={`mt-0.5 text-xs leading-relaxed ${
                          checked ? 'text-slate-400' : 'text-slate-600'
                        }`}
                      >
                        {item.detail}
                      </p>
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>

        {/* General note */}
        <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-700">
          <Info size={17} className="mt-0.5 shrink-0 text-emerald-700" />
          <p className="leading-relaxed">{SEARCH_PROFILE.generalNote}</p>
        </div>
      </section>

      {/* Right column: Portal searches */}
      <section className="space-y-4 lg:col-span-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2">
            <MagnifyingGlass
              size={18}
              weight="duotone"
              className="text-emerald-700"
            />
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Búsquedas verificadas
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">
            Enlaces directos prefiltrados para seguir monitoreando anuncios
            nuevos cada semana.
          </p>

          {/* Mercado Libre */}
          <div className="mt-4">
            <h3 className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Mercado Libre (≤ 1.5M MXN)
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2">
              {mlLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 transition-colors hover:border-emerald-700 hover:bg-emerald-50/60"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 group-hover:text-emerald-900">
                      {link.label}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {link.portal} · {link.scope}
                    </div>
                  </div>
                  <ArrowSquareOut
                    size={16}
                    className="text-slate-400 group-hover:text-emerald-700"
                  />
                </a>
              ))}
            </div>
          </div>

          {/* Vivanuncios */}
          <div className="mt-4">
            <h3 className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              Vivanuncios
            </h3>
            <div className="mt-2 grid grid-cols-1 gap-2">
              {vvLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 transition-colors hover:border-emerald-700 hover:bg-emerald-50/60"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900 group-hover:text-emerald-900">
                      {link.label}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {link.portal} · {link.scope}
                    </div>
                  </div>
                  <ArrowSquareOut
                    size={16}
                    className="text-slate-400 group-hover:text-emerald-700"
                  />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Anti-bot portal note */}
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          <WarningCircle
            size={17}
            weight="fill"
            className="mt-0.5 shrink-0 text-amber-700"
          />
          <div>
            <div className="font-bold">Nota sobre portales</div>
            <p className="mt-0.5 leading-relaxed">
              {SEARCH_PROFILE.portalNote}
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
