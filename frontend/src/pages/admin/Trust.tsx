import { useState } from 'react'
import { Ban, Check, Eye, EyeOff, Flag, Gavel, MessageSquareWarning, RotateCcw, ShieldAlert, ShieldCheck, Siren, UserX, X } from 'lucide-react'
import { AIExplain, Badge, Callout, Card, EmptyState, Modal, PageHeader, Stat, Tabs } from '../../components/ui'
import { useStore } from '../../store'
import { APPEALS, HELD_JOBS, HeldJob, MODERATION, PAYMENT_DETECTIONS, REPORTS } from './data'
import { Marked, RiskMeter, SlaTimer } from './parts'

type Tab = 'held' | 'reports' | 'payments' | 'moderation' | 'appeals'

export default function Trust() {
  const { toast } = useStore()
  const [tab, setTab] = useState<Tab>('held')
  const [held, setHeld] = useState<HeldJob[]>(HELD_JOBS)
  const [selId, setSelId] = useState(HELD_JOBS[0].id)
  const [suspendOpen, setSuspendOpen] = useState(false)
  const [notify, setNotify] = useState(true)
  const [reports, setReports] = useState(REPORTS.map(r => ({ ...r, state: 'Open' as 'Open' | 'Triaged' | 'Resolved' })))
  const [suspended, setSuspended] = useState<string[]>([])
  const [mod, setMod] = useState(MODERATION.map(m => ({ ...m, decision: '' as '' | 'Hidden' | 'Kept visible' })))
  const [appeals, setAppeals] = useState(APPEALS.map(a => ({ ...a })))
  const [takedowns, setTakedowns] = useState(23)

  const sel = held.find(h => h.id === selId) ?? held[0]

  const decide = (job: HeldJob, verb: 'Released' | 'Taken down' | 'Changes requested', suspendOrg = false) => {
    const idx = held.findIndex(h => h.id === job.id)
    setHeld(h => h.filter(x => x.id !== job.id))
    if (verb === 'Taken down') setTakedowns(n => n + 1)
    if (suspendOrg) setSuspended(s => [...s, job.org])
    toast(<>{verb}: <b>{job.title}</b>{suspendOrg ? ` · ${job.org} suspended` : ''}</>, () => {
      setHeld(h => { const c = [...h]; c.splice(idx, 0, job); return c })
      if (verb === 'Taken down') setTakedowns(n => n - 1)
      if (suspendOrg) setSuspended(s => s.filter(x => x !== job.org))
      setSelId(job.id)
    })
  }

  const openReports = reports.filter(r => r.state === 'Open').length

  return (
    <>
      <PageHeader eyebrow="Admin · ADM-03 · ADM-04" title="Trust & safety"
        subtitle="Scam jobs are held before any candidate sees them. Anyone who asks a candidate for money is suspended pending review (BR-01)." />

      <div className="grid g-4 mb-16">
        <Stat label="Jobs held today" value={held.length + 5} hint="before publishing" icon={<ShieldAlert />} />
        <Stat label="Reports triage, median" value="1 h 52 m" hint="target ≤ 4 h" delta="2 over SLA" good={false} icon={<Flag />} />
        <Stat label="Payment requests blocked" value="255" hint="candidates warned before reading" icon={<MessageSquareWarning />} />
        <Stat label="Takedowns, 7 days" value={takedowns} hint="fraud rate 0.08%, target < 0.1%" icon={<Ban />} />
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'held', label: 'Held jobs', count: held.length },
        { value: 'reports', label: 'User reports', count: openReports },
        { value: 'payments', label: 'Payment requests', count: PAYMENT_DETECTIONS.length },
        { value: 'moderation', label: 'Moderation', count: mod.filter(m => !m.decision).length },
        { value: 'appeals', label: 'Appeals', count: appeals.filter(a => a.status === 'Open').length },
      ]} />

      {tab === 'held' && (
        <div className="adm-split">
          <Card pad={false} title="Held before publishing" actions={<span className="xs muted">Sorted by risk</span>}>
            {held.length === 0 && <EmptyState icon={<ShieldCheck />} title="No jobs held">Every held job has a decision.</EmptyState>}
            {[...held].sort((a, b) => b.risk - a.risk).map(h => (
              <button key={h.id} className={'adm-queue-item' + (sel?.id === h.id ? ' on' : '')} onClick={() => setSelId(h.id)} aria-pressed={sel?.id === h.id}>
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="strong truncate">{h.title}</div>
                  <div className="xs muted truncate">{h.org} · {h.city} · {h.salary}</div>
                  <div className="row wrap gap-4 mt-4">{h.signals.slice(0, 3).map(s => <Badge key={s.label} tone="bad">{s.label}</Badge>)}</div>
                </div>
                <div className="col" style={{ alignItems: 'flex-end', gap: 4 }}>
                  <RiskMeter value={h.risk} />
                  <span className="xs muted">{h.heldAgo}</span>
                </div>
              </button>
            ))}
          </Card>

          {sel && (
            <div className="adm-sticky">
              <Card title={sel.title} actions={suspended.includes(sel.org) ? <Badge tone="bad">Org suspended</Badge> : <Badge tone="warn">Held</Badge>}
                foot={
                  <div className="row between wrap" style={{ gap: 8 }}>
                    <div className="row">
                      <button className="btn btn-sm" onClick={() => decide(sel, 'Released')}><Check />Release</button>
                      <button className="btn btn-sm" onClick={() => decide(sel, 'Changes requested')}><RotateCcw />Request changes</button>
                    </div>
                    <div className="row">
                      <button className="btn btn-sm" onClick={() => decide(sel, 'Taken down')}><X />Take down</button>
                      <button className="btn btn-sm btn-danger" onClick={() => setSuspendOpen(true)}><UserX />Take down and suspend</button>
                    </div>
                  </div>
                }>
                <div className="small muted mb-12">{sel.org} · {sel.orgAge} · {sel.city} · {sel.salary}</div>
                <div className="row between mb-12">
                  <span className="small strong">Scam risk</span>
                  <RiskMeter value={sel.risk} wide />
                </div>
                <div className="mb-12">
                  {sel.signals.map(s => (
                    <div key={s.label} className="adm-signal">
                      <Siren width={15} height={15} color="var(--bad)" style={{ marginTop: 2, flex: 'none' }} />
                      <div>
                        <div className="small strong">{s.label}</div>
                        <div className="xs muted">{s.detail}</div>
                      </div>
                      <span className="adm-w">+{s.weight.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
                <div className="label">Job text, with flagged phrases</div>
                <Marked html={sel.excerpt} />
                <div className="mt-12"><AIExplain>{sel.ai}</AIExplain></div>
              </Card>
            </div>
          )}
        </div>
      )}

      {tab === 'reports' && (
        <Card pad={false} title="User reports" actions={<span className="xs muted">Triage target ≤ 4 h</span>}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Report</th><th>Reported by</th><th>Against</th><th>Severity</th><th>Age</th><th>Status</th><th /></tr></thead>
              <tbody>
                {reports.map(r => (
                  <tr key={r.id}>
                    <td className="strong" style={{ fontWeight: 500, maxWidth: 280 }}>{r.what}</td>
                    <td className="small muted">{r.by}</td>
                    <td className="small">{r.target}</td>
                    <td><Badge tone={r.severity === 'High' ? 'bad' : r.severity === 'Medium' ? 'warn' : 'neutral'}>{r.severity}</Badge></td>
                    <td>{r.state === 'Open' ? <SlaTimer elapsed={Math.round(r.ageMin / 6) / 10} limit={4} label={r.ageMin >= 240 ? `${r.age} · breached` : r.age} /> : <span className="xs muted">{r.age}</span>}</td>
                    <td><Badge tone={r.state === 'Resolved' ? 'ok' : r.state === 'Triaged' ? 'info' : 'outline'}>{r.state}</Badge></td>
                    <td className="right nowrap">
                      {r.state === 'Open' && <button className="btn btn-sm" onClick={() => { setReports(rs => rs.map(x => x.id === r.id ? { ...x, state: 'Triaged' } : x)); toast('Report triaged and assigned to Trust and Safety') }}>Triage</button>}
                      {r.state === 'Triaged' && <button className="btn btn-sm btn-primary" onClick={() => {
                        setReports(rs => rs.map(x => x.id === r.id ? { ...x, state: 'Resolved' } : x))
                        toast('Report resolved; reporter notified', () => setReports(rs => rs.map(x => x.id === r.id ? { ...x, state: 'Triaged' } : x)))
                      }}>Resolve</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'payments' && (
        <>
          <div className="mb-16">
            <Callout tone="info">Messages that ask a candidate for money are flagged before the candidate reads them (USR-20). The candidate sees a warning banner and a one-tap report button.</Callout>
          </div>
          <div className="grid g-3">
            {PAYMENT_DETECTIONS.map(p => (
              <Card key={p.id} title={p.from} actions={<Badge tone="bad">{Math.round(p.conf * 100)}% confidence</Badge>}
                foot={
                  <div className="row between">
                    <span className="xs muted">{p.blocked} candidates warned</span>
                    {suspended.includes(p.from)
                      ? <Badge tone="bad">Suspended</Badge>
                      : <button className="btn btn-sm btn-danger" onClick={() => {
                        setSuspended(s => [...s, p.from])
                        toast(<>Suspended <b>{p.from}</b> pending review (BR-01)</>, () => setSuspended(s => s.filter(x => x !== p.from)))
                      }}><UserX />Suspend sender</button>}
                  </div>
                }>
                <div className="xs muted mb-8">To {p.to}</div>
                <Marked html={p.text} />
                <div className="mt-12"><AIExplain>The message asks for a payment before hiring, which candidates must never be asked for.</AIExplain></div>
              </Card>
            ))}
          </div>
        </>
      )}

      {tab === 'moderation' && (
        <Card pad={false} title="Profiles, reviews and messages" actions={<span className="xs muted">Flagged content is hidden pending review ≤ 24 h</span>}>
          {mod.map(m => (
            <div key={m.id} className="row-top" style={{ padding: '14px 20px', borderBottom: '1px solid var(--line-2)', gap: 14 }}>
              <Badge tone="outline">{m.type}</Badge>
              <div className="grow">
                <div className="xs muted">{m.where} · posted by {m.reviewer}</div>
                <div className="adm-quote mt-4" style={{ opacity: m.decision === 'Hidden' ? 0.5 : 1 }}>{m.text}</div>
                <div className="mt-8"><AIExplain>{m.reason}</AIExplain></div>
              </div>
              <div className="col" style={{ gap: 6, alignItems: 'stretch', minWidth: 140 }}>
                {m.decision ? (
                  <>
                    <Badge tone={m.decision === 'Hidden' ? 'bad' : 'ok'}>{m.decision}</Badge>
                    <button className="btn btn-sm btn-ghost" onClick={() => setMod(ms => ms.map(x => x.id === m.id ? { ...x, decision: '' } : x))}><RotateCcw />Reopen</button>
                  </>
                ) : (
                  <>
                    <button className="btn btn-sm" onClick={() => { setMod(ms => ms.map(x => x.id === m.id ? { ...x, decision: 'Hidden' } : x)); toast('Content hidden; author can appeal') }}><EyeOff />Hide</button>
                    <button className="btn btn-sm" onClick={() => { setMod(ms => ms.map(x => x.id === m.id ? { ...x, decision: 'Kept visible' } : x)); toast('Content kept visible') }}><Eye />Keep visible</button>
                  </>
                )}
              </div>
            </div>
          ))}
          <div style={{ padding: '12px 20px' }} className="xs muted">Employers can reply to or report reviews, never delete them (BR-12).</div>
        </Card>
      )}

      {tab === 'appeals' && (
        <div className="grid g-2">
          {appeals.map(a => (
            <Card key={a.id} title={a.who} actions={<Badge tone={a.status === 'Open' ? 'warn' : a.status === 'Upheld' ? 'bad' : 'ok'}>{a.status}</Badge>}
              foot={a.status === 'Open' ? (
                <div className="row" style={{ justifyContent: 'flex-end' }}>
                  <button className="btn btn-sm" onClick={() => { setAppeals(x => x.map(y => y.id === a.id ? { ...y, status: 'Upheld' } : y)); toast('Decision upheld; appellant notified with reasons') }}><Gavel />Uphold decision</button>
                  <button className="btn btn-sm btn-primary" onClick={() => {
                    setAppeals(x => x.map(y => y.id === a.id ? { ...y, status: 'Reversed' } : y))
                    toast('Decision reversed; account restored', () => setAppeals(x => x.map(y => y.id === a.id ? { ...y, status: 'Open' } : y)))
                  }}><RotateCcw />Reverse</button>
                </div>
              ) : undefined}>
              <div className="small"><span className="muted">Action appealed:</span> <b>{a.action}</b></div>
              <div className="xs muted mt-4">Filed {a.filed}</div>
              <div className="adm-quote mt-12">“{a.note}”</div>
            </Card>
          ))}
        </div>
      )}

      <Modal open={suspendOpen && !!sel} onClose={() => setSuspendOpen(false)} title="Take down and suspend"
        subtitle={sel ? `${sel.title} · ${sel.org}` : ''}
        footer={<>
          <button className="btn" onClick={() => setSuspendOpen(false)}>Cancel</button>
          <button className="btn btn-danger" onClick={() => { if (sel) decide(sel, 'Taken down', true); setSuspendOpen(false) }}><UserX />Suspend organization</button>
        </>}>
        <Callout tone="bad">BR-01: an employer or partner who asks a candidate for money is suspended immediately, pending review. All of their live jobs are hidden and open conversations show a warning.</Callout>
        <div className="mt-16 col" style={{ gap: 10 }}>
          <label className="check"><input type="checkbox" checked={notify} onChange={e => setNotify(e.target.checked)} />Warn the 214 candidates who received messages from this account</label>
          <label className="check"><input type="checkbox" defaultChecked />Report UPI handle to the payment partner</label>
          <label className="check"><input type="checkbox" defaultChecked />Allow appeal within 30 days</label>
        </div>
      </Modal>
    </>
  )
}
