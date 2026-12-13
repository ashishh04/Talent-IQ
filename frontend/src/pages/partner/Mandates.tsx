import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, Clock, Lock, MapPin, Search, Upload, Users, X } from 'lucide-react'
import { AIExplain, Badge, Callout, Card, EmptyState, LogoTile, MatchRing, Modal, PageHeader, Tabs, VerifiedEmployer } from '../../components/ui'
import { companyById } from '../../data/jobs'
import { inr, lpaRange } from '../../data/format'
import { useStore } from '../../store'
import { Mandate, PLATFORM_SHARE } from './data'
import { usePartner } from './state'

type View = 'all' | 'invited' | 'active'
const FAMILIES = ['All', 'Technology', 'Data', 'Sales', 'Customer operations', 'Leadership'] as const

export default function Mandates() {
  const [params, setParams] = useSearchParams()
  const view = (params.get('view') as View) || 'all'
  const { mandates, setMandateStatus, restoreMandate } = usePartner()
  const { toast } = useStore()
  const [q, setQ] = useState('')
  const [family, setFamily] = useState<(typeof FAMILIES)[number]>('All')
  const [minFee, setMinFee] = useState(0)
  const [review, setReview] = useState<Mandate | null>(null)

  const list = useMemo(() => mandates
    .filter(m => view === 'all' ? m.status !== 'active' : m.status === view)
    .filter(m => family === 'All' || m.family === family)
    .filter(m => m.feePct >= minFee)
    .filter(m => {
      if (!q) return true
      const c = companyById(m.companyId)
      return (m.role + ' ' + c.name + ' ' + m.city + ' ' + m.skills.join(' ')).toLowerCase().includes(q.toLowerCase())
    })
    .sort((a, b) => (a.status === 'invited' ? -1 : 0) - (b.status === 'invited' ? -1 : 0) || b.fit - a.fit), [mandates, view, family, minFee, q])

  const accept = (m: Mandate) => {
    setMandateStatus(m.id, 'active')
    setReview(null)
    toast(<>Mandate accepted: <b>{m.role}</b>. Fee terms are locked at your first submission.</>, () => restoreMandate(m))
  }
  const decline = (m: Mandate) => {
    setMandateStatus(m.id, 'declined')
    toast(<>Declined {companyById(m.companyId).name} invitation</>, () => restoreMandate(m))
  }

  const counts = {
    all: mandates.filter(m => m.status !== 'active').length,
    invited: mandates.filter(m => m.status === 'invited').length,
    active: mandates.filter(m => m.status === 'active').length,
  }

  return (
    <>
      <PageHeader
        title="Mandate marketplace"
        subtitle="Open mandates from verified organizations and direct invitations. Fee %, replacement period and payment terms are shown before you accept."
      />
      <Tabs<View> value={view} onChange={v => setParams(v === 'all' ? {} : { view: v })} tabs={[
        { value: 'all', label: 'Open to you', count: counts.all },
        { value: 'invited', label: 'Direct invitations', count: counts.invited },
        { value: 'active', label: 'Accepted', count: counts.active },
      ]} />

      <div className="row wrap gap-12 mb-16">
        <div className="input-wrap" style={{ width: 300 }}>
          <Search />
          <input className="input" placeholder="Role, company, skill or city" value={q} onChange={e => setQ(e.target.value)} aria-label="Search mandates" />
        </div>
        <div className="row wrap gap-4">
          {FAMILIES.map(f => <button key={f} className={'chip' + (family === f ? ' on' : '')} onClick={() => setFamily(f)}>{f}</button>)}
        </div>
        <label className="row small muted" style={{ marginLeft: 'auto' }}>
          Minimum fee
          <select className="select" style={{ width: 110, height: 34 }} value={minFee} onChange={e => setMinFee(Number(e.target.value))} aria-label="Minimum fee">
            <option value={0}>Any</option>
            <option value={8.33}>8.33%+</option>
            <option value={10}>10%+</option>
            <option value={12}>12%+</option>
          </select>
        </label>
      </div>

      {list.length === 0 ? (
        <Card><EmptyState icon={<Search />} title="No mandates match">Clear a filter to see more.</EmptyState></Card>
      ) : (
        <div className="col gap-12">
          {list.map(m => <MandateCard key={m.id} m={m} onReview={() => setReview(m)} onDecline={() => decline(m)} />)}
        </div>
      )}

      <Modal open={!!review} onClose={() => setReview(null)} title="Review fee terms" subtitle="These terms lock before your first submission and cannot change afterwards (BR-07)."
        footer={review && <>
          <button className="btn" onClick={() => setReview(null)}>Cancel</button>
          <button className="btn btn-primary" onClick={() => accept(review)}><Check />Accept mandate</button>
        </>}>
        {review && <Terms m={review} />}
      </Modal>
    </>
  )
}

