import { ReactNode, useEffect } from 'react'
import {
  BadgeCheck, Building2, CircleAlert, CircleCheck, GraduationCap, Info, ShieldCheck, Sparkles, TriangleAlert, UserRound, X,
} from 'lucide-react'
import type { Release, VerifyLevel } from '../data/types'

/* ------------------------------------------------------------------ basic atoms */

export function Badge({ tone = 'neutral', children, icon, lg, title }: {
  tone?: 'neutral' | 'brand' | 'role' | 'ok' | 'warn' | 'bad' | 'info' | 'dark' | 'outline'
  children: ReactNode; icon?: ReactNode; lg?: boolean; title?: string
}) {
  const cls = tone === 'neutral' ? 'badge' : `badge badge-${tone}`
  return <span className={cls + (lg ? ' badge-lg' : '')} title={title}>{icon}{children}</span>
}

/** Release tag from the BRD: MVP (Aug 2027), R2 (Jan 2028), R3 (Jul 2028). */
const RELEASE_TITLE: Record<Release, string> = {
  MVP: 'Talent-IQ · first public launch · Aug 2027',
  R2: 'Talent-IQ · second release · Jan 2028',
  R3: 'Talent-IQ · third release · Jul 2028',
  P1: 'SkillIQ Phase 1 · discover and team up',
  P2: 'SkillIQ Phase 2 · shared space',
  P3: 'SkillIQ Phase 3 · publish',
}
export function ReleaseTag({ r }: { r: Release }) {
  return <span className={`rel rel-${r}`} title={RELEASE_TITLE[r]}>{r}</span>
}

export function Avatar({ name, color = '#4f46e5', size = 36 }: { name: string; color?: string; size?: number }) {
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map(s => s[0]).join('').toUpperCase()
  return <span className="avatar" style={{ width: size, height: size, background: color, fontSize: size * 0.36 }}>{initials}</span>
}

export function LogoTile({ name, color, size = 40 }: { name: string; color: string; size?: number }) {
  const initials = name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map(s => s[0]).join('').toUpperCase()
  return <span className="logo-tile" style={{ width: size, height: size, background: color, fontSize: size * 0.36, borderRadius: size * 0.26 }}>{initials}</span>
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label}
      className={'toggle' + (on ? ' on' : '')} onClick={() => onChange(!on)} />
  )
}

