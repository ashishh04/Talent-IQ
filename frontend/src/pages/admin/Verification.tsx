import { ReactNode, useMemo, useState } from 'react'
import { Award, BadgeCheck, Building2, Check, CircleCheck, CircleX, Clock, GraduationCap, Handshake, Mail, TriangleAlert, X } from 'lucide-react'
import { AIExplain, Badge, Card, EmptyState, LogoTile, Modal, PageHeader, Stat, Tabs } from '../../components/ui'
import { useStore } from '../../store'
import { Evidence, VERIFY_QUEUE, VerifyItem } from './data'
import { RiskMeter, SlaTimer } from './parts'

type Kind = VerifyItem['kind']

const KIND_META: Record<Kind, { label: string; icon: ReactNode; color: string; checks: string; req: string }> = {
  org: { label: 'Organizations', icon: <Building2 width={15} height={15} />, color: '#0e7490', checks: 'GST number, CIN and work-email domain', req: 'ORG-01 · P90 ≤ 24 h' },
  partner: { label: 'Partners', icon: <Handshake width={15} height={15} />, color: '#b45309', checks: 'PAN, GST, bank account and e-signed agreement', req: 'PTR-01 · ≤ 48 h' },
  institution: { label: 'Institutions', icon: <GraduationCap width={15} height={15} />, color: '#15803d', checks: 'AISHE code or regulator approval, official domain, authorized signatory', req: 'EDU-01 · ≤ 72 h' },
  credential: { label: 'Credentials', icon: <Award width={15} height={15} />, color: '#4f46e5', checks: 'DigiLocker, issuer attestation and document consistency', req: 'PLT-10 · ≤ 24 h' },
}

const REJECT_REASONS = [
  'Documents do not match the legal entity',
  'Domain or contact details look fraudulent',
  'Asked candidates for money (BR-01)',
  'Regulator approval not found',
  'Credential could not be confirmed by issuer',
]

function EvidenceRow({ e }: { e: Evidence }) {
  const icon = e.tone === 'ok' ? <CircleCheck /> : e.tone === 'warn' ? <TriangleAlert /> : e.tone === 'bad' ? <CircleX /> : <Clock />
  return (
    <div className={`adm-ev ${e.tone}`}>
      {icon}
      <div>
        <div className="small strong">{e.label}</div>
        <div className="xs muted">{e.detail}</div>
      </div>
    </div>
  )
}

