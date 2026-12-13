import { useMemo, useState } from 'react'
import { CalendarX2, Gauge, Hourglass, Inbox, TrendingUp, X } from 'lucide-react'
import { AIExplain, Avatar, Badge, Callout, Card, GuaranteeClock, PageHeader, Segmented, Sparkline, Stat } from '../../components/ui'
import { useStore } from '../../store'
import { REASON_TEMPLATES, RESPONSIVENESS_TREND, RgApp } from './data'
import { useOrg } from './state'

type Band = 'all' | 'late' | 'mid' | 'fresh'
const OPEN = (a: RgApp) => a.status === 'Applied' || a.status === 'Viewed'

export default function Responses() {
  const { rgApps, setRgApps } = useOrg()
  const { toast } = useStore()
  const [band, setBand] = useState<Band>('late')
  const [sel, setSel] = useState<string[]>([])
  const [action, setAction] = useState<'Shortlisted' | 'Interview' | 'Closed'>('Closed')
  const [tpl, setTpl] = useState(REASON_TEMPLATES[0].key)

  const open = rgApps.filter(OPEN)
  const shown = useMemo(() => open.filter(a =>
    band === 'all' || (band === 'late' ? a.day >= 10 : band === 'mid' ? a.day >= 7 && a.day < 10 : a.day < 7),
  ).sort((a, b) => b.day - a.day), [open, band])
  const late = open.filter(a => a.day >= 10)
  const closing = open.filter(a => a.day >= 12)
  const template = REASON_TEMPLATES.find(t => t.key === tpl)!

  const allSel = shown.length > 0 && shown.every(a => sel.includes(a.id))
  const toggle = (id: string) => setSel(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])

  const applyBulk = () => {
    const before = rgApps
    const n = sel.length
    setRgApps(apps => apps.map(a => sel.includes(a.id) ? { ...a, status: action === 'Closed' ? 'Closed' : action } : a))
    setSel([])
    toast(action === 'Closed'
      ? `${n} application${n > 1 ? 's' : ''} closed with “${template.label}” · candidates notified`
      : `${n} application${n > 1 ? 's' : ''} moved to ${action} · candidates notified`, () => setRgApps(() => before))
  }

  return (
    <>
      <PageHeader eyebrow="Response Guarantee · ORG-12 · BR-03" title="Every application gets an answer within 14 days"
        subtitle="Applications with no status change close automatically on day 14 with a reason category. Your Responsiveness Score is the share updated within 7 days, rolling 90 days, and it shows on every job you post." />

      <div className="grid g-4 mb-16">
        <div className="card stat">
          <div className="k"><Gauge />Responsiveness Score</div>
          <div className="row between">
            <div className="v">94%</div>
            <Sparkline data={RESPONSIVENESS_TREND} color="#0e7490" width={110} height={36} />
          </div>
          <div className="d"><span className="up">Top 8%</span> of employers in Pune</div>
        </div>
        <Stat icon={<Inbox />} label="Awaiting a status" value={open.length} hint="across 6 live jobs" />
        <Stat icon={<Hourglass />} label="Day 10 or later" value={late.length} hint="SLA alert raised at day 10" good={false} delta={late.length ? 'Action needed' : undefined} />
        <Stat icon={<CalendarX2 />} label="Auto-closing within 48 h" value={closing.length} hint="reason: no decision by employer" />
      </div>

      <div className="grid g-main" style={{ gridTemplateColumns: 'minmax(0, 1fr) 340px' }}>
        <div>
          <div className="row between wrap mb-12">
            <Segmented value={band} onChange={v => { setBand(v); setSel([]) }} options={[
              { value: 'late', label: `Day 10+ · ${late.length}` },
              { value: 'mid', label: `Day 7–9 · ${open.filter(a => a.day >= 7 && a.day < 10).length}` },
              { value: 'fresh', label: `Under 7 days · ${open.filter(a => a.day < 7).length}` },
              { value: 'all', label: `All open · ${open.length}` },
            ]} />
          </div>
          <Card pad={false}>
            <div className="table-wrap">
              <table className="table">
                <thead><tr>
                  <th style={{ width: 36 }}><input type="checkbox" aria-label="Select all" checked={allSel} onChange={() => setSel(allSel ? [] : shown.map(a => a.id))} style={{ accentColor: 'var(--role)' }} /></th>
                  <th>Candidate</th><th>Job</th><th>Status</th><th>Source</th><th>Days left</th>
                </tr></thead>
                <tbody>
                  {shown.map(a => (
                    <tr key={a.id} className="clickable" onClick={() => toggle(a.id)}>
                      <td><input type="checkbox" checked={sel.includes(a.id)} onChange={() => toggle(a.id)} onClick={e => e.stopPropagation()} aria-label={`Select ${a.name}`} style={{ accentColor: 'var(--role)' }} /></td>
                      <td><div className="row gap-8"><Avatar name={a.name} color={a.color} size={28} /><span className="strong">{a.name}</span></div></td>
                      <td className="small">{a.job}</td>
                      <td><Badge>{a.status}</Badge></td>
                      <td className="small muted">{a.source}</td>
                      <td><div className="row gap-8"><GuaranteeClock day={a.day} size={36} /><span className="xs muted">day {a.day}</span></div></td>
                    </tr>
                  ))}
                  {shown.length === 0 && <tr><td colSpan={6} className="center muted" style={{ padding: 32 }}>Nothing here. Every application in this band has an answer.</td></tr>}
                </tbody>
              </table>
            </div>
          </Card>

          {sel.length > 0 && (
            <div className="org-bulkbar" role="region" aria-label="Bulk actions">
              <span className="strong" style={{ color: '#fff' }}>{sel.length} selected</span>
              <select className="select" value={action} onChange={e => setAction(e.target.value as typeof action)} aria-label="New status">
                <option value="Closed">Close with reason</option>
                <option value="Shortlisted">Move to Shortlisted</option>
                <option value="Interview">Invite to interview</option>
              </select>
              {action === 'Closed' && (
                <select className="select" value={tpl} onChange={e => setTpl(e.target.value)} aria-label="Reason template">
                  {REASON_TEMPLATES.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
                </select>
              )}
              <div className="grow" />
              <button className="btn btn-sm btn-ghost" style={{ color: '#cbd5e1' }} onClick={() => setSel([])}><X />Clear</button>
              <button className="btn btn-sm btn-primary" onClick={applyBulk}>Update {sel.length}</button>
            </div>
          )}
        </div>

        <div className="col gap-16">
          {action === 'Closed' && (
            <Card title="Message candidates will get">
              <p className="small" style={{ background: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 10, padding: 12 }}>{template.text}</p>
              <p className="xs muted mt-8">Sent in the candidate’s language on WhatsApp and in-app. Reason category: {template.label}.</p>
            </Card>
          )}
          <Card title="Auto-closure preview">
            {closing.length ? (
              <>
                <p className="small muted mb-12">If nothing changes, these close on day 14 with the reason “No decision by employer”, and each one lowers your score.</p>
                <div className="list">
                  {closing.map(a => (
                    <div key={a.id} className="list-item">
                      <GuaranteeClock day={a.day} size={34} />
                      <div className="grow"><div className="small strong">{a.name}</div><div className="xs muted">{a.job}</div></div>
                      <span className="xs muted nowrap">{14 - a.day === 1 ? 'tomorrow' : `in ${14 - a.day} days`}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : <p className="small muted">No application is within 48 hours of auto-closure.</p>}
          </Card>
          <Card title={<span className="row gap-4"><TrendingUp width={15} height={15} />Why it matters</span>}>
            <div className="col gap-8 small">
              <div className="row between"><span>Score 90% or more</span><Badge tone="ok">Ranking boost</Badge></div>
              <div className="row between"><span>Score 60–89%</span><Badge>Neutral</Badge></div>
              <div className="row between"><span>Score below 60%</span><Badge tone="bad">Ranking penalty</Badge></div>
            </div>
            <div className="mt-12"><AIExplain>Clearing the {late.length} day-10+ applications today keeps your score at 94% and your jobs in the top ranking band for candidates.</AIExplain></div>
          </Card>
          <Callout tone="info">A reasoned answer beats silence: it protects your employer brand, and candidates can opt into your talent pool for future roles.</Callout>
        </div>
      </div>
    </>
  )
}
