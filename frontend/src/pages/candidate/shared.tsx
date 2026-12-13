import { ReactNode, useState } from 'react'
import { Bookmark, BookmarkCheck, CircleCheck, CircleDot, FileText, IndianRupee, ShieldCheck, Timer, Zap } from 'lucide-react'
import { Badge, LogoTile, MatchRing, Modal, Toggle } from '../../components/ui'
import { companyById } from '../../data/jobs'
import { daysAgo, lpaRange } from '../../data/format'
import type { Job } from '../../data/types'
import { PRIYA } from '../../data/persona'
import { useStore } from '../../store'

export function SalaryBadge({ job }: { job: Job }) {
  return <Badge tone="brand" icon={<IndianRupee />}>{job.salaryMax < 2 ? `₹${Math.round(job.salaryMin * 100000 / 12 / 1000)}–${Math.round(job.salaryMax * 100000 / 12 / 1000)}k / month` : lpaRange(job.salaryMin, job.salaryMax)}</Badge>
}

export function JobRow({ job, selected, onClick }: { job: Job; selected?: boolean; onClick?: () => void }) {
  const c = companyById(job.companyId)
  const { applications, savedJobIds, toggleSave } = useStore()
  const applied = applications.find(a => a.jobId === job.id)
  const saved = savedJobIds.includes(job.id)
  return (
    <div className={'cd-job' + (selected ? ' sel' : '')} onClick={onClick} role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter') onClick?.() }}>
      <LogoTile name={c.name} color={c.color} size={42} />
      <div className="grow" style={{ minWidth: 0 }}>
        <div className="row between" style={{ alignItems: 'flex-start' }}>
          <div style={{ minWidth: 0 }}>
            <h4 className="truncate">{job.title}</h4>
            <div className="small muted">{c.name} · {job.city} · {job.workMode}</div>
          </div>
          <button className="btn btn-ghost btn-icon btn-sm" aria-label={saved ? 'Unsave' : 'Save'} onClick={e => { e.stopPropagation(); toggleSave(job.id) }}>
            {saved ? <BookmarkCheck color="var(--role)" /> : <Bookmark />}
          </button>
        </div>
        <div className="row wrap gap-4 mt-8">
          <SalaryBadge job={job} />
          {c.verified && <Badge tone="ok" icon={<ShieldCheck />}>Verified</Badge>}
          <Badge icon={<Timer />} title="Responsiveness Score: share of applications updated within 7 days">{c.responsiveness}% respond in 7d</Badge>
          {job.isNew && <span className="badge cd-new">Just posted</span>}
          {applied && <Badge tone="role" icon={<CircleCheck />}>Applied{applied.priority ? ' · Priority' : ''}</Badge>}
        </div>
        <div className="cd-reason" style={{ color: '#166534', paddingBottom: 0 }}><CircleCheck />{job.reasons[0]}</div>
        <div className="cd-reason" style={{ color: '#9a3412', paddingTop: 2 }}><CircleDot />{job.gaps[0]}</div>
      </div>
      <div className="col" style={{ alignItems: 'center', gap: 4 }}>
        <MatchRing score={job.match} size={54} />
        <span className="xs faint">{daysAgo(job.postedDaysAgo)}</span>
      </div>
    </div>
  )
}

/** One-tap apply with a tailored resume preview (USR-08) and Priority Apply (USR-09, BR-08). */
export function ApplyModal({ job, open, onClose }: { job: Job; open: boolean; onClose: () => void }) {
  const { apply, withdraw, priorityLeft, toast } = useStore()
  const [priority, setPriority] = useState(false)
  const c = companyById(job.companyId)
  const submit = () => {
    apply(job.id, priority)
    onClose()
    toast(<>Applied to <b>{c.name}</b>{priority ? ' with Priority' : ''}. Response Guarantee: status within 14 days.</>, () => withdraw(job.id))
  }
  return (
    <Modal open={open} onClose={onClose} wide title={`Apply to ${job.title}`} subtitle={`${c.name} · ${job.city}`}
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={submit}><CircleCheck />Send application</button></>}>
      <div className="grid g-main-wide" style={{ gap: 18 }}>
        <div>
          <div className="row between mb-8"><span className="section-title" style={{ fontSize: 14 }}>Tailored resume preview</span><Badge tone="brand"><FileText />Generated for this job</Badge></div>
          <div className="card" style={{ padding: 18, background: '#fcfcfd', fontSize: 12.5, lineHeight: 1.55 }}>
            <div className="bold" style={{ fontSize: 16 }}>{PRIYA.name}</div>
            <div className="muted">{PRIYA.city} · {PRIYA.languages.join(', ')} · Verified on Talent-IQ</div>
            <div className="divider" />
            <div className="strong">Summary</div>
            <p className="muted">Final-year CS student with an Advanced-assessed React skill and a 3-month frontend internship at a fintech, focused on {job.skills.slice(0, 2).join(' and ')}.</p>
            <div className="strong mt-8">Relevant experience</div>
            <p className="muted">Frontend Engineering Intern, Orbitly Fintech (May–Jul 2026) — built the refunds status screen used by 40,000 merchants; cut checkout bundle size by 18%.</p>
            <div className="strong mt-8">Skills ordered for this role</div>
            <p className="muted">{job.skills.join(' · ')}</p>
          </div>
          <div className="ai-line mt-8"><ShieldCheck />Tailoring reorders and rephrases only. It adds no fact that is not already on your Talent Passport.</div>
        </div>
        <div className="col gap-12">
          <div className="card" style={{ padding: 14 }}>
            <div className="row between">
              <div className="row gap-8"><Zap width={18} color="var(--role)" /><span className="strong">Priority Apply</span></div>
              <Toggle on={priority} onChange={v => setPriority(v && priorityLeft > 0)} label="Priority Apply" />
            </div>
            <p className="small muted mt-8">Flags strong intent to the recruiter and places you in the top 20% of the queue. {priorityLeft} of 3 left this week; unused ones don't roll over.</p>
            {priorityLeft === 0 && <p className="small" style={{ color: 'var(--warn)' }}>No priority applications left this week.</p>}
          </div>
          <div className="card" style={{ padding: 14 }}>
            <div className="strong mb-8">What {c.name} will see</div>
            <div className="col small" style={{ gap: 6 }}>
              <span className="row gap-8"><CircleCheck width={15} color="#15803d" />Talent Passport with verification levels</span>
              <span className="row gap-8"><CircleCheck width={15} color="#15803d" />Match Score {job.match} and reasons</span>
              <span className="row gap-8"><CircleDot width={15} color="#94a3b8" />Phone and email only after you accept a contact request</span>
            </div>
          </div>
          <div className="callout callout-info"><Timer /><div>You'll get a status within <b>14 days</b> or a reasoned closure. {c.name} updates {c.responsiveness}% of applications within 7 days.</div></div>
        </div>
      </div>
    </Modal>
  )
}

export function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="mt-24">
      <div className="row between mb-12"><h2 className="section-title">{title}</h2>{action}</div>
      {children}
    </div>
  )
}

