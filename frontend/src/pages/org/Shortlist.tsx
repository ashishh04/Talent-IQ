import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  BadgeCheck, Bot, Building2, CircleCheck, CircleMinus, Clock, EyeOff, GraduationCap, Lock, MessageSquare, Send, ShieldCheck, TriangleAlert, UserRound, Users, Zap,
} from 'lucide-react'
import { AIExplain, Badge, Callout, Card, EmptyState, MatchRing, Modal, PageHeader, Stat, Toggle, VERIFY_META } from '../../components/ui'
import { CANDIDATES } from '../../data/candidates'
import type { Candidate, VerifyLevel } from '../../data/types'
import { useStore } from '../../store'
import { FE_APPLICANTS, ORG_JOBS } from './data'
import { blindId, CandAvatar, KV, NEXT_STAGE, PriorityBadge, priyaAsCandidate, SourceBadge, StageBadge } from './shared'
import { useCandidateView, useOrg } from './state'

type View = Candidate & { rejectedReason?: string }

export function SkillPill({ name, level }: { name: string; level: VerifyLevel }) {
  const m = VERIFY_META[level]
  const Icon = level === 'self' ? UserRound : level === 'assessed' ? BadgeCheck : level === 'institution' ? GraduationCap : Building2
  return <span className="badge" style={{ background: m.bg, color: m.color }} title={`${name} · ${m.label}`}><Icon />{name}</span>
}

const REJECT_REASONS = ['Skills do not match the must-haves', 'Experience below the requirement', 'Salary expectation outside the band', 'Location or work-mode mismatch', 'Closer matches selected', 'Position filled']

type Filter = 'all' | 'priority' | 'verified' | 'partner' | 'campus' | 'flagged'

