import {
  ArrowSquareOut,
  CheckCircle,
  Gavel,
  Heart,
  Question,
  Scales,
  ShieldWarning,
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

interface PropertyTableProps {
  properties: Property[]
  favorites: number[]
  compareIds: number[]
  statusById: Record<number, UserPropertyStatus>
  onToggleFavorite: (id: number) => void
  onToggleCompare: (id: number) => void
  onSelect: (property: Property) => void
}

export function PropertyTable({
  properties,
  favorites,
  compareIds,
  statusById,
  onToggleFavorite,
  onToggleCompare,
  onSelect,
}: PropertyTableProps) {
  const compareFull = compareIds.length >= 3

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-3 py-3 w-12">#</th>
              <th className="px-3 py-3">Colonia / Municipio</th>
              <th className="px-3 py-3">Tipo y tamaño</th>
              <th className="px-3 py-3 text-right">Precio (MXN)</th>
              <th className="px-3 py-3">Transporte</th>
              <th className="px-3 py-3">Infonavit / Estatus</th>
              <th className="px-3 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {properties.map((property) => {
              const cat = CATEGORY_META[property.category]
              const pricePerM2 = getPricePerM2(property)
              const isFavorite = favorites.includes(property.id)
              const isCompared = compareIds.includes(property.id)
              const userStatus = statusById[property.id]
              const priceDisplay =
                property.priceMin === property.priceMax
                  ? formatMxn(property.priceMin)
                  : `${formatMxn(property.priceMin)} – ${formatMxn(property.priceMax)}`

              return (
                <tr
                  key={property.id}
                  className={`transition-colors hover:bg-slate-50/80 ${
                    isCompared ? 'bg-emerald-50/40' : ''
                  }`}
                >
                  <td className="px-3 py-3 align-top font-mono font-semibold text-slate-600 tabular-nums">
                    #{property.id}
                  </td>

                  <td className="px-3 py-3 align-top max-w-[220px]">
                    <button
                      type="button"
                      onClick={() => onSelect(property)}
                      className="text-left font-semibold text-slate-900 hover:text-emerald-800 cursor-pointer"
                    >
                      {property.colony}
                    </button>
                    <div className="mt-0.5 text-slate-500">
                      {property.municipality}
                      {property.municipalityNote
                        ? ` (${property.municipalityNote})`
                        : ''}
                    </div>
                    {property.address && (
                      <div className="text-[11px] text-slate-400">
                        {property.address}
                      </div>
                    )}
                    <div className="mt-1 flex flex-wrap gap-1">
                      {REMATE_BADGE_META[property.legalRisk] ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] ${REMATE_BADGE_META[property.legalRisk]!.className}`}
                        >
                          {REMATE_BADGE_META[property.legalRisk]!.kind ===
                          'gavel' ? (
                            <Gavel size={10} weight="fill" />
                          ) : REMATE_BADGE_META[property.legalRisk]!.kind ===
                            'warning' ? (
                            <Warning size={10} weight="fill" />
                          ) : (
                            <ShieldWarning size={10} weight="fill" />
                          )}
                          <span>
                            {REMATE_BADGE_META[property.legalRisk]!.label}
                          </span>
                        </span>
                      ) : (
                        <span
                          className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-semibold ${cat.badgeClass}`}
                        >
                          {cat.shortLabel}
                        </span>
                      )}
                      {userStatus && userStatus !== 'pending' && (
                        <span
                          className={`inline-block rounded border px-1.5 py-0.5 text-[10px] font-medium ${USER_STATUS_META[userStatus].badgeClass}`}
                        >
                          {USER_STATUS_META[userStatus].label}
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-3 align-top max-w-[200px] text-slate-700">
                    <div className="font-medium text-slate-900">
                      {property.propertyType}
                    </div>
                    <div className="mt-0.5 text-[11px] leading-snug text-slate-500">
                      {property.specsRaw}
                    </div>
                  </td>

                  <td className="px-3 py-3 align-top text-right whitespace-nowrap">
                    <div className="font-mono font-bold text-slate-900 tabular-nums">
                      {priceDisplay}
                    </div>
                    {pricePerM2 && (
                      <div className="mt-0.5 font-mono text-[11px] text-slate-500 tabular-nums">
                        {formatMxn(pricePerM2)}/m²
                      </div>
                    )}
                    {property.priceNote && (
                      <div className="mt-0.5 max-w-[160px] whitespace-normal text-[10px] text-slate-500 ml-auto">
                        {property.priceNote}
                      </div>
                    )}
                  </td>

                  <td className="px-3 py-3 align-top max-w-[220px]">
                    <div className="flex flex-wrap gap-1">
                      {property.transitLines.map((line) => (
                        <span
                          key={line}
                          className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${TRANSIT_BADGE_CLASS[line]}`}
                        >
                          {line}
                        </span>
                      ))}
                    </div>
                    <div className="mt-1 line-clamp-2 text-[11px] text-slate-600">
                      {property.transitRaw}
                    </div>
                  </td>

                  <td className="px-3 py-3 align-top max-w-[180px]">
                    {property.infonavitStatus === 'confirmed' && (
                      <div className="inline-flex items-start gap-1 text-emerald-800 font-medium">
                        <CheckCircle
                          size={14}
                          weight="fill"
                          className="mt-0.5 shrink-0 text-emerald-700"
                        />
                        <span>{property.infonavitDetail}</span>
                      </div>
                    )}
                    {property.infonavitStatus === 'ask' && (
                      <div className="inline-flex items-start gap-1 text-amber-800 font-medium">
                        <Question
                          size={14}
                          weight="fill"
                          className="mt-0.5 shrink-0 text-amber-700"
                        />
                        <span>Preguntar</span>
                      </div>
                    )}
                    {property.infonavitStatus === 'no' && (
                      <div className="inline-flex items-start gap-1 text-rose-800 font-medium">
                        <ShieldWarning
                          size={14}
                          weight="fill"
                          className="mt-0.5 shrink-0 text-rose-700"
                        />
                        <span>{LEGAL_RISK_LABEL[property.legalRisk]}</span>
                      </div>
                    )}
                  </td>

                  <td className="px-3 py-3 align-top text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onToggleFavorite(property.id)}
                        aria-label="Favorito"
                        className={`flex h-7 w-7 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                          isFavorite
                            ? 'border-emerald-700 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 text-slate-500 hover:border-slate-300'
                        }`}
                      >
                        <Heart
                          size={14}
                          weight={isFavorite ? 'fill' : 'regular'}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleCompare(property.id)}
                        disabled={!isCompared && compareFull}
                        aria-label="Comparar"
                        className={`flex h-7 w-7 items-center justify-center rounded-md border transition-colors cursor-pointer disabled:opacity-40 ${
                          isCompared
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 text-slate-500 hover:border-slate-300'
                        }`}
                      >
                        <Scales
                          size={14}
                          weight={isCompared ? 'fill' : 'regular'}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelect(property)}
                        className="rounded-md border border-slate-200 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-emerald-700 hover:text-emerald-800 cursor-pointer"
                      >
                        Detalle
                      </button>
                      {property.links[0] && (
                        <a
                          href={property.links[0].url}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={property.links[0].label}
                          className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-white hover:bg-emerald-700"
                        >
                          <ArrowSquareOut size={13} />
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
