export type PropertyCategory =
  | 'top'
  | 'infonavit-transit'
  | 'transit-ask'
  | 'peripheral'
  | 'houses-open'
  | 'cash-only'

export type InfonavitStatus = 'confirmed' | 'ask' | 'no'

export type LegalRisk =
  | 'formal'
  | 'cash-formal'
  | 'remate'
  | 'ejidal'
  | 'ocupada'

export type TransitLine =
  | 'L1'
  | 'L2'
  | 'L3'
  | 'L4'
  | 'Macro Calzada'
  | 'Macro Periférico'
  | 'Periférico'

export type PropertyType = 'Depto' | 'Casa' | 'Suite / Loft' | 'Casa dúplex'

export type Municipality =
  | 'Guadalajara'
  | 'Zapopan'
  | 'Tlaquepaque'
  | 'Tonalá'
  | 'Tlajomulco'

export type UserPropertyStatus =
  | 'pending'
  | 'contacted'
  | 'visited'
  | 'discarded'

export type PortalName =
  | 'Inmuebles24'
  | 'Vivanuncios'
  | 'Mercado Libre'
  | 'Casas y Terrenos'
  | 'Segundamano'
  | 'Facebook Marketplace'
  | 'Desarrolladora'

export interface PropertyLink {
  label: string
  portal: PortalName
  url: string
}

export interface Property {
  id: number
  category: PropertyCategory
  subRegion?: string
  municipality: Municipality
  municipalityNote?: string
  colony: string
  address?: string
  propertyType: PropertyType
  specsRaw: string
  bedrooms: number | null
  bathrooms: number | null
  parking: number | null
  areaM2: number | null
  landM2: number | null
  priceMin: number
  priceMax: number
  priceNote?: string
  transitRaw: string
  transitLines: TransitLine[]
  infonavitStatus: InfonavitStatus
  infonavitDetail: string
  legalRisk: LegalRisk
  notes?: string
  links: PropertyLink[]
  coords: [number, number]
}

export interface MarketReference {
  id: string
  zone: 'Cerca de Plaza del Sol' | 'Corredor Revolución / L3'
  colony: string
  priceMin: number
  priceMax: number
  priceLabel: string
  propertySummary: string
}

export interface PortalSearchLink {
  id: string
  portal:
    | 'Mercado Libre'
    | 'Vivanuncios'
    | 'Facebook Marketplace'
    | 'Casas y Terrenos'
    | 'Segundamano'
  scope: string
  label: string
  url: string
}

export interface ChecklistItem {
  id: string
  title: string
  detail: string
}

export interface ReferenceAnchor {
  id: string
  label: string
  shortLabel: string
  role: string
  coords: [number, number]
  color: string
}

export interface SearchProfile {
  title: string
  budgetMax: number
  credit: string
  work: string
  currentRent: string
  mobility: string
  preference: string
  updatedAt: string
  portals: string[]
  totalCount: number
  formalCount: number
  cashOnlyCount: number
  openHousesCount: number
  generalNote: string
  cashOnlyWarning: string
  portalNote: string
}

export type ActiveTab = 'catalog' | 'map' | 'reference' | 'checklist'
export type CatalogViewMode = 'cards' | 'table'
export type SortOption =
  | 'catalog'
  | 'price-asc'
  | 'price-desc'
  | 'area-desc'
  | 'price-m2-asc'

export interface FilterState {
  search: string
  category: 'all' | PropertyCategory
  formalOnly: boolean
  municipality: 'all' | Municipality
  infonavit: 'all' | InfonavitStatus
  transitLine: 'all' | TransitLine
  propertyType: 'all' | PropertyType
  maxPrice: number
  favoritesOnly: boolean
  sort: SortOption
}
