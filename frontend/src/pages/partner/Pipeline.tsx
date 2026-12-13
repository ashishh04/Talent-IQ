import { useMemo, useState } from 'react'
import { Columns3, EyeOff, Lock, Mail, RefreshCw, Send, Table2, UserCheck } from 'lucide-react'
import { Avatar, Badge, Callout, Card, Modal, PageHeader, Segmented, Tabs } from '../../components/ui'
import { companyById } from '../../data/jobs'
import { lpa } from '../../data/format'
import { useStore } from '../../store'
import { PIPE_STAGES, PipeStage, POOL, Submission } from './data'
import { usePartner } from './state'

type Tab = 'pipeline' | 'pool'

const STAGE_TONE: Record<PipeStage, 'neutral' | 'warn' | 'info' | 'brand' | 'role' | 'ok' | 'bad'> = {
  'Consent pending': 'warn', 'Under review': 'neutral', Screening: 'info', Interview: 'brand', Offer: 'role', Joined: 'ok', Closed: 'bad',
}

export default function Pipeline() {
  const [tab, setTab] = useState<Tab>('pipeline')
  const { submissions, mandates } = usePartner()
  return (
    <>
      <PageHeader title="Pipeline" subtitle="Live status of every submission inside each employer's process, plus your private talent pool." />
      <Tabs<Tab> value={tab} onChange={setTab} tabs={[
        { value: 'pipeline', label: 'Submissions', count: submissions.length },
        { value: 'pool', label: 'Private talent pool', count: POOL.length },
      ]} />
      {tab === 'pipeline' ? <Board /> : <Pool />}
    </>
  )
}

