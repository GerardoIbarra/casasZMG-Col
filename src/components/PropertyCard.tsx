import {
  ArrowSquareOut,
  Bathtub,
  Bed,
  Buildings,
  Car,
  CheckCircle,
  Gavel,
  Heart,
  House,
  MapPin,
  Question,
  Ruler,
  Scales,
  ShieldWarning,
  Train,
  Warning,
} from '@phosphor-icons/react'
import type { Property, UserPropertyStatus } from '../types'
import {
  CATEGORY_META,
  LEGAL_RISK_LABEL,
  REMATE_BADGE_META,
  TRANSIT_BADGE_CLASS,
  USER_STATUS_META,
  formatMxn,
  getPricePerM2,
} from '../utils/format'

interface PropertyCardProps {
  property: Property
  isFavorite: boolean
  isCompared: boolean
  compareFull: boolean
  userStatus?: UserPropertyStatus
  hasNote: boolean
  onToggleFavorite: (id: number) => void
  onToggleCompare: (id: number) => void
  onSelect: (property: Property) => void
}

export function PropertyCard({
  property,
  isFavorite,
  isCompared,
  compareFull,
  userStatus,
  hasNote,
  onToggleFavorite,
  onToggleCompare,
  onSelect,
}: PropertyCardProps) {
  const cat = CATEGORY_META[property.category]
  const pricePerM2 = getPricePerM2(property)
  const isCashOnly = property.category === 'cash-only'
  const isHouse =
    property.propertyType === 'Casa' || property.propertyType === 'Casa dúplex'

  const priceDisplay =
    property.priceMin === property.priceMax
      ? formatMxn(property.priceMin)
      : `${formatMxn(property.priceMin)} – ${formatMxn(property.priceMax)}`

  return (
    <article
      className={`group flex h-full flex-col rounded-xl border bg-white p-4 transition-all hover:shadow-sm ${
        isCompared
          ? 'border-slate-900 ring-1 ring-slate-900'
          : isCashOnly
            ? 'border-rose-200/80 hover:border-rose-300'
            : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      {/* Top row: ID, category, user status, actions */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
            #{property.id}
          </span>
          {REMATE_BADGE_META[property.legalRisk] ? (
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] ${REMATE_BADGE_META[property.legalRisk]!.className}`}
            >
              {REMATE_BADGE_META[property.legalRisk]!.kind === 'gavel' ? (
                <Gavel size={11} weight="fill" />
              ) : REMATE_BADGE_META[property.legalRisk]!.kind === 'warning' ? (
                <Warning size={11} weight="fill" />
              ) : (
                <ShieldWarning size={11} weight="fill" />
              )}
              <span>{REMATE_BADGE_META[property.legalRisk]!.label}</span>
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${cat.badgeClass}`}
            >
              {cat.shortLabel}
            </span>
          )}
          {userStatus && userStatus !== 'pending' && (
            <span
              className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${USER_STATUS_META[userStatus].badgeClass}`}
            >
              {USER_STATUS_META[userStatus].label}
            </span>
          )}
          {hasNote && (
            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
              Nota
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => onToggleCompare(property.id)}
            disabled={!isCompared && compareFull}
            aria-pressed={isCompared}
            title={
              isCompared
                ? 'Quitar de comparación'
                : compareFull
                  ? 'Máximo 3 propiedades para comparar'
                  : 'Agregar a comparación'
            }
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40 ${
              isCompared
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-900'
            }`}
          >
            <Scales size={16} weight={isCompared ? 'fill' : 'regular'} />
          </button>
          <button
            type="button"
            onClick={() => onToggleFavorite(property.id)}
            aria-pressed={isFavorite}
            aria-label={
              isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'
            }
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
              isFavorite
                ? 'border-emerald-700 bg-emerald-50 text-emerald-700'
                : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-emerald-700'
            }`}
          >
            <Heart size={16} weight={isFavorite ? 'fill' : 'regular'} />
          </button>
        </div>
      </div>

      {/* Location heading */}
      <div className="mt-3">
        <h3 className="text-base font-bold leading-snug text-slate-900">
          <button
            type="button"
            onClick={() => onSelect(property)}
            className="text-left hover:text-emerald-800 transition-colors cursor-pointer"
          >
            {property.colony}
          </button>
        </h3>
        <div className="mt-0.5 flex items-start gap-1 text-xs text-slate-500">
          <MapPin size={13} className="mt-0.5 shrink-0 text-slate-400" />
          <span>
            <strong className="font-medium text-slate-700">
              {property.municipality}
            </strong>
            {property.municipalityNote ? ` (${property.municipalityNote})` : ''}
            {property.address ? ` · ${property.address}` : ''}
          </span>
        </div>
      </div>

      {/* Price */}
      <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 border-t border-slate-100 pt-3">
        <div>
          <div className="font-mono text-lg font-bold tracking-tight text-slate-900 tabular-nums">
            {priceDisplay}
          </div>
          {property.priceNote && (
            <div className="mt-0.5 text-[11px] font-medium text-slate-600">
              {property.priceNote}
            </div>
          )}
        </div>
        {pricePerM2 && (
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 tabular-nums">
            {formatMxn(pricePerM2)}/m²
          </span>
        )}
      </div>

      {/* Specs row */}
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1 font-medium text-slate-800">
          {isHouse ? <House size={14} /> : <Buildings size={14} />}
          {property.propertyType}
        </span>
        {property.bedrooms !== null && (
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Bed size={14} className="text-slate-400" />
            {property.bedrooms} rec
          </span>
        )}
        {property.bathrooms !== null && (
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Bathtub size={14} className="text-slate-400" />
            {property.bathrooms} {property.bathrooms === 1 ? 'baño' : 'baños'}
          </span>
        )}
        {property.parking !== null && (
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Car size={14} className="text-slate-400" />
            {property.parking} estac.
          </span>
        )}
        {property.areaM2 !== null && (
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Ruler size={14} className="text-slate-400" />
            {property.areaM2} m² const.
          </span>
        )}
        {property.landM2 !== null && (
          <span className="inline-flex items-center gap-1 text-slate-500 tabular-nums">
            / {property.landM2} m² terr.
          </span>
        )}
      </div>

      {/* Transit */}
      <div className="mt-3 rounded-lg bg-slate-50 p-2.5">
        <div className="flex flex-wrap items-center gap-1">
          <Train size={13} className="mr-0.5 text-slate-500" />
          {property.transitLines.length > 0 ? (
            property.transitLines.map((line) => (
              <span
                key={line}
                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${TRANSIT_BADGE_CLASS[line]}`}
              >
                {line}
              </span>
            ))
          ) : (
            <span className="text-[10px] font-semibold text-slate-500">
              Sin línea asignada
            </span>
          )}
        </div>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-600">
          {property.transitRaw}
        </p>
      </div>

      {/* Infonavit / Legal status */}
      <div className="mt-3">
        {property.infonavitStatus === 'confirmed' && (
          <div className="inline-flex items-start gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-900">
            <CheckCircle
              size={15}
              weight="fill"
              className="mt-0.5 shrink-0 text-emerald-700"
            />
            <span>{property.infonavitDetail}</span>
          </div>
        )}
        {property.infonavitStatus === 'ask' && (
          <div className="inline-flex items-start gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-900">
            <Question
              size={15}
              weight="fill"
              className="mt-0.5 shrink-0 text-amber-700"
            />
            <span>Infonavit: {property.infonavitDetail}</span>
          </div>
        )}
        {property.infonavitStatus === 'no' && (
          <div className="inline-flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-900">
            <ShieldWarning
              size={15}
              weight="fill"
              className="mt-0.5 shrink-0 text-rose-700"
            />
            <span>
              <strong>{LEGAL_RISK_LABEL[property.legalRisk]}:</strong>{' '}
              {property.infonavitDetail}
            </span>
          </div>
        )}
      </div>

      {property.notes && (
        <p className="mt-2 mb-3 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
          Nota: {property.notes}
        </p>
      )}
      {!property.notes && <div className="mb-3" />}

      {/* Footer actions */}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
        <button
          type="button"
          onClick={() => onSelect(property)}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-emerald-700 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
        >
          Ver detalle
        </button>

        <div className="flex flex-wrap items-center gap-1.5">
          {property.links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-emerald-700"
            >
              <span>{link.portal}</span>
              <ArrowSquareOut size={13} />
            </a>
          ))}
        </div>
      </div>
    </article>
  )
}