export function Segmented<T extends string>({ value, options, onChange }: {
  value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void
}) {
  return (
    <div className="seg" role="tablist">
      {options.map(o => (
        <button key={o.value} role="tab" aria-selected={value === o.value} className={value === o.value ? 'on' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Tabs<T extends string>({ value, tabs, onChange }: {
  value: T; tabs: { value: T; label: ReactNode; count?: number; icon?: ReactNode }[]; onChange: (v: T) => void
}) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map(t => (
        <button key={t.value} role="tab" aria-selected={value === t.value} className={value === t.value ? 'on' : ''} onClick={() => onChange(t.value)}>
          {t.icon}{t.label}{t.count !== undefined && <span className="count">{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function PageHeader({ title, subtitle, actions, eyebrow }: { title: ReactNode; subtitle?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="page-head">
      <div>
        {eyebrow && <div className="eyebrow mb-8">{eyebrow}</div>}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="row wrap">{actions}</div>}
    </div>
  )
}

export function Card({ title, actions, children, pad = true, className = '', foot }: {
  title?: ReactNode; actions?: ReactNode; children: ReactNode; pad?: boolean; className?: string; foot?: ReactNode
}) {
  return (
    <section className={'card ' + className}>
      {(title || actions) && <div className="card-head"><h3>{title}</h3>{actions && <div className="row">{actions}</div>}</div>}
      <div className={pad ? (title ? 'card-body' : 'card-pad') : ''}>{children}</div>
      {foot && <div className="card-foot">{foot}</div>}
    </section>
  )
}

export function Stat({ label, value, delta, hint, icon, good }: {
  label: ReactNode; value: ReactNode; delta?: string; hint?: ReactNode; icon?: ReactNode; good?: boolean
}) {
  return (
    <div className="card stat">
      <div className="k">{icon}{label}</div>
      <div className="v">{value}</div>
      {(delta || hint) && (
        <div className="d">
          {delta && <span className={good === false ? 'down' : 'up'}>{delta}</span>}{delta && hint ? ' · ' : ''}{hint}
        </div>
      )}
    </div>
  )
}

export function Progress({ value, color, thin }: { value: number; color?: string; thin?: boolean }) {
  return (
    <div className={'bar' + (thin ? ' thin' : '')} role="progressbar" aria-valuenow={Math.round(value)} aria-valuemin={0} aria-valuemax={100}>
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} />
    </div>
  )
}

/** UX principle 6: one plain sentence of reasoning beside every AI output. */
export function AIExplain({ children }: { children: ReactNode }) {
  return <div className="ai-line"><Sparkles />{<span>{children}</span>}</div>
}

export function Callout({ tone = 'info', children, icon }: { tone?: 'info' | 'ok' | 'warn' | 'bad'; children: ReactNode; icon?: ReactNode }) {
  const def = tone === 'ok' ? <CircleCheck /> : tone === 'warn' ? <TriangleAlert /> : tone === 'bad' ? <CircleAlert /> : <Info />
  return <div className={`callout callout-${tone}`}>{icon ?? def}<div>{children}</div></div>
}

export function EmptyState({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="ico">{icon}</div>
      <h4>{title}</h4>
      {children && <p className="small">{children}</p>}
      {action && <div className="mt-16">{action}</div>}
    </div>
  )
}

export function Modal({ open, onClose, title, subtitle, children, footer, wide }: {
  open: boolean; onClose: () => void; title: ReactNode; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode; wide?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="overlay" onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}>
      <div className={'modal' + (wide ? ' modal-lg' : '')} role="dialog" aria-modal="true">
        <div className="modal-head">
          <div>
            <h3>{title}</h3>
            {subtitle && <p className="muted small mt-4">{subtitle}</p>}
          </div>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose} aria-label="Close"><X /></button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ domain atoms */

export function scoreColor(score: number) {
  if (score >= 80) return '#15803d'
  if (score >= 65) return '#4f46e5'
  if (score >= 50) return '#b45309'
  return '#b91c1c'
}

/** Explainable Match Score ring, 0–100. */
export function MatchRing({ score, size = 52, stroke = 5, label = true }: { score: number; size?: number; stroke?: number; label?: boolean }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const color = scoreColor(score)
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: 'none' }} title={`Match Score ${score} of 100`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eef2f6" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${(score / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: 'stroke-dasharray .8s cubic-bezier(.2,.8,.2,1)' }} />
      </svg>
      {label && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', lineHeight: 1 }}>
          <span style={{ fontWeight: 800, fontSize: size * 0.32, color: '#0f172a', fontVariantNumeric: 'tabular-nums' }}>{score}</span>
          {size >= 60 && <span style={{ fontSize: 9.5, color: '#64748b', marginTop: 2, fontWeight: 600 }}>MATCH</span>}
        </div>
      )}
    </div>
  )
}

export const VERIFY_META: Record<VerifyLevel, { label: string; color: string; bg: string; rank: number }> = {
  self: { label: 'Self-declared', color: '#64748b', bg: '#f1f5f9', rank: 0 },
  assessed: { label: 'Assessed', color: '#4338ca', bg: '#eef2ff', rank: 1 },
  institution: { label: 'Institution-verified', color: '#15803d', bg: '#ecfdf3', rank: 2 },
  employer: { label: 'Employer-verified', color: '#0e7490', bg: '#ecfeff', rank: 3 },
}

/** Talent Passport verification level (USR-04). */
export function VerifyBadge({ level, compact, source }: { level: VerifyLevel; compact?: boolean; source?: string }) {
  const m = VERIFY_META[level]
  const icon = level === 'self' ? <UserRound /> : level === 'assessed' ? <BadgeCheck /> : level === 'institution' ? <GraduationCap /> : <Building2 />
  return (
    <span className="badge" style={{ background: m.bg, color: m.color }} title={source ? `${m.label} · ${source}` : m.label}>
      {icon}{compact ? null : m.label}
    </span>
  )
}

export function VerifiedEmployer({ small }: { small?: boolean }) {
  return <span className="badge badge-ok" title="Verified by GST, CIN or work-email domain (ORG-01)"><ShieldCheck />{small ? 'Verified' : 'Verified employer'}</span>
}

/* ------------------------------------------------------------------ tiny charts (no chart library) */

export function Sparkline({ data, color = '#4f46e5', width = 120, height = 36, fill = true }: {
  data: number[]; color?: string; width?: number; height?: number; fill?: boolean
}) {
  const min = Math.min(...data), max = Math.max(...data)
  const sx = (i: number) => (i / (data.length - 1)) * (width - 4) + 2
  const sy = (v: number) => height - 3 - ((v - min) / (max - min || 1)) * (height - 6)
  const d = data.map((v, i) => `${i ? 'L' : 'M'}${sx(i).toFixed(1)},${sy(v).toFixed(1)}`).join(' ')
  const id = 'sg' + color.replace('#', '')
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {fill && <path d={`${d} L${sx(data.length - 1)},${height} L${sx(0)},${height} Z`} fill={`url(#${id})`} />}
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={sx(data.length - 1)} cy={sy(data[data.length - 1])} r="2.8" fill={color} />
    </svg>
  )
}

/** Vertical bars with labels. */
export function BarChart({ data, color = '#4f46e5', height = 180, format = (v: number) => String(v), highlightLast }: {
  data: { label: string; value: number; color?: string }[]; color?: string; height?: number; format?: (v: number) => string; highlightLast?: boolean
}) {
  const max = Math.max(...data.map(d => d.value)) || 1
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height, paddingTop: 18 }}>
      {data.map((d, i) => {
        const h = (d.value / max) * (height - 40)
        const c = d.color ?? (highlightLast && i !== data.length - 1 ? '#c7d2fe' : color)
        return (
          <div key={d.label} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, minWidth: 0 }}>
            <span className="xs strong num">{format(d.value)}</span>
            <div style={{ width: '100%', maxWidth: 44, height: h, background: c, borderRadius: '6px 6px 3px 3px', transition: 'height .6s' }} />
            <span className="xs muted-2 truncate" style={{ maxWidth: '100%' }}>{d.label}</span>
          </div>
        )
      })}
    </div>
  )
}

