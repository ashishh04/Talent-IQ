import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CalendarClock, ChevronDown, ChevronUp, FileCheck2, MessageSquareText, Timer, Zap } from 'lucide-react'
import { Badge, Callout, Card, EmptyState, GuaranteeClock, LogoTile, Modal, PageHeader, Stat, Tabs } from '../../components/ui'
import { companyById } from '../../data/jobs'
import type { AppStatus } from '../../data/types'
import { useStore } from '../../store'

const STAGES: AppStatus[] = ['Applied', 'Viewed', 'Shortlisted', 'Interview', 'Offer']

export default function Applications() {
  const nav = useNavigate()
  const { applications, jobs, toast } = useStore()
  const [tab, setTab] = useState<'active' | 'closed'>('active')
  const [open, setOpen] = useState<string | null>(applications[0]?.id ?? null)
  const [explain, setExplain] = useState(false)
  const [booked, setBooked] = useState(false)

  const active = applications.filter(a => a.status !== 'Closed')
  const closed = applications.filter(a => a.status === 'Closed')
  const list = tab === 'active' ? active : closed

  return (
    <>
      <PageHeader title="Applications" subtitle="Every application gets a status within 14 days, or closes with a reason. No silence."
        actions={<button className="btn" onClick={() => nav('/app/candidate/jobs')}>Find more jobs</button>} />

      <div className="grid g-4 mb-16">
        <Stat label="Active" value={active.length} icon={<FileCheck2 />} />
        <Stat label="Answered" value={`${applications.filter(a => a.history.length > 1).length}/${applications.length}`} hint="Status changed at least once" icon={<MessageSquareText />} />
        <Stat label="Median first response" value="2.5 days" hint="Across your applications" icon={<Timer />} />
        <Stat label="Interviews" value={applications.filter(a => a.status === 'Interview').length} hint="Orbitly · Tue 11:00" icon={<CalendarClock />} />
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[{ value: 'active', label: 'Active', count: active.length }, { value: 'closed', label: 'Closed with reason', count: closed.length }]} />

      <Card pad={false}>
        {list.length === 0 && <EmptyState icon={<FileCheck2 />} title="Nothing here yet">Applications you send appear here with a live 14-day clock.</EmptyState>}
        {list.map(a => {
          const job = jobs.find(j => j.id === a.jobId)!
          const c = companyById(job.companyId)
          const stageIdx = STAGES.indexOf(a.status)
          const isOpen = open === a.id
          return (
            <div key={a.id}>
              <div className="cd-app" style={{ cursor: 'pointer' }} onClick={() => setOpen(isOpen ? null : a.id)}>
                <div className="row gap-12" style={{ minWidth: 0 }}>
                  <LogoTile name={c.name} color={c.color} size={40} />
                  <div style={{ minWidth: 0 }}>
                    <div className="strong truncate">{job.title}</div>
                    <div className="xs muted">{c.name} · applied {a.day === 0 ? 'today' : `${a.day} days ago`}</div>
                  </div>
                </div>
                <div className="row gap-4 wrap">
                  <Badge tone={a.status === 'Closed' ? 'neutral' : a.status === 'Interview' || a.status === 'Offer' ? 'ok' : 'role'}>{a.status}</Badge>
                  {a.priority && <Badge tone="brand" icon={<Zap />}>Priority</Badge>}
                </div>
                <div>
                  <div className="cd-stages">
                    {STAGES.map((s, i) => <span key={s} className={'s ' + (a.status === 'Closed' ? 'closed' : i <= stageIdx ? 'on' : '')} title={s} />)}
                  </div>
                  <div className="xs muted mt-4 truncate">{a.history[a.history.length - 1].note}</div>
                </div>
                <div className="row gap-8" style={{ justifyContent: 'flex-end' }}>
                  {a.status === 'Closed' ? <span className="xs muted">Closed day {a.history[a.history.length - 1].day}</span> : <GuaranteeClock day={a.day} />}
                  {isOpen ? <ChevronUp width={18} color="#94a3b8" /> : <ChevronDown width={18} color="#94a3b8" />}
                </div>
              </div>
              {isOpen && (
                <div className="rise" style={{ padding: '4px 20px 20px 72px', background: 'var(--surface-2)', borderBottom: '1px solid var(--line-2)' }}>
                  <div className="grid g-main-wide" style={{ gap: 20, paddingTop: 14 }}>
                    <div className="tl">
                      {a.history.map((h, i) => (
                        <div key={i} className={'tl-item ' + (i === a.history.length - 1 ? 'now' : 'done')}>
                          <span className="tl-dot" />
                          <div className="small strong">{h.status} <span className="muted xs" style={{ fontWeight: 400 }}>· day {h.day}</span></div>
                          <div className="small muted">{h.note}</div>
                        </div>
                      ))}
                      {a.status !== 'Closed' && (
                        <div className="tl-item"><span className="tl-dot" /><div className="small muted">Status guaranteed by day 14 · {14 - a.day} days left</div></div>
                      )}
                    </div>
                    <div className="col gap-8">
                      {a.status === 'Interview' && (
                        <Callout tone="ok" icon={<CalendarClock />}>
                          <b>Technical interview · Tue 15 Dec, 11:00</b><br />Google Meet · 45 min · with the Payments UI team.
                          <div className="row gap-8 mt-8">
                            <button className="btn btn-sm" onClick={e => { e.stopPropagation(); setBooked(true); toast('Rescheduled to Wed 16 Dec, 15:00. Reminders by WhatsApp 24 h and 1 h before.', () => setBooked(false)) }}>{booked ? 'Rescheduled ✓' : 'Reschedule'}</button>
                            <button className="btn btn-sm btn-soft" onClick={e => { e.stopPropagation(); nav('/app/candidate/copilot') }}>Practise now</button>
                          </div>
                        </Callout>
                      )}
                      {a.status === 'Closed' && (
                        <>
                          <Callout tone="info"><b>Reason:</b> {a.closedReason}. Your profile stays in their talent pool, with your consent.</Callout>
                          <button className="btn btn-sm" onClick={e => { e.stopPropagation(); setExplain(true) }}>Request an explanation and human review</button>
                        </>
                      )}
                      {(a.status === 'Applied' || a.status === 'Viewed') && (
                        <Callout tone="info" icon={<Timer />}>If {c.name} doesn't update by day 14, this application closes automatically with a reason, and their Responsiveness Score drops.</Callout>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </Card>

      <Modal open={explain} onClose={() => setExplain(false)} title="Request a human review" subtitle="No one is rejected by AI alone (BR-11)."
        footer={<><button className="btn" onClick={() => setExplain(false)}>Cancel</button><button className="btn btn-primary" onClick={() => { setExplain(false); toast('Request sent. A person at the employer will reply within 7 days.') }}>Send request</button></>}>
        <p className="muted small">We'll ask the employer to explain the decision in plain words, and a person (not an algorithm) will review it.</p>
        <label className="label mt-16">Anything you want them to know? (optional)</label>
        <textarea className="textarea" placeholder="For example: I have since verified my Selenium skill." />
      </Modal>
    </>
  )
}
