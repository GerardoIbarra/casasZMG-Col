import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import {
  ArrowSquareOut,
  Gavel,
  Info,
  MapPin,
  Path,
  ShieldWarning,
  Train,
  Warning,
  X,
} from '@phosphor-icons/react'
import { REFERENCE_ANCHORS } from '../data/catalog'
import type { Property } from '../types'
import {
  CATEGORY_META,
  REMATE_BADGE_META,
  TRANSIT_BADGE_CLASS,
  buildTransitRouteUrl,
  formatMxn,
  getPricePerM2,
} from '../utils/format'

interface ZmgMapViewProps {
  properties: Property[]
  onSelectProperty: (property: Property) => void
}

export function ZmgMapView({ properties, onSelectProperty }: ZmgMapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<L.Map | null>(null)
  const markersLayerRef = useRef<L.LayerGroup | null>(null)
  const [activeId, setActiveId] = useState<number | null>(null)

  const activeProperty =
    activeId !== null
      ? (properties.find((p) => p.id === activeId) ?? null)
      : null

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: [20.662, -103.34],
      zoom: 12,
      scrollWheelZoom: true,
    })

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map)

    // Reference anchor markers (always visible)
    REFERENCE_ANCHORS.forEach((anchor) => {
      const icon = L.divIcon({
        className: 'zmg-pin-wrapper',
        html: `<div class="zmg-anchor" style="background:${anchor.color}"><span>${anchor.shortLabel}</span></div>`,
        iconSize: [0, 0],
        iconAnchor: [52, 14],
      })
      L.marker(anchor.coords, { icon, zIndexOffset: 1000 })
        .addTo(map)
        .bindPopup(
          `<div style="font-size:12px"><strong>${anchor.label}</strong><br/><span style="color:#64748b">Punto de referencia</span></div>`,
        )
    })

    markersLayerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize()
    }, 150)

    return () => {
      window.clearTimeout(resizeTimer)
      map.remove()
      mapRef.current = null
      markersLayerRef.current = null
    }
  }, [])

  // Sync property pins with active filters
  useEffect(() => {
    const layer = markersLayerRef.current
    const map = mapRef.current
    if (!layer || !map) return

    layer.clearLayers()

    properties.forEach((property) => {
      const color = CATEGORY_META[property.category].pinColor
      const selected = property.id === activeId
      const icon = L.divIcon({
        className: 'zmg-pin-wrapper',
        html: `<div class="zmg-pin ${selected ? 'zmg-pin--selected' : ''}" style="background:${color}">${property.id}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      })

      const marker = L.marker(property.coords, {
        icon,
        zIndexOffset: selected ? 900 : property.category === 'top' ? 500 : 100,
      })

      marker.on('click', () => {
        setActiveId(property.id)
      })

      marker.bindTooltip(
        `#${property.id} ${property.colony} · ${formatMxn(property.priceMin)}`,
        { direction: 'top', offset: [0, -12] },
      )

      layer.addLayer(marker)
    })
  }, [properties, activeId])

  const handleFitAll = () => {
    const map = mapRef.current
    if (!map) return
    const pts: L.LatLngExpression[] = [
      ...REFERENCE_ANCHORS.map((a) => a.coords),
      ...properties.map((p) => p.coords),
    ]
    if (pts.length === 0) return
    map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 13 })
  }

  return (
    <div className="space-y-3">
      {/* Note banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs text-slate-600">
        <div className="flex items-start gap-2">
          <Info size={16} className="mt-0.5 shrink-0 text-emerald-700" />
          <span>
            Ubicaciones <strong>aproximadas por colonia/calle</strong> para
            orientación espacial en la ZMG. Verifica la dirección exacta en
            Google Maps antes de visitar.
          </span>
        </div>
        <button
          type="button"
          onClick={handleFitAll}
          className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-emerald-700 hover:text-emerald-800 cursor-pointer"
        >
          Encuadrar todo
        </button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-1 text-[11px] text-slate-600">
        {Object.entries(CATEGORY_META).map(([key, meta]) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ${meta.dotClass}`} />
            <span>{meta.label}</span>
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-900">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-900" />
          Plaza del Sol (Trabajo)
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium text-sky-800">
          <span className="h-2.5 w-2.5 rounded-full bg-sky-700" />
          Est. Patria L1 (Renta)
        </span>
      </div>

      {/* Map + Selected preview panel */}
      <div className="relative isolate z-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div
          ref={containerRef}
          className="h-[540px] w-full sm:h-[620px]"
          aria-label="Mapa interactivo de propiedades en la Zona Metropolitana de Guadalajara"
        />

        {activeProperty && (
          <div className="absolute right-3 bottom-7 left-3 z-[400] max-w-md rounded-xl border border-slate-200 bg-white/95 p-4 shadow-xl backdrop-blur-sm sm:left-auto sm:w-96">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 tabular-nums">
                    #{activeProperty.id}
                  </span>
                  {REMATE_BADGE_META[activeProperty.legalRisk] ? (
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] ${REMATE_BADGE_META[activeProperty.legalRisk]!.className}`}
                    >
                      {REMATE_BADGE_META[activeProperty.legalRisk]!.kind ===
                      'gavel' ? (
                        <Gavel size={10} weight="fill" />
                      ) : REMATE_BADGE_META[activeProperty.legalRisk]!.kind ===
                        'warning' ? (
                        <Warning size={10} weight="fill" />
                      ) : (
                        <ShieldWarning size={10} weight="fill" />
                      )}
                      <span>
                        {REMATE_BADGE_META[activeProperty.legalRisk]!.label}
                      </span>
                    </span>
                  ) : (
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${CATEGORY_META[activeProperty.category].badgeClass}`}
                    >
                      {CATEGORY_META[activeProperty.category].label}
                    </span>
                  )}
                </div>
                <h3 className="mt-1 text-sm font-bold text-slate-900">
                  {activeProperty.colony}
                </h3>
                <p className="flex items-center gap-1 text-[11px] text-slate-500">
                  <MapPin size={12} />
                  {activeProperty.municipality}
                  {activeProperty.address ? ` · ${activeProperty.address}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveId(null)}
                aria-label="Cerrar tarjeta del mapa"
                className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="mt-2.5 flex items-baseline justify-between gap-2 border-t border-slate-100 pt-2.5">
              <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                {activeProperty.priceMin === activeProperty.priceMax
                  ? formatMxn(activeProperty.priceMin)
                  : `${formatMxn(activeProperty.priceMin)} – ${formatMxn(activeProperty.priceMax)}`}
              </span>
              {getPricePerM2(activeProperty) && (
                <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {formatMxn(getPricePerM2(activeProperty)!)}/m²
                </span>
              )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1">
              <Train size={12} className="text-slate-400" />
              {activeProperty.transitLines.length > 0 ? (
                activeProperty.transitLines.map((line) => (
                  <span
                    key={line}
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${TRANSIT_BADGE_CLASS[line]}`}
                  >
                    {line}
                  </span>
                ))
              ) : (
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
                  Sin línea directa
                </span>
              )}
            </div>
            <p className="mt-1 line-clamp-2 text-[11px] text-slate-600">
              {activeProperty.transitRaw}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onSelectProperty(activeProperty)}
                className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 cursor-pointer"
              >
                Ver detalle
              </button>
              <a
                href={buildTransitRouteUrl(activeProperty)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Path size={13} />
                <span>Ruta Plaza del Sol</span>
              </a>
              {activeProperty.links[0] && (
                <a
                  href={activeProperty.links[0].url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
                >
                  <span>{activeProperty.links[0].portal}</span>
                  <ArrowSquareOut size={12} />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