export default function Verification() {
  const { toast } = useStore()
  const [queue, setQueue] = useState<VerifyItem[]>(VERIFY_QUEUE)
  const [kind, setKind] = useState<Kind>('org')
  const [selId, setSelId] = useState<string>(VERIFY_QUEUE[0].id)
  const [rejectOpen, setRejectOpen] = useState(false)
  const [reason, setReason] = useState(REJECT_REASONS[0])
  const [note, setNote] = useState('')
  const [approvedToday, setApprovedToday] = useState(38)
  const [infoAsked, setInfoAsked] = useState<string[]>([])

  const list = useMemo(() => queue.filter(q => q.kind === kind).sort((a, b) => b.waited / b.slaHours - a.waited / a.slaHours), [queue, kind])
  const sel = list.find(q => q.id === selId) ?? list[0]
  const breaches = queue.filter(q => q.waited >= q.slaHours).length

  const remove = (item: VerifyItem, verb: string) => {
    const idx = queue.findIndex(q => q.id === item.id)
    setQueue(q => q.filter(x => x.id !== item.id))
    if (verb === 'Approved') setApprovedToday(n => n + 1)
    toast(<>{verb} <b>{item.name}</b></>, () => {
      setQueue(q => { const c = [...q]; c.splice(idx, 0, item); return c })
      if (verb === 'Approved') setApprovedToday(n => n - 1)
      setSelId(item.id)
    })
  }

  return (
    <>
      <PageHeader eyebrow="Admin · ADM-02" title="Verification queues"
        subtitle="Every organization, partner, institution and credential is checked before it can post, submit or issue. Oldest-against-SLA first." />

      <div className="grid g-4 mb-16">
        <Stat label="In queue" value={queue.length} hint="across 4 queues" icon={<BadgeCheck />} />
        <Stat label="SLA breaches" value={breaches} hint="needs action now" good={false} delta={breaches ? `${breaches} over` : undefined} icon={<TriangleAlert />} />
        <Stat label="Org verification P90" value="19.6 h" hint="target ≤ 24 h" delta="−3.1 h" icon={<Clock />} />
        <Stat label="Approved today" value={approvedToday} hint="4 rejected · 2 info requested" icon={<CircleCheck />} />
      </div>

      <Tabs value={kind} onChange={k => { setKind(k); setSelId('') }}
        tabs={(Object.keys(KIND_META) as Kind[]).map(k => ({ value: k, label: KIND_META[k].label, icon: KIND_META[k].icon, count: queue.filter(q => q.kind === k).length }))} />

      <div className="adm-split">
        <Card pad={false} title={KIND_META[kind].label} actions={<span className="xs muted">{KIND_META[kind].req}</span>}>
          {list.length === 0 && <EmptyState icon={<Check />} title="Queue clear">Nothing waiting in this queue.</EmptyState>}
          {list.map(item => (
            <button key={item.id} className={'adm-queue-item' + (sel?.id === item.id ? ' on' : '')} onClick={() => setSelId(item.id)} aria-pressed={sel?.id === item.id}>
              <LogoTile name={item.name} color={KIND_META[item.kind].color} size={36} />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="strong truncate">{item.name}</div>
                <div className="xs muted truncate">{item.sub} · {item.city}</div>
              </div>
              <div className="col" style={{ alignItems: 'flex-end', gap: 4 }}>
                <SlaTimer elapsed={item.waited} limit={item.slaHours} />
                <RiskMeter value={item.risk} />
              </div>
            </button>
          ))}
        </Card>

        {sel && (
          <div className="adm-sticky">
            <Card title={<span className="row"><LogoTile name={sel.name} color={KIND_META[sel.kind].color} size={30} />{sel.name}</span>}
              actions={sel.waited >= sel.slaHours ? <Badge tone="bad">SLA breached</Badge> : <Badge tone="outline">Within SLA</Badge>}
              foot={
                <div className="row between wrap" style={{ gap: 8 }}>
                  <button className="btn btn-sm" disabled={infoAsked.includes(sel.id)} onClick={() => { setInfoAsked(a => [...a, sel.id]); toast(`Asked ${sel.submittedBy.split(',')[0]} for more information; SLA paused`) }}>
                    <Mail />{infoAsked.includes(sel.id) ? 'Info requested' : 'Request info'}
                  </button>
                  <div className="row">
                    <button className="btn btn-sm" onClick={() => setRejectOpen(true)}><X />Reject</button>
                    <button className="btn btn-sm btn-primary" onClick={() => remove(sel, 'Approved')}><Check />Approve</button>
                  </div>
                </div>
              }>
              <div className="row wrap gap-12 small muted mb-12">
                <span>{sel.sub}</span><span>·</span><span>{sel.city}</span><span>·</span><span>Submitted by {sel.submittedBy}</span>
              </div>
              <div className="row between mb-12">
                <span className="small muted">Checks: {KIND_META[sel.kind].checks}</span>
              </div>
              <div className="adm-evidence mb-12">
                {sel.evidence.map(e => <EvidenceRow key={e.label} e={e} />)}
              </div>
              <div className="row between mb-12">
                <span className="small strong">Fraud risk</span>
                <RiskMeter value={sel.risk} wide />
              </div>
              <AIExplain>{sel.ai}</AIExplain>
              <p className="xs muted mt-12">Unverified organizations can post 1 job, held for review. Unverified institutions cannot issue credentials. Approvals are logged immutably.</p>
            </Card>
          </div>
        )}
      </div>

      <Modal open={rejectOpen && !!sel} onClose={() => setRejectOpen(false)} title={`Reject ${sel?.name ?? ''}`}
        subtitle="The applicant sees the reason and can appeal. The decision is written to the audit log."
        footer={<>
          <button className="btn" onClick={() => setRejectOpen(false)}>Cancel</button>
          <button className="btn btn-danger" onClick={() => { if (sel) remove(sel, 'Rejected'); setRejectOpen(false); setNote('') }}><X />Reject</button>
        </>}>
        <label className="label" htmlFor="rej-reason">Reason</label>
        <select id="rej-reason" className="select mb-12" value={reason} onChange={e => setReason(e.target.value)}>
          {REJECT_REASONS.map(r => <option key={r}>{r}</option>)}
        </select>
        <label className="label" htmlFor="rej-note">Note to applicant (optional)</label>
        <textarea id="rej-note" className="textarea" value={note} onChange={e => setNote(e.target.value)} placeholder="Explain what to fix before reapplying" />
      </Modal>
    </>
  )
}
