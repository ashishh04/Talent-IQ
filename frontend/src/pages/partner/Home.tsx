import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Briefcase, Gavel, Inbox, IndianRupee, Star, Store, Upload, Users, Wallet } from 'lucide-react'
import { AIExplain, Badge, Card, Funnel, LogoTile, PageHeader, Sparkline, Stat } from '../../components/ui'
import { companyById } from '../../data/jobs'
import { inr } from '../../data/format'
import { AGENCY, feeSplit, PIPE_STAGES, PLACEMENTS, SCORE_HISTORY, SUBMISSIONS } from './data'
import { usePartner } from './state'

export default function PartnerHome() {
  const nav = useNavigate()
  const { mandates, submissions } = usePartner()
  const active = mandates.filter(m => m.status === 'active')
  const invites = mandates.filter(m => m.status === 'invited')
  const thisMonth = 37 + (submissions.length - SUBMISSIONS.length)
  const due = PLACEMENTS.filter(p => ['Replacement period', 'Awaiting joining', 'Escrow funded'].includes(p.stage))
  const dueTotal = due.reduce((a, p) => a + feeSplit(p).net, 0)
  const consentPending = submissions.filter(s => s.stage === 'Consent pending').length

  const counts = PIPE_STAGES.map(st => ({ label: st, value: submissions.filter(s => PIPE_STAGES.indexOf(s.stage) >= PIPE_STAGES.indexOf(st)).length }))

  const actions = [
    { icon: <Inbox />, t: `${invites.length} direct mandate invitations`, s: 'Lumen Health and Monsoon Payments chose you. Fee terms are visible before you accept.', to: 'mandates?view=invited' },
    { icon: <Upload />, t: 'Submit 3 more for Backend Engineer II', s: 'Kestrel has 4 seats open. 31 pool candidates match; duplicate check runs in under 2 s.', to: 'submit?mandate=kestrel-be' },
    { icon: <Users />, t: `${consentPending} candidate consent pending`, s: 'Simran Kaur has not confirmed the Saffron submission. Resend the consent link.', to: 'pipeline' },
    { icon: <Gavel />, t: 'Dispute DSP-1042 decision due 18 Dec', s: 'Lumen Health replacement claim. Your evidence is in; no action needed unless asked.', to: 'earnings?tab=disputes' },
    { icon: <Wallet />, t: 'Payout of ₹1,14,750 net on 18 Dec', s: 'Nikhil Joshi completes the 60-day replacement period at Monsoon Payments.', to: 'earnings' },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Vertex Talent Partners · Talent partner"
        title="Good morning, Vikram"
        subtitle="Mandates, fair attribution and payment within 7 days of release, in one place."
        actions={<>
          <Link to="/app/partner/mandates" className="btn"><Store />Browse mandates</Link>
          <Link to="/app/partner/submit" className="btn btn-primary"><Upload />Submit candidate</Link>
        </>}
      />

      <div className="grid g-4 mb-16">
        <Stat icon={<Briefcase />} label="Active mandates" value={active.length} hint={`${invites.length} invitations waiting`} />
        <Stat icon={<Upload />} label="Submissions this month" value={thisMonth} delta="+18%" hint="vs November" />
        <Stat icon={<Star />} label="Partner Score" value={<span className="row gap-12">{AGENCY.partnerScore}<Sparkline data={SCORE_HISTORY} color="#b45309" width={80} height={28} /></span>} hint="Recomputed every Monday" />
        <Stat icon={<IndianRupee />} label="Payouts due (net of TDS)" value={inr(dueTotal)} hint={`${due.length} placements in escrow`} />
      </div>

      <div className="grid g-main">
        <div className="col gap-16">
          <Card title="Next best actions" actions={<span className="xs muted">Ranked by impact</span>}>
            <div className="col" style={{ gap: 10 }}>
              {actions.map(a => (
                <button key={a.t} className="nba" onClick={() => nav(`/app/partner/${a.to}`)}>
                  <span className="ico">{a.icon}</span>
                  <span className="grow"><h4>{a.t}</h4><p>{a.s}</p></span>
                  <ArrowRight width={16} color="#94a3b8" />
                </button>
              ))}
            </div>
          </Card>

          <Card title="Pipeline snapshot" actions={<Link to="/app/partner/pipeline" className="btn btn-sm btn-ghost">Open pipeline <ArrowRight /></Link>}>
            <Funnel stages={counts.slice(0, 6)} color="#b45309" />
            <div className="mt-16">
              <AIExplain>Your submission-to-interview rate is 48%, 16 points above the platform median, because 9 in 10 of your submissions carry an Assessed or Employer-verified skill.</AIExplain>
            </div>
          </Card>
        </div>

        <div className="col gap-16">
          <Card title="Payout timeline" actions={<Link to="/app/partner/earnings" className="btn btn-sm btn-ghost">Ledger</Link>}>
            <div className="tl">
              {PLACEMENTS.filter(p => p.stage !== 'Paid').map((p, i) => {
                const s = feeSplit(p)
                const c = companyById(p.companyId)
                return (
                  <div key={p.id} className={'tl-item' + (i === 0 ? ' now' : '')}>
                    <span className="tl-dot" />
                    <div className="row between">
                      <span className="small strong">{p.candidate}</span>
                      <span className="small num strong">{inr(s.net)}</span>
                    </div>
                    <div className="xs muted">{c.name} · {p.stage === 'In dispute' ? 'On hold: dispute open' : `Release ${p.releaseOn}`}</div>
                  </div>
                )
              })}
            </div>
          </Card>

          <Card title="Active mandates">
            <div className="list">
              {active.map(m => {
                const c = companyById(m.companyId)
                return (
                  <div key={m.id} className="list-item">
                    <LogoTile name={c.name} color={c.color} size={34} />
                    <div className="grow" style={{ minWidth: 0 }}>
                      <div className="small strong truncate">{m.role}</div>
                      <div className="xs muted">{c.name} · {m.seats - m.filled} of {m.seats} seats open</div>
                    </div>
                    <Badge tone="role">{m.feePct}%</Badge>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
