import { ReactNode } from 'react'
import { CircleCheck, Clock, TriangleAlert } from 'lucide-react'
import { Sparkline } from '../../components/ui'

/** Risk score 0–1 as a small meter. */
export function RiskMeter({ value, wide }: { value: number; wide?: boolean }) {
  const color = value >= 0.7 ? '#b91c1c' : value >= 0.4 ? '#b45309' : '#15803d'
  return (
    <span className="adm-risk" title={`Risk score ${value.toFixed(2)}`}>
      <span className="adm-risk-track" style={wide ? { width: 110 } : undefined}><span style={{ width: `${value * 100}%`, background: color }} /></span>
      <span className="adm-risk-num" style={{ color }}>{value.toFixed(2)}</span>
    </span>
  )
}

/** SLA timer: elapsed against a limit; red when breached, amber past 75%. */
export function SlaTimer({ elapsed, limit, unit = 'h', label }: { elapsed: number; limit: number; unit?: string; label?: string }) {
  const ratio = elapsed / limit
  const color = ratio >= 1 ? 'var(--bad)' : ratio >= 0.75 ? 'var(--warn)' : 'var(--muted)'
  const text = label ?? (ratio >= 1 ? `${elapsed}${unit} · breached` : `${elapsed}${unit} of ${limit}${unit}`)
  return (
    <span className="adm-timer" style={{ color }} title={`SLA ${limit}${unit}`}>
      {ratio >= 1 ? <TriangleAlert /> : <Clock />}{text}
    </span>
  )
}

export function KpiCard({ label, value, target, met, trend, lowerIsBetter, objective }: {
  label: string; value: ReactNode; target: string; met: boolean; trend: number[]; lowerIsBetter?: boolean; objective: string
}) {
  const color = met ? '#15803d' : '#b45309'
  const first = trend[0], last = trend[trend.length - 1]
  const better = lowerIsBetter ? last < first : last > first
  return (
    <div className="card adm-kpi">
      <div className="adm-kpi-top">
        <span className="adm-kpi-label">{label}</span>
        <span className={'badge ' + (met ? 'badge-ok' : 'badge-warn')}>
          {met ? <CircleCheck /> : <TriangleAlert />}{met ? 'On target' : 'Below target'}
        </span>
      </div>
      <div className="adm-kpi-foot">
        <div>
          <div className="adm-kpi-value">{value}</div>
          <div className="adm-kpi-target">Target {target} · {objective}</div>
        </div>
        <div title={better ? 'Improving over 8 weeks' : 'Worsening over 8 weeks'}>
          <Sparkline data={trend} color={color} width={92} height={34} />
        </div>
      </div>
    </div>
  )
}

/** Evidence highlighted with <mark> from local, static demo data only. */
export function Marked({ html }: { html: string }) {
  return <div className="adm-quote" dangerouslySetInnerHTML={{ __html: html }} />
}

export function SectionHead({ title, sub, actions }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="row between mb-12 wrap" style={{ gap: 8 }}>
      <div>
        <div className="section-title">{title}</div>
        {sub && <div className="small muted">{sub}</div>}
      </div>
      {actions && <div className="row wrap">{actions}</div>}
    </div>
  )
}
