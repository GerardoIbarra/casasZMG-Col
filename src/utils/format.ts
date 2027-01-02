import type {
  LegalRisk,
  Property,
  PropertyCategory,
  TransitLine,
  UserPropertyStatus,
} from '../types'

const mxnFormatter = new Intl.NumberFormat('es-MX', {
  style: 'currency',
  currency: 'MXN',
  maximumFractionDigits: 0,
})

const compactMxnFormatter = new Intl.NumberFormat('es-MX', {
  maximumFractionDigits: 2,
})

export function formatMxn(value: number): string {
  return mxnFormatter.format(value)
}

export function formatCompactMxn(value: number): string {
  if (value >= 1_000_000) {
    return `$${compactMxnFormatter.format(value / 1_000_000)}M`
  }
  return `$${Math.round(value / 1_000)}k`
}

export function getPricePerM2(property: Property): number | null {
  if (!property.areaM2 || property.areaM2 <= 0) return null
  return Math.round(property.priceMin / property.areaM2)
}

export const CATEGORY_META: Record<
  PropertyCategory,
  {
    label: string
    shortLabel: string
    description: string
    badgeClass: string
    pinColor: string
    dotClass: string
  }
> = {
  top: {
    label: 'Top recomendadas',
    shortLabel: 'Top',
    description:
      'Mejor equilibrio entre entorno tranquilo, cercanía a transporte masivo y traslado viable a Plaza del Sol.',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    pinColor: '#047857',
    dotClass: 'bg-emerald-700',
  },
  'infonavit-transit': {
    label: 'Tren + Infonavit',
    shortLabel: 'Infonavit ✓',
    description:
      'Cerca de Tren o Macro y confirman en la descripción que aceptan Infonavit o cualquier crédito.',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    pinColor: '#0369A1',
    dotClass: 'bg-sky-700',
  },
  'transit-ask': {
    label: 'Tren · Preguntar',
    shortLabel: 'Preguntar',
    description:
      'Ventas formales bien conectadas a Tren Ligero o Mi Macro; confirmar si aceptan Infonavit.',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    pinColor: '#475569',
    dotClass: 'bg-slate-600',
  },
  peripheral: {
    label: 'Periféricas',
    shortLabel: 'Periférica',
    description:
      'Retiradas de Tren Ligero y Mi Macro; útiles como respaldo si en el futuro tienes carro.',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    pinColor: '#B45309',
    dotClass: 'bg-amber-700',
  },
  'houses-open': {
    label: 'Casas (sin tope)',
    shortLabel: 'Casa >$1.5M',
    description:
      'Casas formales verificadas en colonias deseadas sin límite de presupuesto (sin remates ni solo contado).',
    badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
    pinColor: '#4338CA',
    dotClass: 'bg-indigo-700',
  },
  'cash-only': {
    label: 'Remates / Contado',
    shortLabel: 'Solo contado',
    description:
      'NO aceptan Infonavit ni crédito bancario. Exigen recursos propios (remates, cesiones, ejidales u ocupadas).',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
    pinColor: '#BE123C',
    dotClass: 'bg-rose-700',
  },
}

export const TRANSIT_BADGE_CLASS: Record<TransitLine, string> = {
  L1: 'bg-sky-700 text-white',
  L2: 'bg-emerald-700 text-white',
  L3: 'bg-fuchsia-800 text-white',
  L4: 'bg-orange-700 text-white',
  'Macro Calzada': 'bg-slate-800 text-white',
  'Macro Periférico': 'bg-teal-800 text-white',
  Periférico: 'bg-stone-200 text-stone-700 border border-stone-300',
}

export const LEGAL_RISK_LABEL: Record<LegalRisk, string> = {
  formal: 'Venta formal',
  'cash-formal': 'Solo contado (venta formal)',
  remate: 'Remate / cesión de derechos',
  ejidal: 'Propiedad ejidal',
  ocupada: 'Ocupada / invadida',
}

