import { useState } from 'react'
import { ArrowRight, Handshake, Lock, LockOpen, Plus, ShieldCheck, Star } from 'lucide-react'
import { AIExplain, Avatar, Badge, Callout, Card, Modal, PageHeader, ReleaseTag, Stat, Tabs } from '../../components/ui'
import { inr } from '../../data/format'
import { useStore } from '../../store'
import { ORG_JOBS, PARTNERS } from './data'
import { useOrg } from './state'

type Tab = 'mandates' | 'partners' | 'escrow'

export default function Partners() {
  const [tab, setTab] = useState<Tab>('mandates')
  const { mandates } = useOrg()
  const [creating, setCreating] = useState(false)
  return (
    <>
      <PageHeader eyebrow={<span className="row gap-4">Partner Exchange · ORG-22 <ReleaseTag r="R2" /></span>} title="Work with verified agencies on fixed terms"
        subtitle="Publish a mandate with fee, replacement period and payment terms. Fees are locked before the first submission, sit in escrow at offer acceptance, and release after joining plus the replacement period."
        actions={<button className="btn btn-primary" onClick={() => setCreating(true)}><Plus />New mandate</button>} />
      <div className="grid g-4 mb-16">
        <Stat icon={<Handshake />} label="Open mandates" value={mandates.filter(m => m.status === 'Open').length} />
        <Stat label="Submissions this month" value={mandates.reduce((a, m) => a + m.submissions, 0)} hint="duplicate-checked in ≤ 2 s" />
        <Stat label="Partner hires, 90 days" value={19} hint="joining rate 91%" />
        <Stat label="Held in escrow" value={inr(449820)} hint="3 hires in replacement period" />
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'mandates', label: 'Mandates', count: mandates.length },
        { value: 'partners', label: 'Compare partners', count: PARTNERS.length },
        { value: 'escrow', label: 'How escrow works' },
      ]} />
      {tab === 'mandates' && <Mandates />}
      {tab === 'partners' && <Compare />}
      {tab === 'escrow' && <Escrow />}
      <NewMandate open={creating} onClose={() => setCreating(false)} />
    </>
  )
}