export default function Shortlist() {
  const [params, setParams] = useSearchParams()
  const { applications, jobs, toast } = useStore()
  const { setStage, setConsent, reject, unreject } = useOrg()
  const view = useCandidateView()
  const jobId = params.get('job') ?? 'j-kes-be'
  const [blind, setBlind] = useState(false)
  const [filter, setFilter] = useState<Filter>('all')
  const [showClosed, setShowClosed] = useState(false)
  const [open, setOpen] = useState<View | null>(null)
  const [rejecting, setRejecting] = useState<View | null>(null)
  const [reason, setReason] = useState('')

  const published = jobs.filter(j => j.isNew && j.companyId === 'kestrel')
  const jobOptions = [...published.map(j => ({ id: j.id, title: j.title, applicants: 0 })), ...ORG_JOBS.filter(j => j.status === 'Live').map(j => ({ id: j.id, title: j.title, applicants: j.applicants }))]
  const job = jobOptions.find(j => j.id === jobId) ?? jobOptions.find(j => j.id === 'j-kes-be')!

  const priyaApp = applications.find(a => a.jobId === 'j-kes-fe')
  const base: Candidate[] = useMemo(() => {
    if (job.id === 'j-kes-be') return CANDIDATES
    if (job.id === 'j-kes-fe') return priyaApp ? [priyaAsCandidate(priyaApp), ...FE_APPLICANTS] : FE_APPLICANTS
    return []
  }, [job.id, priyaApp])

  const all = base.map(view).sort((a, b) => b.match - a.match)
  const verifiedCount = (c: Candidate) => c.skills.filter(s => s.level !== 'self').length
  const list = all.filter(c => {
    if (!showClosed && c.stage === 'Closed') return false
    if (filter === 'priority') return c.priority
    if (filter === 'verified') return verifiedCount(c) >= 2
    if (filter === 'partner') return c.source === 'Partner'
    if (filter === 'campus') return c.source === 'Campus'
    if (filter === 'flagged') return !!c.aiFlag
    return true
  })
  const closedCount = all.filter(c => c.stage === 'Closed').length

  const display = (c: View) => blind ? blindId(c.id) : c.name

  const advance = (c: View) => {
    const next = NEXT_STAGE[c.stage]
    if (!next) return
    const prev = c.stage
    setStage(c.id, next)
    toast(`${display(c)} moved to ${next} · candidate notified`, () => setStage(c.id, prev))
    if (open?.id === c.id) setOpen({ ...c, stage: next })
  }
  const requestConsent = (c: View) => {
    setConsent(c.id, 'pending')
    toast(`Contact request sent to ${display(c)} · expires in 7 days`)
    if (open?.id === c.id) setOpen({ ...c, consent: 'pending' })
  }
  const confirmReject = () => {
    if (!rejecting || !reason) return
    const c = rejecting, prev = c.stage
    reject(c.id, reason)
    toast(`${display(c)} closed: “${reason}”. They can ask for a human review.`, () => unreject(c.id, prev))
    setRejecting(null); setReason(''); setOpen(null)
  }

  const filters: { k: Filter; label: string; n: number }[] = [
    { k: 'all', label: 'All', n: all.filter(c => c.stage !== 'Closed').length },
    { k: 'priority', label: 'Priority Apply', n: all.filter(c => c.priority).length },
    { k: 'verified', label: '2+ verified skills', n: all.filter(c => verifiedCount(c) >= 2).length },
    { k: 'partner', label: 'Partner', n: all.filter(c => c.source === 'Partner').length },
    { k: 'campus', label: 'Campus', n: all.filter(c => c.source === 'Campus').length },
    { k: 'flagged', label: 'Flagged for review', n: all.filter(c => c.aiFlag).length },
  ]

  return (
    <>
      <PageHeader title="AI-ranked shortlist"
        subtitle="Ranked on verified skills, experience and location. Protected attributes are never ranking features. AI recommends; your team decides."
        actions={
          <select className="select" style={{ width: 300 }} value={job.id} onChange={e => setParams({ job: e.target.value })} aria-label="Job">
            {jobOptions.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
        } />

      <div className="grid g-4 mb-16">
        <Stat icon={<Users />} label="Applicants" value={(job.applicants + (job.id === 'j-kes-fe' && priyaApp ? 1 : 0)).toLocaleString('en-IN')} hint={job.id === 'j-kes-be' ? 'Top 9 shown, re-ranked hourly' : undefined} />
        <Stat icon={<CircleCheck />} label="Shortlist-ready" value={all.filter(c => c.match >= 70 && c.stage !== 'Closed').length} hint="match ≥ 70" />
        <Stat icon={<Zap />} label="Priority applications" value={all.filter(c => c.priority).length} hint="placed in the top 20% of the queue" />
        <Stat icon={<Bot />} label="Flagged for review" value={all.filter(c => c.aiFlag).length} hint="never auto-rejected" />
      </div>

      <div className="card card-pad mb-16">
        <div className="row between wrap gap-12">
          <div className="row wrap gap-4">
            {filters.map(f => (
              <button key={f.k} className={'chip' + (filter === f.k ? ' on' : '')} onClick={() => setFilter(f.k)}>{f.label} <span className="muted-2">{f.n}</span></button>
            ))}
          </div>
          <div className="row gap-16">
            {closedCount > 0 && <label className="check"><input type="checkbox" checked={showClosed} onChange={e => setShowClosed(e.target.checked)} />Show closed ({closedCount})</label>}
            <div className="row gap-8">
              <Toggle on={blind} onChange={setBlind} label="Blind mode" />
              <div>
                <div className="small strong row gap-4"><EyeOff width={14} height={14} />Blind mode</div>
                <div className="xs muted">Hides name, photo, gender, age, college, address</div>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-12">
          <AIExplain>Ranked by verified must-have skills (Java, Spring Boot, Kafka) first, then experience, then location. Gender, age, college name and photo are excluded from the model (PLT-03).</AIExplain>
        </div>
      </div>

      <Card pad={false}>
        {list.length === 0 ? (
          base.length === 0
            ? <EmptyState icon={<Clock />} title="Shortlist is being prepared">The first AI-ranked shortlist appears within an hour of going live, where supply exists (ORG-06).</EmptyState>
            : <EmptyState icon={<Users />} title="No candidates in this view">Try another filter.</EmptyState>
        ) : list.map((c, i) => {
          const next = NEXT_STAGE[c.stage]
          return (
            <div key={c.id} className={'org-cand' + (c.stage === 'Closed' ? ' closed' : '')}>
              <div className="rank">#{i + 1}</div>
              <MatchRing score={c.match} size={56} />
              <div style={{ minWidth: 0 }}>
                <div className="row wrap gap-8">
                  <button className="name" style={{ border: 0, background: 'none', padding: 0 }} onClick={() => setOpen(c)}>{display(c)}</button>
                  {c.id === 'priya' && !blind && <Badge tone="role">Applied just now</Badge>}
                  {c.priority && <PriorityBadge />}
                  <SourceBadge c={c} />
                  <StageBadge stage={c.stage} />
                </div>
                <div className="small muted mt-4">
                  {c.headline} · {c.city}{!blind && ` · ${c.college}`} · notice {c.notice} · expects ₹{c.expectedLpa} LPA
                </div>
                <div className="row wrap gap-4 mt-8">{c.skills.map(s => <SkillPill key={s.name} {...s} />)}</div>
                <div className="org-rg">
                  <div><h5>Why ranked here</h5><ul>{c.reasons.map(r => <li key={r}><CircleCheck color="var(--ok)" />{r}</li>)}</ul></div>
                  <div><h5>Gaps to probe</h5><ul>{c.gaps.map(g => <li key={g}><CircleMinus color="var(--warn)" />{g}</li>)}</ul></div>
                </div>
                {c.aiFlag && (
                  <div className="org-flagline mt-12">
                    <Bot />
                    <div><b>AI-application detection:</b> {c.aiFlag}. <span className="muted">Shown for your judgement. It never rejects anyone automatically (ORG-23).</span></div>
                  </div>
                )}
                {c.rejectedReason && <div className="xs muted mt-8">Closed with reason: “{c.rejectedReason}”. The candidate can request an explanation and a human review (BR-11).</div>}
              </div>
              <div className="org-actions">
                {next && c.stage !== 'Closed' && <button className="btn btn-primary btn-sm" onClick={() => advance(c)}>Move to {next}</button>}
                <button className="btn btn-sm" onClick={() => setOpen(c)}>View Passport</button>
                {c.consent === 'granted'
                  ? <span className="xs muted row gap-4" style={{ justifyContent: 'center' }}><ShieldCheck width={13} height={13} color="var(--ok)" />Contact shared</span>
                  : c.consent === 'pending'
                    ? <span className="xs muted row gap-4" style={{ justifyContent: 'center' }}><Clock width={13} height={13} />Consent pending · 7 days</span>
                    : <button className="btn btn-ghost btn-sm" onClick={() => requestConsent(c)}><Send />Request contact</button>}
                {c.stage !== 'Closed' && <button className="btn btn-ghost btn-sm" style={{ color: 'var(--bad)' }} onClick={() => { setRejecting(c); setReason('') }}>Close application</button>}
              </div>
            </div>
          )
        })}
      </Card>

      {/* Candidate detail */}
      <Modal open={!!open} onClose={() => setOpen(null)} wide
        title={open ? <span className="row gap-12"><CandAvatar c={open} blind={blind} size={40} /><span>{display(open)}</span></span> : ''}
        subtitle={open ? `${open.headline} · applied ${open.appliedDaysAgo === 0 ? 'today' : `${open.appliedDaysAgo} day${open.appliedDaysAgo > 1 ? 's' : ''} ago`}` : ''}
        footer={open && <>
          {open.stage !== 'Closed' && <button className="btn" style={{ color: 'var(--bad)' }} onClick={() => { setRejecting(open); setReason('') }}>Close application</button>}
          {['c1', 'c2', 'c5'].includes(open.id) && <Link to={`/app/org/hiring-room?c=${open.id}`} className="btn">Open Hiring Room</Link>}
          {NEXT_STAGE[open.stage] && open.stage !== 'Closed' && <button className="btn btn-primary" onClick={() => advance(open)}>Move to {NEXT_STAGE[open.stage]}</button>}
        </>}>
        {open && (
          <div className="grid g-main-wide" style={{ gap: 20 }}>
            <div className="col gap-16">
              <div className="row gap-16">
                <MatchRing score={open.match} size={72} stroke={6} />
                <div className="grow">
                  <div className="row wrap gap-4">{open.priority && <PriorityBadge />}<SourceBadge c={open} /><StageBadge stage={open.stage} /></div>
                  <AIExplain>Match {open.match}: {open.reasons[0].charAt(0).toLowerCase() + open.reasons[0].slice(1)}; the biggest gap is that {open.gaps[0].charAt(0).toLowerCase() + open.gaps[0].slice(1)}.</AIExplain>
                </div>
              </div>
              <div>
                <div className="section-title mb-8">Talent Passport</div>
                <div className="col gap-4">
                  {open.skills.map(s => (
                    <div key={s.name} className="row between" style={{ padding: '8px 10px', border: '1px solid var(--line)', borderRadius: 10 }}>
                      <span className="strong small">{s.name}</span>
                      <span className="badge" style={{ background: VERIFY_META[s.level].bg, color: VERIFY_META[s.level].color }}>{VERIFY_META[s.level].label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="org-rg" style={{ marginTop: 0 }}>
                <div><h5>Why ranked here</h5><ul>{open.reasons.map(r => <li key={r}><CircleCheck color="var(--ok)" />{r}</li>)}</ul></div>
                <div><h5>Gaps to probe</h5><ul>{open.gaps.map(g => <li key={g}><CircleMinus color="var(--warn)" />{g}</li>)}</ul></div>
              </div>
              {open.aiFlag && <Callout tone="warn" icon={<Bot />}><b>Flagged for review.</b> {open.aiFlag}. Never an automatic rejection.</Callout>}
            </div>
            <div className="col gap-16">
              <KV items={[
                ['Experience', open.experience],
                ['Location', open.city],
                ['Notice', open.notice],
                ['Expected', `₹${open.expectedLpa} LPA`],
                ['Source', open.partner ? `${open.source} · ${open.partner}` : open.source],
                ['College', blind ? <span className="row gap-4 muted"><EyeOff width={13} height={13} />Hidden</span> : open.college],
                ['Gender, age', blind ? <span className="row gap-4 muted"><EyeOff width={13} height={13} />Hidden</span> : <span className="muted">Not shown or used in ranking</span>],
              ]} />
              <div className="card card-pad" style={{ background: 'var(--surface-2)' }}>
                <div className="section-title row gap-4 mb-8"><Lock width={15} height={15} />Contact details</div>
                {open.consent === 'granted' ? (
                  <>
                    <p className="small">Shared with consent. Calls and messages go through a masked relay; the candidate can revoke access at any time (BR-05).</p>
                    <div className="row gap-4 mt-12">
                      <button className="btn btn-sm"><MessageSquare />Message</button>
                      <span className="xs muted">+91 ••••• ••{open.id.length * 7 % 90 + 10} · relay</span>
                    </div>
                  </>
                ) : open.consent === 'pending' ? (
                  <p className="small">Request sent. The candidate sees who is asking and why. It expires in 7 days if unanswered.</p>
                ) : (
                  <>
                    <p className="small">No phone or email is shown before the candidate accepts a request (ORG-07).</p>
                    <button className="btn btn-primary btn-sm mt-12" onClick={() => requestConsent(open)}><Send />Request contact</button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject with reason */}
      <Modal open={!!rejecting} onClose={() => setRejecting(null)} title="Close this application"
        subtitle={rejecting ? `${display(rejecting)} will receive the reason you pick, within the Response Guarantee.` : ''}
        footer={<>
          <button className="btn" onClick={() => setRejecting(null)}>Cancel</button>
          <button className="btn btn-danger" disabled={!reason} onClick={confirmReject}>Close with reason</button>
        </>}>
        <div className="col gap-4">
          {REJECT_REASONS.map(r => (
            <label key={r} className="org-pick" style={{ cursor: 'pointer' }}>
              <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} style={{ accentColor: 'var(--role)' }} />
              <span className="small">{r}</span>
            </label>
          ))}
        </div>
        <div className="mt-16"><Callout>A person makes this decision. The candidate can ask for an explanation and a human review (BR-11). You can undo for 10 seconds.</Callout></div>
      </Modal>
    </>
  )
}