export const REMATE_BADGE_META: Partial<
  Record<
    LegalRisk,
    { label: string; className: string; kind: 'gavel' | 'warning' | 'cash' }
  >
> = {
  remate: {
    label: 'REMATE',
    className:
      'bg-rose-700 text-white border-rose-800 font-bold tracking-wide uppercase',
    kind: 'gavel',
  },
  ocupada: {
    label: 'OCUPADA',
    className:
      'bg-rose-800 text-white border-rose-900 font-bold tracking-wide uppercase',
    kind: 'warning',
  },
  ejidal: {
    label: 'EJIDAL',
    className:
      'bg-amber-700 text-white border-amber-800 font-bold tracking-wide uppercase',
    kind: 'warning',
  },
  'cash-formal': {
    label: 'SOLO CONTADO',
    className:
      'bg-rose-100 text-rose-900 border-rose-300 font-bold tracking-wide uppercase',
    kind: 'cash',
  },
}

export const USER_STATUS_META: Record<
  UserPropertyStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'Por revisar',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  contacted: {
    label: 'Contactado',
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
  },
  visited: {
    label: 'Visitado',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  discarded: {
    label: 'Descartado',
    badgeClass: 'bg-slate-200 text-slate-600 border-slate-300 line-through',
  },
}

export function buildGoogleMapsSearchUrl(property: Property): string {
  const queryParts = [
    property.address,
    property.colony,
    property.municipality,
    'Jalisco, México',
  ].filter(Boolean)
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    queryParts.join(', '),
  )}`
}

export function buildTransitRouteUrl(
  property: Property,
  destination = 'Plaza del Sol, Guadalajara, Jalisco',
): string {
  const originParts = [
    property.address,
    property.colony,
    property.municipality,
    'Jalisco, México',
  ].filter(Boolean)
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(
    originParts.join(', '),
  )}&destination=${encodeURIComponent(destination)}&travelmode=transit`
}

export function buildInquiryMessage(property: Property): string {
  const location = property.address
    ? `${property.colony} (${property.address}), ${property.municipality}`
    : `${property.colony}, ${property.municipality}`

  const price =
    property.priceMin === property.priceMax
      ? formatMxn(property.priceMin)
      : `${formatMxn(property.priceMin)} – ${formatMxn(property.priceMax)}`

  if (property.category === 'cash-only') {
    return `Hola, vi el anuncio de la propiedad en ${location} publicada en ${price}. Antes de considerar cualquier cita o anticipo, ¿me podrías compartir el estatus legal actual, juzgado y número de expediente judicial para verificar la titularidad de los derechos? Gracias.`
  }

  return `Hola, vi el anuncio de la propiedad en ${location} (${price}). Antes de agendar visita, ¿me podrías confirmar 3 datos?\n1. ¿Aceptan crédito Infonavit tradicional?\n2. ¿Está libre de gravamen y con escrituras al corriente?\n3. ¿Cuánto calculan aproximadamente de gastos de escrituración?\n¡Gracias!`
}

export function matchesSearch(property: Property, rawQuery: string): boolean {
  const query = rawQuery.trim().toLowerCase()
  if (!query) return true
  const normalized = query.replace(/^#/, '')
  if (/^\d+$/.test(normalized) && String(property.id) === normalized) {
    return true
  }
  const haystack = [
    `#${property.id}`,
    property.colony,
    property.address ?? '',
    property.municipality,
    property.municipalityNote ?? '',
    property.subRegion ?? '',
    property.propertyType,
    property.specsRaw,
    property.transitRaw,
    property.transitLines.join(' '),
    property.infonavitDetail,
    property.notes ?? '',
    property.priceNote ?? '',
    property.links.map((l) => l.portal).join(' '),
  ]
    .join(' ')
    .toLowerCase()

  return query
    .split(/\s+/)
    .every((token) => haystack.includes(token.replace(/^#/, '')))
}