function Mandates() {
  const { mandates } = useOrg()
  return (
    <Card pad={false}>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Role</th><th>Fee</th><th>Replacement</th><th>Payment</th><th>Partners</th><th>Submissions</th><th>Terms</th><th>Status</th></tr></thead>
          <tbody>
            {mandates.map(m => (
              <tr key={m.id}>
                <td><div className="strong">{m.role}</div><div className="xs muted">{m.seats} seat{m.seats > 1 ? 's' : ''}</div></td>
                <td className="num">{m.fee}% of CTC</td>
                <td className="num">{m.replacement} days</td>
                <td className="small">{m.terms}</td>
                <td className="small">{m.partners.length ? m.partners.join(', ') : <span className="muted">All verified partners</span>}</td>
                <td className="num">{m.submissions}</td>
                <td>{m.submissions > 0 ? <Badge icon={<Lock />} title="Fee terms locked at first submission (BR-07)">Locked</Badge> : <Badge tone="outline" icon={<LockOpen />}>Editable</Badge>}</td>
                <td><Badge tone={m.status === 'Open' ? 'ok' : m.status === 'Filled' ? 'brand' : 'neutral'}>{m.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function Compare() {
  const { toast } = useStore()
  return (
    <>
      <Card pad={false}>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Partner</th><th>Partner Score</th><th>Specialization</th><th>Verified placements</th><th>Submit → interview</th><th>Interview → offer</th><th>Joining rate</th><th>Response</th><th>Disputes</th><th /></tr></thead>
            <tbody>
              {PARTNERS.map(p => (
                <tr key={p.name}>
                  <td><div className="row gap-8"><Avatar name={p.name} color={p.color} size={30} /><div><div className="strong">{p.name}</div><div className="xs muted">{p.owner}</div></div></div></td>
                  <td><span className="row gap-4 strong"><Star width={14} height={14} color="#b45309" fill="#fcd34d" />{p.score.toFixed(1)}</span></td>
                  <td className="small">{p.spec}</td>
                  <td className="num">{p.placements}</td>
                  <td className="num">{p.s2i}%</td>
                  <td className="num">{p.i2o}%</td>
                  <td className="num">{p.join}%</td>
                  <td className="num">{p.resp}</td>
                  <td className="num">{p.disputes}</td>
                  <td><button className="btn btn-sm" onClick={() => toast(`${p.name} invited to your open mandates`)}>Invite</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="mt-16"><AIExplain>Partner Score is recomputed weekly from submission-to-interview, interview-to-offer, joining rate, response time and dispute rate (PTR-09); Vertex leads because 91% of its placements joined.</AIExplain></div>
    </>
  )
}

function Escrow() {
  const ctc = 18, fee = 8.33
  const feeAmt = Math.round(ctc * 100000 * fee / 100)
  const platform = Math.round(feeAmt * 0.15)
  const partner = feeAmt - platform
  const tds = Math.round(partner * 0.1)
  const steps = [
    { t: 'Mandate published', s: `Fee ${fee}% of first-year CTC, 60-day replacement, locked at first submission.` },
    { t: 'Consented submission', s: 'First valid, consented submission owns the candidate for this job for 90 days (BR-06).' },
    { t: 'Offer accepted', s: `You fund escrow: ${inr(feeAmt)} for an ₹${ctc} LPA hire, held by a licensed payment partner.` },
    { t: 'Joined + 60 days', s: 'Joining confirmed by you or your HRIS; the replacement period runs.' },
    { t: 'Released', s: `Partner gets ${inr(partner)} (85%) less TDS of ${inr(tds)}; Talent-IQ keeps ${inr(platform)} (15%). GST invoices issued.` },
  ]
  return (
    <div className="col gap-16">
      <div className="org-flow">
        {steps.map((s, i) => (
          <div key={s.t} className="st">
            <span className="n">{i + 1}</span>
            <div className="small strong">{s.t}</div>
            <div className="xs muted mt-4">{s.s}</div>
          </div>
        ))}
      </div>
      <div className="grid g-3">
        <Stat label="Agency fee held" value={inr(feeAmt)} hint={`${fee}% of ₹${ctc} LPA`} />
        <Stat label="Partner payout (85%)" value={inr(partner)} hint={`within 7 days of release · TDS ${inr(tds)}`} />
        <Stat label="Platform fee (15%)" value={inr(platform)} hint="invoiced to you with GST" />
      </div>
      <Callout tone="ok" icon={<ShieldCheck />}>If the hire leaves within the replacement period, the partner owes a replacement or the escrow is refunded. Disputes are decided by Talent-IQ within 10 business days with evidence from both sides (PTR-08).</Callout>
    </div>
  )
}

function NewMandate({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { setMandates } = useOrg()
  const { toast } = useStore()
  const live = ORG_JOBS.filter(j => j.status === 'Live')
  const [job, setJob] = useState(live[2].id)
  const [fee, setFee] = useState(8.33)
  const [rep, setRep] = useState(60)
  const [invite, setInvite] = useState<string[]>(['Vertex Talent Partners'])
  const j = live.find(x => x.id === job)!
  const mid = (j.salaryMin + j.salaryMax) / 2
  const estFee = Math.round(mid * 100000 * fee / 100)
  const feeErr = fee < 4 || fee > 20 ? 'Use a fee between 4% and 20% of first-year CTC.' : ''

  const publish = () => {
    if (feeErr) return
    setMandates(m => [{ id: 'm' + Date.now(), role: j.title, fee, replacement: rep, terms: '7 days after release', partners: invite, submissions: 0, status: 'Open', seats: j.seats }, ...m])
    onClose()
    toast(`Mandate published for ${j.title} · ${invite.length ? `${invite.length} partner${invite.length > 1 ? 's' : ''} invited` : 'open to all verified partners'}`)
  }

  return (
    <Modal open={open} onClose={onClose} title="Publish a mandate" subtitle="Terms are visible to partners before they accept, and lock at the first submission (BR-07)."
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!!feeErr} onClick={publish}>Publish mandate<ArrowRight /></button></>}>
      <div className="col gap-12">
        <div><label className="label" htmlFor="mj">Job</label>
          <select id="mj" className="select" value={job} onChange={e => setJob(e.target.value)}>{live.map(x => <option key={x.id} value={x.id}>{x.title} · ₹{x.salaryMin}–{x.salaryMax} LPA</option>)}</select></div>
        <div className="grid g-2">
          <div><label className="label" htmlFor="mf">Fee (% of first-year CTC)</label><input id="mf" type="number" step={0.01} className={'input' + (feeErr ? ' input-err' : '')} value={fee} onChange={e => setFee(+e.target.value)} />
            {feeErr ? <div className="field-err">{feeErr}</div> : <div className="field-hint">About {inr(estFee)} at the band midpoint</div>}</div>
          <div><label className="label" htmlFor="mr">Replacement period</label>
            <select id="mr" className="select" value={rep} onChange={e => setRep(+e.target.value)}>{[30, 60, 90].map(d => <option key={d} value={d}>{d} days</option>)}</select></div>
        </div>
        <div><span className="label">Payment terms</span><div className="small">Paid to the partner within 7 days of escrow release</div></div>
        <div>
          <span className="label">Invite partners <span className="muted" style={{ fontWeight: 400 }}>· leave empty to open to all verified partners</span></span>
          <div className="col gap-4">
            {PARTNERS.slice(0, 4).map(p => (
              <label key={p.name} className={'org-pick' + (invite.includes(p.name) ? ' on' : '')} style={{ cursor: 'pointer' }}>
                <input type="checkbox" checked={invite.includes(p.name)} onChange={() => setInvite(i => i.includes(p.name) ? i.filter(x => x !== p.name) : [...i, p.name])} style={{ accentColor: 'var(--role)' }} />
                <span className="grow small strong">{p.name}</span>
                <span className="xs muted row gap-4"><Star width={12} height={12} color="#b45309" fill="#fcd34d" />{p.score.toFixed(1)}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  )
}
