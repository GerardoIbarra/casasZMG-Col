import { useEffect, useState } from 'react'
import {
  ArrowSquareOut,
  Bathtub,
  Bed,
  Calculator,
  Car,
  Check,
  CheckCircle,
  Copy,
  Gavel,
  Heart,
  MapPin,
  NotePencil,
  Path,
  Question,
  Ruler,
  Scales,
  ShieldWarning,
  Train,
  Warning,
  X,
} from '@phosphor-icons/react'
import { SEARCH_PROFILE } from '../data/catalog'
import type { Property, UserPropertyStatus } from '../types'
import {
  CATEGORY_META,
  LEGAL_RISK_LABEL,
  REMATE_BADGE_META,
  TRANSIT_BADGE_CLASS,
  USER_STATUS_META,
  buildGoogleMapsSearchUrl,
  buildInquiryMessage,
  buildTransitRouteUrl,
  formatMxn,
  getPricePerM2,
} from '../utils/format'

interface PropertyDetailDrawerProps {
  property: Property | null
  isFavorite: boolean
  isCompared: boolean
  compareFull: boolean
  userStatus: UserPropertyStatus
  note: string
  onClose: () => void
  onToggleFavorite: (id: number) => void
  onToggleCompare: (id: number) => void
  onStatusChange: (id: number, status: UserPropertyStatus) => void
  onNoteChange: (id: number, note: string) => void
}

const STATUS_OPTIONS: UserPropertyStatus[] = [
  'pending',
  'contacted',
  'visited',
  'discarded',
]