function Board() {
  const { submissions, mandates, updateSubmission } = usePartner()
  const { toast } = useStore()
  const [view, setView] = useState<'board' | 'table'>('board')
  const [mandate, setMandate] = useState('all')
  const [syncing, setSyncing] = useState(false)
  const [synced, setSynced] = useState('2 min ago')

  const list = submissions.filter(s => mandate === 'all' || s.mandateId === mandate)
  const mandateName = (id: string) => {
    const m = mandates.find(x => x.id === id)
    return m ? `${m.role} · ${companyById(m.companyId).name}` : id
  }

  const sync = () => {
    setSyncing(true)
    setTimeout(() => {
      setSyncing(false); setSynced('just now')
      const s = submissions.find(x => x.candidate === 'Rahul Verma' && x.stage === 'Under review')
      if (s) {
        updateSubmission(s.id, { stage: 'Screening', updated: 'Just now' })
        toast(<>Kestrel Software moved <b>Rahul Verma</b> to Screening</>)
      } else toast('Pipeline is up to date')
    }, 900)
  }

  const resend = (s: Submission) => {
    updateSubmission(s.id, { updated: 'Link resent just now' })
    toast(<>Consent link resent to {s.candidate} on WhatsApp</>)
  }

  return (
    <>
      <div className="row wrap gap-12 mb-16">
        <select className="select" style={{ width: 360 }} value={mandate} onChange={e => setMandate(e.target.value)} aria-label="Filter by mandate">
          <option value="all">All mandates</option>
          {mandates.filter(m => m.status === 'active').map(m => <option key={m.id} value={m.id}>{mandateName(m.id)}</option>)}
        </select>
        <Segmented value={view} onChange={setView} options={[{ value: 'board', label: <><Columns3 />Board</> }, { value: 'table', label: <><Table2 />Table</> }]} />
        <div className="row small muted" style={{ marginLeft: 'auto' }}>
          <span>Synced with employers {synced}</span>
          <button className="btn btn-sm" onClick={sync} disabled={syncing}><RefreshCw className={syncing ? 'spin' : ''} />Sync now</button>
        </div>
      </div>

      <div className="mb-16">
        <Callout tone="info" icon={<EyeOff />}>You see each candidate's stage, synced within 5 minutes. Interview notes, scorecards and other candidates stay private to the organization (PTR-06).</Callout>
      </div>

      {view === 'board' ? (
        <div className="ptr-kanban">
          {PIPE_STAGES.map(stage => {
            const items = list.filter(s => s.stage === stage)
            return (
              <div key={stage} className="ptr-col" aria-label={stage}>
                <div className="ptr-col-head">{stage}<span className="n">{items.length}</span></div>
                {items.map(s => (
                  <div key={s.id} className="ptr-card">
                    <div className="row gap-8">
                      <Avatar name={s.candidate} color={s.color} size={26} />
                      <span className="small strong truncate">{s.candidate}</span>
                    </div>
                    <div className="xs muted" style={{ lineHeight: 1.35 }}>{mandateName(s.mandateId)}</div>
                    <div className="row between xs muted-2"><span>{s.recruiter.split(' ')[0]}</span><span>{s.updated}</span></div>
                    {stage === 'Consent pending' ? (
                      <button className="btn btn-sm btn-soft" onClick={() => resend(s)}><Send />Resend link</button>
                    ) : (
                      <div className="xs muted-2 row gap-4"><Lock width={11} />Owned to {s.ownershipUntil}</div>
                    )}
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      ) : (
        <Card pad={false}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Candidate</th><th>Mandate</th><th>Stage</th><th>Recruiter</th><th>Submitted</th><th>Last update</th><th>Ownership</th></tr></thead>
              <tbody>
                {list.map(s => (
                  <tr key={s.id}>
                    <td><div className="row"><Avatar name={s.candidate} color={s.color} size={28} /><span className="strong">{s.candidate}</span></div></td>
                    <td className="small">{mandateName(s.mandateId)}</td>
                    <td><Badge tone={STAGE_TONE[s.stage]}>{s.stage}</Badge>{s.closedReason && <div className="xs muted mt-4">{s.closedReason}</div>}</td>
                    <td className="small">{s.recruiter}</td>
                    <td className="small">{s.submitted}</td>
                    <td className="small muted">{s.updated}</td>
                    <td className="small muted">{s.ownershipUntil}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
      {view === 'board' && list.some(s => s.stage === 'Closed') && (
        <p className="xs muted mt-12">{list.filter(s => s.stage === 'Closed').length} closed with a reason. Switch to Table to see them.</p>
      )}
    </>
  )
}

function Pool() {
  const { toast } = useStore()
  const [sel, setSel] = useState<string[]>([])
  const [compose, setCompose] = useState(false)
  const [msg, setMsg] = useState('Hi {first_name}, a verified Pune SaaS company is hiring Backend Engineers at ₹16–22 LPA, hybrid. Interested in hearing more? Reply YES and I will share details.')
  const chosen = POOL.filter(p => sel.includes(p.id))
  const consented = chosen.filter(p => p.outreachConsent)
  const excluded = chosen.length - consented.length
  const all = sel.length === POOL.length

  const toggle = (id: string) => setSel(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id])

  const send = () => {
    setCompose(false)
    const n = consented.length
    setSel([])
    toast(<>Message queued to {n} consented candidates on WhatsApp. Quiet hours 21:00–08:00 respected.</>)
  }

  const stats = useMemo(() => ({ consent: POOL.filter(p => p.outreachConsent).length }), [])

  return (
    <>
      <div className="row wrap between mb-16 gap-12">
        <div className="row wrap gap-8">
          <Badge tone="dark" icon={<Lock />}>Hidden from other partners and organizations</Badge>
          <Badge tone="ok" icon={<UserCheck />}>{stats.consent} of {POOL.length} opted in to outreach</Badge>
        </div>
        <button className="btn btn-primary" disabled={sel.length === 0} onClick={() => setCompose(true)}><Mail />Message {sel.length || ''} selected</button>
      </div>
      <Card pad={false}>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 36 }}><input type="checkbox" aria-label="Select all" checked={all} onChange={() => setSel(all ? [] : POOL.map(p => p.id))} /></th>
                <th>Candidate</th><th>Skills</th><th>Expects</th><th>Notice</th><th>Outreach consent</th><th>Last contact</th>
              </tr>
            </thead>
            <tbody>
              {POOL.map(p => (
                <tr key={p.id} className="clickable" onClick={() => toggle(p.id)}>
                  <td onClick={e => e.stopPropagation()}><input type="checkbox" aria-label={`Select ${p.name}`} checked={sel.includes(p.id)} onChange={() => toggle(p.id)} /></td>
                  <td>
                    <div className="row">
                      <Avatar name={p.name} color={p.color} size={30} />
                      <div><div className="strong small">{p.name}</div><div className="xs muted">{p.headline} · {p.city} · {p.experience}</div></div>
                    </div>
                  </td>
                  <td><div className="row wrap gap-4">{p.skills.slice(0, 3).map(s => <span key={s} className="badge badge-outline">{s}</span>)}</div></td>
                  <td className="small num">{lpa(p.expectedLpa)}</td>
                  <td className="small">{p.notice}</td>
                  <td>{p.outreachConsent ? <Badge tone="ok">Opted in</Badge> : <Badge tone="neutral">Not given</Badge>}</td>
                  <td className="small muted">{p.lastContact}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={compose} onClose={() => setCompose(false)} title="Consented bulk outreach" subtitle="Only candidates who opted in receive this. Contact details stay masked."
        footer={<><button className="btn" onClick={() => setCompose(false)}>Cancel</button><button className="btn btn-primary" disabled={consented.length === 0} onClick={send}><Send />Send to {consented.length}</button></>}>
        <div className="col gap-12">
          <textarea className="textarea" value={msg} onChange={e => setMsg(e.target.value)} aria-label="Message" style={{ minHeight: 110 }} />
          <div className="row wrap gap-4">{consented.map(p => <span key={p.id} className="chip on">{p.name}</span>)}</div>
          {excluded > 0 && <Callout tone="warn">{excluded} selected candidate{excluded > 1 ? 's have' : ' has'} not opted in and will be skipped.</Callout>}
          <p className="xs muted">Frequency cap: at most 1 outreach message per candidate per day. Every send is logged in the consent ledger.</p>
        </div>
      </Modal>
    </>
  )
}
