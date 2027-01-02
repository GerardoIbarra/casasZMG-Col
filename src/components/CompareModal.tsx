import { useEffect } from 'react'
import {
  ArrowSquareOut,
  Gavel,
  Scales,
  ShieldWarning,
  Trash,
  Warning,
  X,
} from '@phosphor-icons/react'
import type { Property } from '../types'
import {
  CATEGORY_META,
  REMATE_BADGE_META,
  TRANSIT_BADGE_CLASS,
  formatMxn,
  getPricePerM2,
} from '../utils/format'

interface CompareModalProps {
  isOpen: boolean
  properties: Property[]
  onClose: () => void
  onRemove: (id: number) => void
  onClear: () => void
  onSelectProperty: (property: Property) => void
}

export function CompareModal({
  isOpen,
  properties,
  onClose,
  onRemove,
  onClear,
  onSelectProperty,
}: CompareModalProps) {
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const lowestPrice =
    properties.length > 1
      ? Math.min(...properties.map((p) => p.priceMin))
      : null

  const m2Values = properties
    .map((p) => getPricePerM2(p))
    .filter((v): v is number => v !== null)
  const bestM2 = m2Values.length > 1 ? Math.min(...m2Values) : null

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-title"
    >
      <button
        type="button"
        aria-label="Cerrar comparador"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px] cursor-default"
      />

      <div className="relative z-10 flex max-h-[90dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Scales size={20} weight="duotone" className="text-emerald-700" />
            <h2
              id="compare-title"
              className="text-base font-bold text-slate-900"
            >
              Comparador lado a lado ({properties.length}/3)
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {properties.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <Trash size={14} />
                <span>Limpiar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-5">
          {properties.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-400">
                <Scales size={26} />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">
                Aún no hay propiedades seleccionadas
              </h3>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Usa el botón de balanza en cualquier tarjeta o fila del catálogo
                para comparar hasta 3 opciones lado a lado.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="w-36 py-3 pr-3 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                      Campo
                    </th>
                    {properties.map((p) => (
                      <th key={p.id} className="p-3 text-left align-top">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 tabular-nums">
                                #{p.id}
                              </span>
                              {REMATE_BADGE_META[p.legalRisk] ? (
                                <span
                                  className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] ${REMATE_BADGE_META[p.legalRisk]!.className}`}
                                >
                                  {REMATE_BADGE_META[p.legalRisk]!.kind ===
                                  'gavel' ? (
                                    <Gavel size={10} weight="fill" />
                                  ) : REMATE_BADGE_META[p.legalRisk]!.kind ===
                                    'warning' ? (
                                    <Warning size={10} weight="fill" />
                                  ) : (
                                    <ShieldWarning size={10} weight="fill" />
                                  )}
                                  <span>
                                    {REMATE_BADGE_META[p.legalRisk]!.label}
                                  </span>
                                </span>
                              ) : (
                                <span
                                  className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${CATEGORY_META[p.category].badgeClass}`}
                                >
                                  {CATEGORY_META[p.category].shortLabel}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onClose()
                                onSelectProperty(p)
                              }}
                              className="mt-1.5 text-left text-sm font-bold text-slate-900 hover:text-emerald-800 cursor-pointer"
                            >
                              {p.colony}
                            </button>
                            <div className="font-normal text-slate-500">
                              {p.municipality}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemove(p.id)}
                            aria-label={`Quitar #${p.id}`}
                            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-700 cursor-pointer"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-3 pr-3 font-semibold text-slate-600">
                      Precio (MXN)
                    </td>
                    {properties.map((p) => {
                      const isBest =
                        lowestPrice !== null && p.priceMin === lowestPrice
                      return (
                        <td key={p.id} className="p-3">
                          <span
                            className={`font-mono text-sm font-bold tabular-nums ${
                              isBest ? 'text-emerald-700' : 'text-slate-900'
                            }`}
                          >
                            {p.priceMin === p.priceMax
                              ? formatMxn(p.priceMin)
                              : `${formatMxn(p.priceMin)} – ${formatMxn(p.priceMax)}`}
                          </span>
                          {isBest && (
                            <span className="ml-2 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                              Más bajo
                            </span>
                          )}
                          {p.priceNote && (
                            <div className="mt-0.5 text-[11px] text-slate-500">
                              {p.priceNote}
                            </div>
                          )}
                        </td>
                      )
                    })}
                  </tr>

                  <tr>
                    <td className="py-3 pr-3 font-semibold text-slate-600">
                      Precio / m²
                    </td>
                    {properties.map((p) => {
                      const val = getPricePerM2(p)
                      const isBest = bestM2 !== null && val === bestM2
                      return (
                        <td key={p.id} className="p-3 font-mono tabular-nums">
                          {val ? (
                            <>
                              <span
                                className={
                                  isBest
                                    ? 'font-bold text-emerald-700'
                                    : 'text-slate-800'
                                }
                              >
                                {formatMxn(val)}/m²
                              </span>
                              {isBest && (
                                <span className="ml-2 rounded bg-emerald-50 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-emerald-800">
                                  Mejor $/m²
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="text-slate-400">N/D</span>
                          )}
                        </td>
                      )
                    })}
                  </tr>

                  <tr>
                    <td className="py-3 pr-3 font-semibold text-slate-600">
                      Tipo
                    </td>
                    {properties.map((p) => (
                      <td key={p.id} className="p-3 text-slate-800">
                        {p.propertyType}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 pr-3 font-semibold text-slate-600">
                      Recámaras / Baños / Estac.
                    </td>
                    {properties.map((p) => (
                      <td key={p.id} className="p-3 text-slate-800 tabular-nums">
                        {p.bedrooms !== null ? `${p.bedrooms} rec` : 'N/D'} ·{' '}
                        {p.bathrooms !== null
                          ? `${p.bathrooms} ${p.bathrooms === 1 ? 'baño' : 'baños'}`
                          : 'N/D'}{' '}
                        · {p.parking !== null ? `${p.parking} estac.` : 'N/D'}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 pr-3 font-semibold text-slate-600">
                      Superficie const. / terr.
                    </td>
                    {properties.map((p) => (
                      <td key={p.id} className="p-3 text-slate-800 tabular-nums">
                        {p.areaM2 ? `${p.areaM2} m² const.` : 'N/D'}
                        {p.landM2 ? ` / ${p.landM2} m² terr.` : ''}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 pr-3 font-semibold text-slate-600">
                      Transporte
                    </td>
                    {properties.map((p) => (
                      <td key={p.id} className="p-3 align-top">
                        <div className="flex flex-wrap gap-1 mb-1">
                          {p.transitLines.map((line) => (
                            <span
                              key={line}
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${TRANSIT_BADGE_CLASS[line]}`}
                            >
                              {line}
                            </span>
                          ))}
                        </div>
                        <div className="text-[11px] leading-snug text-slate-600">
                          {p.transitRaw}
                        </div>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 pr-3 font-semibold text-slate-600">
                      Infonavit / Legal
                    </td>
                    {properties.map((p) => (
                      <td key={p.id} className="p-3 align-top">
                        <span
                          className={`inline-block rounded-md px-2 py-1 text-[11px] font-medium ${
                            p.infonavitStatus === 'confirmed'
                              ? 'bg-emerald-50 text-emerald-800'
                              : p.infonavitStatus === 'ask'
                                ? 'bg-amber-50 text-amber-800'
                                : 'bg-rose-50 text-rose-800'
                          }`}
                        >
                          {p.infonavitDetail}
                        </span>
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 pr-3 font-semibold text-slate-600">
                      Notas
                    </td>
                    {properties.map((p) => (
                      <td
                        key={p.id}
                        className="p-3 align-top text-[11px] text-slate-600"
                      >
                        {p.notes ?? '—'}
                      </td>
                    ))}
                  </tr>

                  <tr>
                    <td className="py-3 pr-3 font-semibold text-slate-600">
                      Anuncios
                    </td>
                    {properties.map((p) => (
                      <td key={p.id} className="p-3 align-top">
                        <div className="flex flex-wrap gap-1.5">
                          {p.links.map((link) => (
                            <a
                              key={link.url}
                              href={link.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-emerald-700"
                            >
                              <span>{link.portal}</span>
                              <ArrowSquareOut size={12} />
                            </a>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
