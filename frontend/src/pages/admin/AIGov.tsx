import { useState } from 'react'
import { Brain, Check, Download, FileText, History, Power, RotateCcw, ShieldCheck, TriangleAlert, X } from 'lucide-react'
import { AIExplain, Badge, Callout, Card, Modal, PageHeader, Progress, Segmented, Stat } from '../../components/ui'
import { useStore } from '../../store'
import { DRIFT, FAIRNESS, Model, MODELS, SAMPLES } from './data'

const THRESHOLD = 0.8
const DIMS = Object.keys(FAIRNESS)

export default function AIGov() {
  const { toast } = useStore()
  const [killed, setKilled] = useState<string[]>([])
  const [confirm, setConfirm] = useState<Model | null>(null)
  const [typed, setTyped] = useState('')
  const [reason, setReason] = useState('')
  const [dim, setDim] = useState(DIMS[1])
  const [samples, setSamples] = useState(SAMPLES.map(s => ({ ...s, verdict: '' as '' | 'Agree' | 'Disagree' })))
  const [drift, setDrift] = useState(DRIFT.map(d => ({ ...d, state: 'Open' as 'Open' | 'Incident' | 'Rolled back' })))

  const rows = FAIRNESS[dim]
  const below = Object.entries(FAIRNESS).flatMap(([d, rs]) => rs.filter(r => r.air < THRESHOLD).map(r => ({ d, ...r })))
  const reviewed = samples.filter(s => s.verdict).length

  const kill = (m: Model) => {
    setKilled(k => [...k, m.id])
    setConfirm(null); setTyped(''); setReason('')
    toast(<>Kill switch engaged: <b>{m.name}</b> routed to fallback</>, () => setKilled(k => k.filter(x => x !== m.id)))
  }

  return (
    <>
      <PageHeader eyebrow="Admin · ADM-06 · NFR-10" title="AI governance"
        subtitle="Every model is registered, monitored for fairness and drift, sampled for human review, and can be switched off in one step."
        actions={<button className="btn" onClick={() => toast('November 2026 fairness report generated (PDF, 14 pages)')}><FileText />Monthly fairness report</button>} />

      <div className="grid g-4 mb-16">
        <Stat label="Models in production" value={MODELS.length - killed.length} hint={`${killed.length} switched off`} icon={<Brain />} />
        <Stat label="Lowest adverse impact ratio" value="0.76" hint="Age 50+ · below 0.8" delta="alert" good={false} icon={<TriangleAlert />} />
        <Stat label="Open drift alerts" value={drift.filter(d => d.state === 'Open').length} hint="1 high severity" icon={<History />} />
        <Stat label="Human review, this week" value={`${reviewed + 214} / 260`} hint="sampled outputs" icon={<ShieldCheck />} />
      </div>

      <Card title="Model registry" className="mb-16" actions={<span className="xs muted">DPIA on file for every AI feature (NFR-07)</span>}>
        <div className="grid g-3">
          {MODELS.map(m => {
            const off = killed.includes(m.id)
            return (
              <div key={m.id} className={'adm-model' + (off ? ' killed' : '')}>
                <div className="row between">
                  <div className="bold">{m.name}</div>
                  {off ? <Badge tone="bad"><Power />Off</Badge>
                    : <Badge tone={m.status === 'Healthy' ? 'ok' : m.status === 'Drift alert' ? 'warn' : 'info'}>{m.status}</Badge>}
                </div>
                <div className="xs muted" style={{ minHeight: 34 }}>{m.purpose}</div>
                <div className="grid g-2" style={{ gap: 8 }}>
                  <div><div className="xs muted">Version</div><div className="small strong adm-mono">{m.version}</div></div>
                  <div><div className="xs muted">{m.metric}</div><div className="small strong num">{m.metricValue}</div></div>
                  <div><div className="xs muted">Owner</div><div className="small">{m.owner}</div></div>
                  <div><div className="xs muted">Last audit</div><div className="small">{m.lastAudit}</div></div>
                </div>
                <div className="row wrap gap-4">
                  {m.dpia && <Badge tone="outline">DPIA</Badge>}
                  <Badge tone="outline">Review {m.humanReview}</Badge>
                  <Badge tone="outline">{m.reqs}</Badge>
                </div>
                <div className="row between" style={{ borderTop: '1px solid var(--line-2)', paddingTop: 10 }}>
                  <span className="xs muted">{off ? 'Fallback: rules-only and human review' : 'Serving 100% of traffic'}</span>
                  {off
                    ? <button className="btn btn-sm" onClick={() => { setKilled(k => k.filter(x => x !== m.id)); toast(`${m.name} restored to production`) }}><RotateCcw />Restore</button>
                    : <button className="adm-kill" onClick={() => setConfirm(m)} aria-label={`Kill switch for ${m.name}`}><Power />Kill switch</button>}
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      <div className="grid g-main-wide mb-16">
        <Card title="Fairness · adverse impact ratio" actions={<Segmented value={dim} onChange={setDim} options={DIMS.map(d => ({ value: d, label: d }))} />}>
          <p className="small muted mb-16">Shortlist rate of each group divided by the most-selected group, last 30 days. Below 0.8 raises an alert. Protected attributes are never model features; they are used only for this audit, and only when the person chose to share them.</p>
          <div className="adm-air">
            {rows.map((r, i) => {
              const bad = r.air < THRESHOLD
              return (
                <div key={r.group} className="adm-air-row">
                  <div className="small" style={{ fontWeight: 500 }}>{r.group}<div className="xs muted num">n = {r.n.toLocaleString('en-IN')}</div></div>
                  <div className="adm-air-track">
                    <div className="adm-air-fill" style={{ width: `${r.air * 100}%`, background: bad ? '#fca5a5' : r.air >= 0.9 ? '#86efac' : '#c7d2fe' }} />
                    <div className="adm-air-line" style={{ left: `${THRESHOLD * 100}%` }}>
                      {i === 0 && <span className="adm-air-line-label">0.8 threshold</span>}
                    </div>
                  </div>
                  <div className="right strong num" style={{ color: bad ? 'var(--bad)' : 'var(--ink)' }}>{r.air.toFixed(2)}</div>
                </div>
              )
            })}
          </div>
          {rows.some(r => r.air < THRESHOLD) && (
            <div className="mt-16">
              <AIExplain>Candidates aged 50+ are shortlisted at 0.76 of the rate for 22–29 year-olds, mostly because "years since last certification" is down-weighting experienced profiles; an independent review is scheduled for 20 Dec.</AIExplain>
            </div>
          )}
        </Card>

        <Card title="Alerts below threshold" actions={<Badge tone={below.length ? 'bad' : 'ok'}>{below.length}</Badge>}>
          {below.length === 0 ? <Callout tone="ok">All groups at or above 0.8.</Callout> : below.map(b => (
            <div key={b.d + b.group} className="list-item">
              <TriangleAlert width={16} color="var(--bad)" />
              <div className="grow"><div className="small strong">{b.group}</div><div className="xs muted">{b.d}</div></div>
              <span className="strong num" style={{ color: 'var(--bad)' }}>{b.air.toFixed(2)}</span>
            </div>
          ))}
          <div className="divider" />
          <div className="small strong mb-8">Audit schedule</div>
          <div className="tl">
            <div className="tl-item done"><span className="tl-dot" /><div className="small">Internal fairness review · Nov 2026</div></div>
            <div className="tl-item now"><span className="tl-dot" /><div className="small">Age-band deep dive · 20 Dec 2026</div></div>
            <div className="tl-item"><span className="tl-dot" /><div className="small">First external fairness audit · gate G2</div></div>
          </div>
        </Card>
      </div>

      <div className="grid g-2">
        <Card title="Drift alerts" pad={false}>
          {drift.map(d => (
            <div key={d.id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--line-2)' }}>
              <div className="row between mb-8">
                <div className="row"><Badge tone={d.severity === 'High' ? 'bad' : d.severity === 'Medium' ? 'warn' : 'neutral'}>{d.severity}</Badge><span className="small strong">{d.model}</span></div>
                <span className="xs muted">open {d.since}</span>
              </div>
              <div className="small">{d.what}</div>
              <div className="mt-8"><AIExplain>{d.cause}</AIExplain></div>
              <div className="row mt-8" style={{ justifyContent: 'flex-end' }}>
                {d.state === 'Open' ? (
                  <>
                    <button className="btn btn-sm" onClick={() => { setDrift(x => x.map(y => y.id === d.id ? { ...y, state: 'Incident' } : y)); toast('Incident INC-2291 opened and assigned to model owner') }}>Open incident</button>
                    <button className="btn btn-sm" onClick={() => {
                      setDrift(x => x.map(y => y.id === d.id ? { ...y, state: 'Rolled back' } : y))
                      toast(`${d.model} rolled back to previous version`, () => setDrift(x => x.map(y => y.id === d.id ? { ...y, state: 'Open' } : y)))
                    }}><RotateCcw />Roll back</button>
                  </>
                ) : <Badge tone="info">{d.state}</Badge>}
              </div>
            </div>
          ))}
        </Card>

        <Card title="Human-review sampling" actions={<span className="xs muted">{reviewed} of {samples.length} reviewed</span>}>
          <Progress value={(reviewed / samples.length) * 100} />
          <div className="mt-12">
            {samples.map(s => (
              <div key={s.id} className="list-item" style={{ alignItems: 'flex-start' }}>
                <div className="grow">
                  <div className="xs muted">{s.model}</div>
                  <div className="small strong">{s.item}</div>
                  <div className="small mt-4">{s.output}</div>
                  <div className="xs muted mt-4">{s.q}</div>
                </div>
                {s.verdict ? (
                  <Badge tone={s.verdict === 'Agree' ? 'ok' : 'bad'}>{s.verdict}</Badge>
                ) : (
                  <div className="row" style={{ gap: 4 }}>
                    <button className="btn btn-sm btn-icon" aria-label="Agree" title="Agree" onClick={() => setSamples(x => x.map(y => y.id === s.id ? { ...y, verdict: 'Agree' } : y))}><Check /></button>
                    <button className="btn btn-sm btn-icon" aria-label="Disagree" title="Disagree" onClick={() => {
                      setSamples(x => x.map(y => y.id === s.id ? { ...y, verdict: 'Disagree' } : y))
                      toast('Disagreement logged; added to the retraining review set')
                    }}><X /></button>
                  </div>
                )}
              </div>
            ))}
          </div>
          <button className="btn btn-sm mt-12" onClick={() => toast('Sample export ready')}><Download />Export reviewed samples</button>
        </Card>
      </div>

      <Modal open={!!confirm} onClose={() => { setConfirm(null); setTyped('') }} title={`Switch off ${confirm?.name ?? ''}?`}
        subtitle="The model stops serving immediately. Every affected feature falls back to rules-only logic and human review."
        footer={<>
          <button className="btn" onClick={() => { setConfirm(null); setTyped('') }}>Cancel</button>
          <button className="btn btn-danger" disabled={typed.trim().toLowerCase() !== (confirm?.name ?? '').toLowerCase() || !reason.trim()} onClick={() => confirm && kill(confirm)}><Power />Switch off</button>
        </>}>
        <Callout tone="warn">Candidates keep seeing matches, but without Match Scores until the model is restored. Organizations see a banner. Restoring takes one click.</Callout>
        <label className="label mt-16" htmlFor="kill-reason">Reason (written to the audit log)</label>
        <textarea id="kill-reason" className="textarea" value={reason} onChange={e => setReason(e.target.value)} placeholder="For example: adverse impact ratio below 0.8 for a protected group" />
        <label className="label mt-12" htmlFor="kill-type">Type <b>{confirm?.name}</b> to confirm</label>
        <input id="kill-type" className="input" value={typed} onChange={e => setTyped(e.target.value)} autoComplete="off" />
      </Modal>
    </>
  )
}