export function PropertyDetailDrawer({
  property,
  isFavorite,
  isCompared,
  compareFull,
  userStatus,
  note,
  onClose,
  onToggleFavorite,
  onToggleCompare,
  onStatusChange,
  onNoteChange,
}: PropertyDetailDrawerProps) {
  const [closingPct, setClosingPct] = useState(7)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setCopied(false)
  }, [property?.id])

  useEffect(() => {
    if (!property) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [property, onClose])

  if (!property) return null

  const cat = CATEGORY_META[property.category]
  const isCashOnly = property.category === 'cash-only'
  const pricePerM2 = getPricePerM2(property)
  const closingCostMin = Math.round((property.priceMin * closingPct) / 100)
  const totalWithClosing = property.priceMin + closingCostMin
  const inquiryMessage = buildInquiryMessage(property)
  const mapsUrl = buildGoogleMapsSearchUrl(property)
  const transitUrl = buildTransitRouteUrl(property)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inquiryMessage)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      // Fallback for clipboard restrictions
      const textarea = document.createElement('textarea')
      textarea.value = inquiryMessage
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Cerrar detalle"
        onClick={onClose}
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px] cursor-default"
      />

      {/* Drawer panel */}
      <div className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        {/* Sticky header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                #{property.id}
              </span>
              {REMATE_BADGE_META[property.legalRisk] ? (
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] ${REMATE_BADGE_META[property.legalRisk]!.className}`}
                >
                  {REMATE_BADGE_META[property.legalRisk]!.kind === 'gavel' ? (
                    <Gavel size={12} weight="fill" />
                  ) : REMATE_BADGE_META[property.legalRisk]!.kind ===
                    'warning' ? (
                    <Warning size={12} weight="fill" />
                  ) : (
                    <ShieldWarning size={12} weight="fill" />
                  )}
                  <span>{REMATE_BADGE_META[property.legalRisk]!.label}</span>
                </span>
              ) : (
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${cat.badgeClass}`}
                >
                  {cat.label}
                </span>
              )}
            </div>
            <h2
              id="drawer-title"
              className="mt-1.5 text-lg font-bold leading-tight text-slate-900"
            >
              {property.colony}
            </h2>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
              <MapPin size={13} className="shrink-0 text-slate-400" />
              <span>
                {property.municipality}
                {property.municipalityNote
                  ? ` (${property.municipalityNote})`
                  : ''}
                {property.address ? ` · ${property.address}` : ''}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Quick action bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleFavorite(property.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                isFavorite
                  ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart size={15} weight={isFavorite ? 'fill' : 'regular'} />
              <span>{isFavorite ? 'En favoritos' : 'Guardar'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleCompare(property.id)}
              disabled={!isCompared && compareFull}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 ${
                isCompared
                  ? 'border-slate-900 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Scales size={15} weight={isCompared ? 'fill' : 'regular'} />
              <span>{isCompared ? 'En comparador' : 'Comparar'}</span>
            </button>

            <div className="flex flex-wrap gap-1.5 ml-auto">
              {property.links.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                >
                  <span>{link.label}</span>
                  <ArrowSquareOut size={13} />
                </a>
              ))}
            </div>
          </div>

          {/* Cash-only warning banner */}
          {isCashOnly && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900">
              <div className="flex items-center gap-1.5 font-bold">
                <ShieldWarning size={16} weight="fill" className="text-rose-700" />
                <span>
                  {LEGAL_RISK_LABEL[property.legalRisk]} — NO acepta Infonavit
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-rose-800">
                {SEARCH_PROFILE.cashOnlyWarning}
              </p>
            </div>
          )}

          {/* Price & Specs */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <div className="text-[11px] font-medium text-slate-500">
                  Precio publicado
                </div>
                <div className="font-mono text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {property.priceMin === property.priceMax
                    ? formatMxn(property.priceMin)
                    : `${formatMxn(property.priceMin)} – ${formatMxn(property.priceMax)}`}
                </div>
                {property.priceNote && (
                  <div className="mt-0.5 text-xs font-medium text-slate-600">
                    {property.priceNote}
                  </div>
                )}
              </div>

              {pricePerM2 && (
                <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-right">
                  <div className="text-[10px] font-medium text-slate-500">
                    Precio / m²
                  </div>
                  <div className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                    {formatMxn(pricePerM2)}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Bed size={13} /> Recámaras
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {property.bedrooms ?? 'N/D'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Bathtub size={13} /> Baños
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {property.bathrooms ?? 'N/D'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Car size={13} /> Estac.
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {property.parking ?? 'N/D'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-2.5">
                <div className="flex items-center gap-1 text-[11px] text-slate-500">
                  <Ruler size={13} /> Superficie
                </div>
                <div className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                  {property.areaM2 ? `${property.areaM2} m²` : property.landM2 ? `${property.landM2} m² t.` : 'N/D'}
                </div>
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-600">{property.specsRaw}</p>
            {property.notes && (
              <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
                <strong>Nota del listado:</strong> {property.notes}
              </p>
            )}
          </div>

          {/* Infonavit & Legal Status */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Infonavit y situación legal
            </h3>
            {property.infonavitStatus === 'confirmed' && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                <CheckCircle
                  size={17}
                  weight="fill"
                  className="mt-0.5 shrink-0 text-emerald-700"
                />
                <span>
                  <strong>Confirmado en anuncio:</strong>{' '}
                  {property.infonavitDetail}
                </span>
              </div>
            )}
            {property.infonavitStatus === 'ask' && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <Question
                  size={17}
                  weight="fill"
                  className="mt-0.5 shrink-0 text-amber-700"
                />
                <span>
                  <strong>Confirmar con vendedor:</strong> Venta formal sin
                  leyenda de solo contado. Confirma si aceptan Infonavit
                  tradicional y escrituras libres de gravamen.
                </span>
              </div>
            )}
            {property.infonavitStatus === 'no' && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900">
                <ShieldWarning
                  size={17}
                  weight="fill"
                  className="mt-0.5 shrink-0 text-rose-700"
                />
                <span>{property.infonavitDetail}</span>
              </div>
            )}
          </div>

          {/* Transit + Google Maps links */}
          <div className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
              <Train size={14} /> Transporte y rutas en Maps
            </h3>
            <div className="rounded-xl border border-slate-200 bg-white p-3.5">
              <div className="flex flex-wrap gap-1.5">
                {property.transitLines.map((line) => (
                  <span
                    key={line}
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold ${TRANSIT_BADGE_CLASS[line]}`}
                  >
                    {line}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-700">
                {property.transitRaw}
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <MapPin size={14} />
                  <span>Abrir ubicación en Maps</span>
                </a>
                <a
                  href={transitUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-700 bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
                >
                  <Path size={14} />
                  <span>Ruta en transporte a Plaza del Sol</span>
                </a>
              </div>
            </div>
          </div>

          {/* Closing cost calculator for formal listings */}
          {!isCashOnly && (
            <div className="space-y-2.5">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                <Calculator size={14} /> Calculadora de gastos reales (5%–10%)
              </h3>
              <div className="rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-600">
                    Gastos notariales, avalúo e impuestos
                  </span>
                  <span className="font-mono font-bold text-emerald-800 tabular-nums">
                    {closingPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={10}
                  step={0.5}
                  value={closingPct}
                  onChange={(e) => setClosingPct(Number(e.target.value))}
                  className="mt-2 w-full accent-emerald-700 cursor-pointer"
                />
                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-xs">
                  <div>
                    <div className="text-[11px] text-slate-500">Precio base</div>
                    <div className="font-mono font-semibold text-slate-800 tabular-nums">
                      {formatMxn(property.priceMin)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500">
                      Extra ({closingPct}%)
                    </div>
                    <div className="font-mono font-semibold text-amber-800 tabular-nums">
                      +{formatMxn(closingCostMin)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-slate-500">Total real</div>
                    <div className="font-mono font-bold text-slate-900 tabular-nums">
                      {formatMxn(totalWithClosing)}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Pre-filled inquiry message */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Mensaje listo para el vendedor
              </h3>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check size={13} className="text-emerald-700" />
                    <span className="text-emerald-800">Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy size={13} />
                    <span>Copiar mensaje</span>
                  </>
                )}
              </button>
            </div>
            <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-sans text-xs leading-relaxed text-slate-700">
              {inquiryMessage}
            </pre>
          </div>

          {/* Personal tracking */}
          <div className="space-y-3 border-t border-slate-200 pt-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
              <NotePencil size={14} /> Tu seguimiento (guardado local)
            </h3>

            <div className="flex flex-wrap gap-1.5">
              {STATUS_OPTIONS.map((status) => {
                const isActive = userStatus === status
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => onStatusChange(property.id, status)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'border-emerald-700 bg-emerald-700 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {USER_STATUS_META[status].label}
                  </button>
                )
              })}
            </div>

            <div>
              <label
                htmlFor={`note-${property.id}`}
                className="mb-1 block text-xs font-medium text-slate-700"
              >
                Notas personales
              </label>
              <textarea
                id={`note-${property.id}`}
                rows={3}
                value={note}
                onChange={(e) => onNoteChange(property.id, e.target.value)}
                placeholder="Ej. ya envié WhatsApp, revisar ruido en la tarde, confirmar estacionamiento..."
                className="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
