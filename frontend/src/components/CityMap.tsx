import { CSSProperties } from 'react'
import { AREAS, HOME, KM_PER_UNIT } from '../data/skilliq'
import type { Listing, ListingType } from '../data/skilliq'

export const TYPE_COLOR: Record<ListingType, string> = { Person: '#db2777', Business: '#b45309', Space: '#0369a1' }

/**
 * Stylised map of the launch city, drawn in SVG so it needs no map service in the demo.
 * Exact listings get a pin. Area-level listings get a soft circle, never a pin on a street (FR-D7).
 * The list and the map stay in step through `selected` and `onSelect` (FR-S5).
 */
export default function CityMap({
  listings, selected, onSelect, center = HOME, radiusKm, showHome = true, labels = true, style, className,
}: {
  listings: Listing[]
  selected?: string
  onSelect?: (id: string) => void
  center?: { x: number; y: number }
  radiusKm?: number
  showHome?: boolean
  labels?: boolean
  style?: CSSProperties
  className?: string
}) {
  const r = radiusKm ? radiusKm / KM_PER_UNIT : 0
  const sel = listings.find(l => l.id === selected)
  const ordered = sel ? [...listings.filter(l => l.id !== selected), sel] : listings
  return (
    <div className={'citymap ' + (className ?? '')} style={style}>
      <svg viewBox="0 0 100 75" role="img" aria-label={`Map with ${listings.length} listings`}>
        <defs>
          <pattern id="cm-grid" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M5 0H0V5" fill="none" stroke="#e8edf3" strokeWidth=".15" />
          </pattern>
        </defs>
        <rect width="100" height="75" fill="#f4f6f9" />
        <rect width="100" height="75" fill="url(#cm-grid)" />
        {/* parks and lakes */}
        <rect x="42" y="33.5" width="6.5" height="5" rx="1.6" fill="#dcfce7" />
        <rect x="42" y="42" width="5" height="4.5" rx="1.6" fill="#dcfce7" />
        <ellipse cx="58" cy="29" rx="2.4" ry="1.6" fill="#dbeafe" />
        <ellipse cx="78" cy="52" rx="6" ry="2.6" fill="#dbeafe" />
        <ellipse cx="53" cy="5" rx="3" ry="1.6" fill="#dbeafe" />
        <ellipse cx="57" cy="51.5" rx="2.2" ry="1.4" fill="#dbeafe" />
        {/* roads: outer ring and the main radials */}
        <g fill="none" stroke="#fff" strokeLinecap="round">
          <ellipse cx="55" cy="38" rx="31" ry="25" strokeWidth="1.8" />
          <path d="M50 35 L55 0 M50 35 L100 37 M50 35 L72 75 M50 35 L24 75 M50 35 L0 22 M50 35 L0 55 M50 35 L63 0" strokeWidth="1.3" />
          <path d="M51 33 Q70 33 92 36" strokeWidth="1" />
        </g>
        <g fill="none" stroke="#e2e8f0" strokeLinecap="round">
          <ellipse cx="55" cy="38" rx="31" ry="25" strokeWidth=".25" />
        </g>
        {labels && AREAS.map(a => (
          <text key={a.name} x={a.x} y={a.y + 4.6} textAnchor="middle" fontSize="1.9" fill="#94a3b8" fontWeight="600" style={{ letterSpacing: '.04em', textTransform: 'uppercase' }}>{a.name}</text>
        ))}
        {r > 0 && (
          <circle cx={center.x} cy={center.y} r={r} fill="var(--role, #db2777)" fillOpacity=".06" stroke="var(--role, #db2777)" strokeOpacity=".55" strokeWidth=".35" strokeDasharray="1.2 .9" />
        )}
        {showHome && (
          <g>
            <circle cx={center.x} cy={center.y} r="2.6" fill="#2563eb" fillOpacity=".18" className="cm-pulse" />
            <circle cx={center.x} cy={center.y} r="1.1" fill="#2563eb" stroke="#fff" strokeWidth=".45" />
          </g>
        )}
        {ordered.map(l => {
          const c = TYPE_COLOR[l.type]
          const on = l.id === selected
          const click = onSelect ? () => onSelect(l.id) : undefined
          if (l.precision !== 'exact') {
            return (
              <g key={l.id} onClick={click} style={{ cursor: click ? 'pointer' : undefined }}>
                <title>{`${l.name} · ${l.area} (approximate area)`}</title>
                <circle cx={l.x} cy={l.y} r={on ? 3.6 : 2.8} fill={c} fillOpacity={on ? 0.3 : 0.16} stroke={c} strokeWidth={on ? 0.55 : 0.3} strokeDasharray={on ? undefined : '.8 .5'} />
                <text x={l.x} y={l.y + 0.75} textAnchor="middle" fontSize="2.1" fontWeight="700" fill={c}>{l.name[0]}</text>
              </g>
            )
          }
          return (
            <g key={l.id} onClick={click} style={{ cursor: click ? 'pointer' : undefined }} transform={`translate(${l.x} ${l.y}) scale(${on ? 1.35 : 1})`}>
              <title>{`${l.name} · ${l.area}`}</title>
              <path d="M0 0 C-1.5 -2 -2.2 -3 -2.2 -4.1 A2.2 2.2 0 1 1 2.2 -4.1 C2.2 -3 1.5 -2 0 0Z" fill={c} stroke={on ? '#0f172a' : '#fff'} strokeWidth={on ? 0.45 : 0.35} />
              <circle cy="-4.1" r=".85" fill="#fff" />
            </g>
          )
        })}
      </svg>
      <div className="cm-legend">
        {(['Person', 'Business', 'Space'] as ListingType[]).map(t => <span key={t}><i style={{ background: TYPE_COLOR[t] }} />{t}</span>)}
        <span><i className="area" />Approximate area</span>
      </div>
      <div className="cm-attr">Map data · licensed places service</div>
    </div>
  )
}
