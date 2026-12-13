import { useState } from 'react'
import { Check, Clock, FileText, Inbox, Play, ShieldCheck, Siren, Timer, Users } from 'lucide-react'
import { AIExplain, Badge, Callout, Card, PageHeader, Progress, Stat, Tabs } from '../../components/ui'
import { useStore } from '../../store'
import { BREACH_STEPS, CONSENTS, DPR, DPRS } from './data'

type Tab = 'requests' | 'consent' | 'breach'

/** Statutory and BRD timelines per request type, in days. */
const LIMIT_NOTE: Record<DPR['type'], string> = {
  Access: 'Export ready ≤ 24 h (USR-18)',
  Correction: 'Within 30 days',
  Erasure: 'Deletion complete ≤ 30 days (USR-18)',
  Nomination: 'Within 30 days',
  Grievance: 'Resolve within 90 days (DPDP Rules)',
}

export default function Privacy() {
  const { toast } = useStore()
  const [tab, setTab] = useState<Tab>('requests')
  const [reqs, setReqs] = useState(DPRS)
  const [type, setType] = useState<'All' | DPR['type']>('All')
  const [drill, setDrill] = useState<number | null>(null)
  const [drillStart] = useState(() => Date.now())

  const list = reqs.filter(r => type === 'All' || r.type === type)
  const open = reqs.filter(r => r.status !== 'Done').length

  const complete = (r: DPR) => {
    setReqs(rs => rs.map(x => x.id === r.id ? { ...x, status: 'Done' } : x))
    toast(<>{r.id} completed; {r.who.split(' (')[0]} notified in their language</>, () => setReqs(rs => rs.map(x => x.id === r.id ? r : x)))
  }

  return (
    <>
      <PageHeader eyebrow="Admin · ADM-12 · DPDP Act 2023" title="Privacy operations"
        subtitle="Consent records, data-principal requests, grievances and the breach workflow. DPDP Rules apply in full from 13 May 2027; Talent-IQ launches compliant." />

      <div className="grid g-4 mb-16">
        <Stat label="Open requests" value={open} hint="access, correction, erasure, grievance" icon={<Inbox />} />
        <Stat label="Access export, median" value="6 h" hint="target ≤ 24 h" icon={<Clock />} />
        <Stat label="Erasures within 30 days" value="100%" hint="last 90 days · 412 requests" icon={<ShieldCheck />} />
        <Stat label="Active consents" value="44.5 lakh" hint="tamper-evident ledger" icon={<Users />} />
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'requests', label: 'Requests and grievances', count: open },
        { value: 'consent', label: 'Consent records' },
        { value: 'breach', label: 'Breach workflow' },
      ]} />

      {tab === 'requests' && (
        <>
          <div className="adm-filters">
            {(['All', 'Access', 'Correction', 'Erasure', 'Grievance'] as const).map(t => (
              <button key={t} className={'chip' + (type === t ? ' on' : '')} aria-pressed={type === t} onClick={() => setType(t)}>{t}</button>
            ))}
          </div>
          <Card pad={false}>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Request</th><th>Data principal</th><th>Type</th><th>Channel</th><th style={{ width: 200 }}>Statutory timer</th><th>Status</th><th /></tr></thead>
                <tbody>
                  {list.map(r => {
                    const ratio = r.daysOpen / r.limit
                    const done = r.status === 'Done'
                    return (
                      <tr key={r.id}>
                        <td className="adm-mono strong">{r.id}</td>
                        <td>
                          <div className="small strong">{r.who}</div>
                          <div className="xs muted" style={{ maxWidth: 300 }}>{r.note}</div>
                        </td>
                        <td><Badge tone={r.type === 'Erasure' ? 'bad' : r.type === 'Grievance' ? 'warn' : 'info'}>{r.type}</Badge></td>
                        <td className="small muted">{r.channel}</td>
                        <td>
                          {done ? <span className="xs muted">{LIMIT_NOTE[r.type]}</span> : (
                            <>
                              <div className="row between xs mb-8" style={{ marginBottom: 4 }}>
                                <span className="adm-timer" style={{ color: ratio >= 0.75 ? 'var(--warn)' : 'var(--muted)' }}><Timer />Day {r.daysOpen} of {r.limit}</span>
                              </div>
                              <Progress value={Math.min(100, ratio * 100)} color={ratio >= 0.75 ? '#b45309' : '#475569'} thin />
                              <div className="xs faint mt-4">{LIMIT_NOTE[r.type]}</div>
                            </>
                          )}
                        </td>
                        <td><Badge tone={done ? 'ok' : r.status === 'Awaiting user' ? 'outline' : r.status === 'In progress' ? 'info' : 'warn'}>{r.status}</Badge></td>
                        <td className="right">{!done && <button className="btn btn-sm" onClick={() => complete(r)}><Check />Complete</button>}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Card>
          <div className="mt-16">
            <AIExplain>GRV-0412 can likely be closed: the consent ledger shows Sunita Devi gave OTP consent to the agency submission on 2 Dec, so the reply should show her that record and how to revoke it.</AIExplain>
          </div>
        </>
      )}

      {tab === 'consent' && (
        <Card pad={false} title="Consent ledger by purpose" actions={<span className="xs muted">Purpose, data items, recipient, granted and revoked timestamps</span>}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Purpose</th><th>Data items</th><th className="right">Granted</th><th className="right">Revoked</th><th className="right">Revocation rate</th></tr></thead>
              <tbody>
                {CONSENTS.map(c => (
                  <tr key={c.purpose}>
                    <td className="strong" style={{ fontWeight: 500 }}>{c.purpose}</td>
                    <td className="small muted">{c.items}</td>
                    <td className="right num">{c.granted.toLocaleString('en-IN')}</td>
                    <td className="right num">{c.revoked.toLocaleString('en-IN')}</td>
                    <td className="right num">{((c.revoked / c.granted) * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '12px 20px' }}>
            <Callout tone="info">Consent is collected per purpose and can be withdrawn as easily as it was given. Minors need verifiable guardian consent and are never tracked or targeted (BR-14).</Callout>
          </div>
        </Card>
      )}

      {tab === 'breach' && (
        <div className="grid g-main-wide">
          <Card title={<span className="row"><Siren width={16} />Breach response</span>}
            actions={drill === null
              ? <button className="btn btn-sm" onClick={() => { setDrill(0); toast('Quarterly breach drill started; timer running') }}><Play />Start drill</button>
              : <Badge tone="warn">Drill in progress</Badge>}
            foot={drill !== null && drill < BREACH_STEPS.length ? (
              <div className="row between">
                <span className="small muted">72-hour Board report clock started {new Date(drillStart).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
                <button className="btn btn-sm btn-primary" onClick={() => {
                  const next = drill + 1
                  setDrill(next)
                  if (next === BREACH_STEPS.length) toast('Drill complete; post-incident report drafted')
                }}><Check />Complete step</button>
              </div>
            ) : undefined}>
            {BREACH_STEPS.map((s, i) => {
              const state = drill === null ? '' : i < drill ? 'done' : i === drill ? 'now' : ''
              return (
                <div key={s.step} className={'adm-step ' + state} style={{ padding: '10px 0', borderBottom: i < BREACH_STEPS.length - 1 ? '1px solid var(--line-2)' : 0 }}>
                  <span className="n">{state === 'done' ? <Check width={13} /> : i + 1}</span>
                  <div className="grow">
                    <div className="small strong">{s.step}</div>
                    <div className="xs muted">{s.detail}</div>
                  </div>
                  {state === 'now' && <Badge tone="info">Current</Badge>}
                </div>
              )
            })}
            {drill === BREACH_STEPS.length && <div className="mt-12"><Callout tone="ok">Drill finished. All 5 steps completed inside the time limits.</Callout></div>}
          </Card>
          <Card title="Readiness">
            <div className="list">
              <div className="list-item"><FileText width={16} /><div className="grow small">Last drill</div><span className="small strong">12 Sep 2026</span></div>
              <div className="list-item"><FileText width={16} /><div className="grow small">Data Protection Officer</div><span className="small strong">Farah Siddiqui</span></div>
              <div className="list-item"><FileText width={16} /><div className="grow small">Notice templates</div><span className="small strong">6 languages</span></div>
              <div className="list-item"><FileText width={16} /><div className="grow small">Primary data residency</div><span className="small strong">India</span></div>
            </div>
            <p className="xs muted mt-12">The Board is informed without delay, with a detailed report within 72 hours. Affected people get a plain-language notice in their own language.</p>
          </Card>
        </div>
      )}
    </>
  )
}