/** Horizontal labelled bars. */
export function HBars({ data, color = '#4f46e5', format = (v: number) => String(v), max }: {
  data: { label: ReactNode; value: number; color?: string; note?: ReactNode }[]; color?: string; format?: (v: number) => string; max?: number
}) {
  const m = max ?? (Math.max(...data.map(d => d.value)) || 1)
  return (
    <div className="col" style={{ gap: 12 }}>
      {data.map((d, i) => (
        <div key={i}>
          <div className="row between small mb-8" style={{ marginBottom: 5 }}>
            <span className="strong" style={{ fontWeight: 500 }}>{d.label}</span>
            <span className="num muted">{d.note ?? format(d.value)}</span>
          </div>
          <Progress value={(d.value / m) * 100} color={d.color ?? color} />
        </div>
      ))}
    </div>
  )
}

/** Funnel of stages with conversion between them. */
export function Funnel({ stages, color = '#0e7490' }: { stages: { label: string; value: number }[]; color?: string }) {
  const max = stages[0]?.value || 1
  return (
    <div className="col" style={{ gap: 6 }}>
      {stages.map((s, i) => {
        const pct = (s.value / max) * 100
        const conv = i > 0 ? Math.round((s.value / stages[i - 1].value) * 100) : null
        return (
          <div key={s.label} className="row" style={{ gap: 12 }}>
            <div style={{ width: 110 }} className="small muted">{s.label}</div>
            <div className="grow" style={{ position: 'relative', height: 30 }}>
              <div style={{ position: 'absolute', left: `${(100 - pct) / 2}%`, width: `${Math.max(pct, 4)}%`, height: '100%', background: color, opacity: 0.25 + 0.75 * (1 - i / stages.length), borderRadius: 6, transition: 'all .6s' }} />
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12.5, color: '#0f172a' }} className="num">{s.value.toLocaleString('en-IN')}</div>
            </div>
            <div style={{ width: 44 }} className="xs muted-2 right num">{conv !== null ? `${conv}%` : ''}</div>
          </div>
        )
      })}
    </div>
  )
}

/** Donut with legend. */
export function Donut({ data, size = 120, stroke = 16, center }: {
  data: { label: string; value: number; color: string }[]; size?: number; stroke?: number; center?: ReactNode
}) {
  const total = data.reduce((a, b) => a + b.value, 0) || 1
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  let acc = 0
  return (
    <div className="row gap-16">
      <div style={{ position: 'relative', width: size, height: size, flex: 'none' }}>
        <svg width={size} height={size}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eef2f6" strokeWidth={stroke} />
          {data.map(d => {
            const len = (d.value / total) * c
            const el = (
              <circle key={d.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={d.color} strokeWidth={stroke}
                strokeDasharray={`${Math.max(len - 1.5, 0)} ${c}`} strokeDashoffset={-acc} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
            )
            acc += len
            return el
          })}
        </svg>
        {center && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', textAlign: 'center' }}>{center}</div>}
      </div>
      <div className="col" style={{ gap: 6 }}>
        {data.map(d => (
          <div key={d.label} className="row small" style={{ gap: 8 }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: d.color, flex: 'none' }} />
            <span className="muted">{d.label}</span>
            <span className="strong num" style={{ marginLeft: 'auto', paddingLeft: 12 }}>{Math.round((d.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Response Guarantee clock: days elapsed out of 14 (BR-03). */
export function GuaranteeClock({ day, total = 14, size = 44 }: { day: number; total?: number; size?: number }) {
  const left = Math.max(0, total - day)
  const color = left <= 2 ? '#b91c1c' : left <= 4 ? '#b45309' : '#4f46e5'
  const r = (size - 5) / 2
  const c = 2 * Math.PI * r
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: 'none' }} title={`${left} of ${total} days left on the Response Guarantee`}>
      <svg width={size} height={size}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eef2f6" strokeWidth="4" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round"
          strokeDasharray={`${(left / total) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', lineHeight: 1 }}>
        <span style={{ fontWeight: 800, fontSize: size * 0.3, color }}>{left}</span>
        <span style={{ fontSize: 8, color: '#64748b', fontWeight: 600 }}>DAYS</span>
      </div>
    </div>
  )
}