function MandateCard({ m, onReview, onDecline }: { m: Mandate; onReview: () => void; onDecline: () => void }) {
  const c = companyById(m.companyId)
  const midFee = Math.round(((m.salaryMin + m.salaryMax) / 2) * 100000 * (m.feePct / 100))
  return (
    <section className={'card ptr-mandate' + (m.status === 'invited' ? ' ptr-invite' : '')}>
      <div className="ptr-mandate-top">
        <LogoTile name={c.name} color={c.color} size={44} />
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="row wrap gap-4">
            {m.status === 'invited' && <Badge tone="warn">Direct invitation</Badge>}
            {m.status === 'active' && <Badge tone="ok" icon={<Check />}>Accepted</Badge>}
            {m.locked && <Badge tone="outline" icon={<Lock />}>Terms locked</Badge>}
          </div>
          <h3 style={{ fontSize: 16, marginTop: 6 }}>{m.role}</h3>
          <div className="row wrap small muted mt-4" style={{ gap: 12 }}>
            <span className="strong" style={{ fontWeight: 600 }}>{c.name}</span>
            <VerifiedEmployer small />
            <span className="row gap-4"><MapPin width={13} />{m.city} · {m.workMode}</span>
            <span className="row gap-4"><Users width={13} />{m.seats - m.filled} of {m.seats} seats open</span>
            <span className="row gap-4"><Clock width={13} />Posted {m.postedDaysAgo}d ago · {m.partnersWorking} partners working</span>
          </div>
        </div>
        <div className="col" style={{ alignItems: 'center', gap: 2 }}>
          <MatchRing score={m.fit} size={52} />
          <span className="xs muted-2">Pool fit</span>
        </div>
      </div>

      <div className="ptr-terms">
        <div><div className="t-k">Fee</div><div className="t-v">{m.feePct}% of CTC</div></div>
        <div><div className="t-k">Replacement period</div><div className="t-v">{m.replacementDays} days</div></div>
        <div><div className="t-k">Payment terms</div><div className="t-v">≤ {m.paymentDays} days after release</div></div>
        <div><div className="t-k">Salary band</div><div className="t-v">{lpaRange(m.salaryMin, m.salaryMax)}</div></div>
      </div>

      <div className="row wrap gap-4">
        {m.skills.map(s => <span key={s} className="badge badge-outline">{s}</span>)}
        <span className="xs muted" style={{ marginLeft: 'auto' }}>Est. your share per hire at mid-band: <b className="num">{inr(midFee * (1 - PLATFORM_SHARE))}</b></span>
      </div>

      <AIExplain>{m.fitWhy}</AIExplain>

      <div className="row" style={{ justifyContent: 'flex-end' }}>
        {m.status === 'active' ? (
          <Link to={`/app/partner/submit?mandate=${m.id}`} className="btn btn-primary"><Upload />Submit candidate</Link>
        ) : (
          <>
            {m.status === 'invited' && <button className="btn btn-ghost" onClick={onDecline}><X />Decline</button>}
            <button className="btn btn-primary" onClick={onReview}>Review and accept</button>
          </>
        )}
      </div>
    </section>
  )
}

function Terms({ m }: { m: Mandate }) {
  const c = companyById(m.companyId)
  const ctc = (m.salaryMin + m.salaryMax) / 2
  const fee = Math.round(ctc * 100000 * (m.feePct / 100))
  const platform = Math.round(fee * PLATFORM_SHARE)
  return (
    <div className="col gap-16">
      <div className="row gap-12">
        <LogoTile name={c.name} color={c.color} size={40} />
        <div>
          <div className="strong">{m.role}</div>
          <div className="small muted">{c.name} · {c.industry} · Responsiveness {c.responsiveness}%</div>
        </div>
      </div>
      <table className="table">
        <tbody>
          <tr><td className="muted">Fee</td><td className="strong right">{m.feePct}% of first-year CTC</td></tr>
          <tr><td className="muted">Escrow</td><td className="strong right">Funded by {c.name} at offer acceptance</td></tr>
          <tr><td className="muted">Release trigger</td><td className="strong right">Joining + {m.replacementDays}-day replacement period</td></tr>
          <tr><td className="muted">Payout</td><td className="strong right">≤ {m.paymentDays} days after release, with GST invoice</td></tr>
          <tr><td className="muted">Ownership</td><td className="strong right">First consented submission owns the candidate for 90 days</td></tr>
        </tbody>
      </table>
      <div className="card card-pad" style={{ background: 'var(--surface-2)' }}>
        <div className="xs muted strong mb-8">EXAMPLE AT MID-BAND CTC ₹{ctc} LPA</div>
        <div className="row between small"><span>Agency fee</span><span className="num strong">{inr(fee)}</span></div>
        <div className="row between small mt-4"><span className="muted">Talent-IQ platform fee (15%)</span><span className="num">− {inr(platform)}</span></div>
        <div className="row between small mt-4"><span className="muted">TDS u/s 194J (10%) on your share</span><span className="num">− {inr(Math.round((fee - platform) * 0.1))}</span></div>
        <hr className="divider" />
        <div className="row between"><span className="strong">You receive</span><span className="num bold">{inr(Math.round((fee - platform) * 0.9))}</span></div>
      </div>
      <Callout tone="info">Candidates never pay to be submitted (BR-01). Asking a candidate for money suspends your account pending review.</Callout>
    </div>
  )
}
