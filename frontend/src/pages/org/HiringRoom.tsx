import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AtSign, Bell, CalendarClock, CalendarPlus, Check, ClipboardCheck, Send, Users, Video } from 'lucide-react'
import { AIExplain, Avatar, Badge, Card, MatchRing, Modal, PageHeader, Segmented, Tabs } from '../../components/ui'
import { CANDIDATES } from '../../data/candidates'
import { useStore } from '../../store'
import { COMPETENCIES, DECISIONS, member, ROOM, ROOM_COMMENTS, Scorecard, TEAM } from './data'
import { Dots, SourceBadge, Steps, WithMentions } from './shared'

const REC_TONE: Record<string, 'ok' | 'brand' | 'warn' | 'bad'> = { 'Strong yes': 'ok', Yes: 'brand', No: 'warn', 'Strong no': 'bad' }
const PLAN = ['Recruiter screen', 'Coding', 'System design', 'Hiring manager', 'Offer']
const DAYS = ['Mon 14', 'Tue 15', 'Wed 16', 'Thu 17', 'Fri 18']
const TIMES = ['10:00', '11:30', '14:00', '15:30', '17:00']
/** Slots where at least one panelist is busy (hatched). */
const BUSY = new Set(['Mon 14 10:00', 'Mon 14 14:00', 'Tue 15 11:30', 'Tue 15 15:30', 'Wed 16 10:00', 'Wed 16 17:00', 'Thu 17 14:00', 'Fri 18 11:30', 'Fri 18 15:30', 'Fri 18 17:00', 'Mon 14 17:00', 'Thu 17 10:00'])
const NAMES = TEAM.map(t => t.name)

export default function HiringRoom() {
  const [params, setParams] = useSearchParams()
  const { toast } = useStore()
  const cid = params.get('c') && ROOM[params.get('c')!] ? params.get('c')! : 'c1'
  const cand = CANDIDATES.find(c => c.id === cid)!
  const [cards, setCards] = useState<Record<string, Scorecard[]>>(() => Object.fromEntries(Object.entries(ROOM).map(([k, v]) => [k, v.scorecards])))
  const [comments, setComments] = useState(ROOM_COMMENTS)
  const [log, setLog] = useState(DECISIONS)
  const [draft, setDraft] = useState('')
  const [sched, setSched] = useState(false)
  const [formFor, setFormFor] = useState<Scorecard | null>(null)
  const room = ROOM[cid]
  const sc = cards[cid]
  const submitted = sc.filter(s => s.status === 'submitted')
  const stageIdx = PLAN.findIndex(p => room.stage.toLowerCase().startsWith(p.toLowerCase().split(' ')[0]))

  const mentionQuery = useMemo(() => {
    const m = draft.match(/@([A-Za-z]*)$/)
    return m ? m[1].toLowerCase() : null
  }, [draft])
  const suggestions = mentionQuery !== null ? NAMES.filter(n => n.toLowerCase().startsWith(mentionQuery) || n.split(' ')[1]?.toLowerCase().startsWith(mentionQuery)).slice(0, 4) : []

  const post = () => {
    if (!draft.trim()) return
    setComments(c => [...c, { who: 'Anita Desai', when: 'Just now', text: draft.trim() }])
    const mentioned = NAMES.filter(n => draft.includes('@' + n))
    setDraft('')
    toast(mentioned.length ? `Comment posted · ${mentioned.map(n => n.split(' ')[0]).join(', ')} notified` : 'Comment posted')
  }

  const nudge = (s: Scorecard) => toast(`Reminder sent to ${s.interviewer} on WhatsApp and email`)

  return (
    <>
      <PageHeader eyebrow="Hiring Room · ORG-10" title="Backend Engineer II"
        subtitle="One workspace for the recruiter, hiring manager, interviewers and partner. Structured scorecards, AI-summarized feedback, and a full decision log."
        actions={<>
          <div className="row" style={{ gap: 0 }}>
            {TEAM.slice(0, 5).map((t, i) => <span key={t.name} style={{ marginLeft: i ? -8 : 0, border: '2px solid var(--bg)', borderRadius: '50%' }} title={`${t.name} · ${t.sub}`}><Avatar name={t.name} color={t.color} size={30} /></span>)}
          </div>
          <button className="btn btn-primary" onClick={() => setSched(true)}><CalendarPlus />Schedule panel</button>
        </>} />

      <Tabs value={cid} onChange={v => setParams({ c: v })} tabs={Object.keys(ROOM).map(k => {
        const c = CANDIDATES.find(x => x.id === k)!
        return { value: k, label: c.name, count: cards[k].filter(s => s.status === 'submitted').length }
      })} />

      <div className="grid g-main" style={{ gridTemplateColumns: 'minmax(0, 1fr) 360px' }}>
        <div className="col gap-16">
          <div className="card card-pad">
            <div className="row gap-16 wrap">
              <Avatar name={cand.name} color={cand.color} size={48} />
              <div className="grow">
                <div className="row gap-8"><span className="bold" style={{ fontSize: 17 }}>{cand.name}</span><SourceBadge c={cand} /></div>
                <div className="small muted">{cand.headline} · {cand.city} · notice {cand.notice} · expects ₹{cand.expectedLpa} LPA</div>
              </div>
              <MatchRing score={cand.match} size={52} />
            </div>
            <div className="mt-16" style={{ overflowX: 'auto' }}><Steps steps={PLAN} at={stageIdx < 0 ? 1 : stageIdx} /></div>
          </div>

          <Card title={<span className="row gap-4">AI feedback summary</span>} actions={<span className="xs muted">{submitted.length} of {sc.length} scorecards</span>}>
            <AIExplain>Summarized only from submitted scorecards; it quotes interviewers and adds no new judgement. {room.summary.rec}</AIExplain>
            <div className="grid g-2 mt-16">
              <div>
                <div className="xs muted strong mb-8">STRENGTHS</div>
                <ul className="small" style={{ margin: 0, paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>{room.summary.strengths.map(s => <li key={s}>{s}</li>)}</ul>
              </div>
              <div>
                <div className="xs muted strong mb-8">CONCERNS</div>
                <ul className="small" style={{ margin: 0, paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 4 }}>{room.summary.concerns.map(s => <li key={s}>{s}</li>)}</ul>
              </div>
            </div>
          </Card>

          <div className="grid g-2">
            {sc.map(s => {
              const m = member(s.interviewer)
              return (
                <div key={s.interviewer + s.round} className="card card-pad" style={s.status === 'pending' ? { borderStyle: 'dashed' } : undefined}>
                  <div className="row gap-12">
                    <Avatar name={s.interviewer} color={m.color} size={34} />
                    <div className="grow">
                      <div className="small strong">{s.interviewer}</div>
                      <div className="xs muted">{s.round} · {s.when}</div>
                    </div>
                    {s.rec ? <Badge tone={REC_TONE[s.rec]}>{s.rec}</Badge> : <Badge tone="warn">Pending</Badge>}
                  </div>
                  {s.status === 'submitted' && s.ratings ? (
                    <>
                      <div className="col mt-12" style={{ gap: 6 }}>
                        {COMPETENCIES.map((c, i) => s.ratings![i] > 0 && (
                          <div key={c} className="row between small"><span className="muted">{c}</span><span className="row gap-8"><Dots n={s.ratings![i]} /><span className="num strong" style={{ width: 22, textAlign: 'right' }}>{s.ratings![i]}/5</span></span></div>
                        ))}
                      </div>
                      <p className="small mt-12" style={{ borderLeft: '3px solid var(--line)', paddingLeft: 10 }}>{s.notes}</p>
                    </>
                  ) : (
                    <div className="mt-12">
                      <p className="small muted">Interview held. A reminder went out 2 h after the interview; the next goes at 24 h (ORG-10).</p>
                      <div className="row mt-12">
                        <button className="btn btn-sm" onClick={() => nudge(s)}><Bell />Nudge now</button>
                        <button className="btn btn-sm btn-ghost" onClick={() => setFormFor(s)}><ClipboardCheck />Open form</button>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="col gap-16">
          <Card title="Discussion">
            <div className="org-thread">
              {comments.map((c, i) => (
                <div key={i} className="msg">
                  <Avatar name={c.who} color={member(c.who).color} size={28} />
                  <div className="grow">
                    <div className="row between"><span className="small strong">{c.who}</span><span className="xs faint">{c.when}</span></div>
                    <div className="small mt-4"><WithMentions text={c.text} names={NAMES} /></div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ position: 'relative' }} className="mt-12">
              {suggestions.length > 0 && (
                <div className="lang-menu" style={{ top: 'auto', bottom: 44, left: 0, right: 'auto', width: 240 }}>
                  {suggestions.map(n => (
                    <button key={n} onClick={() => setDraft(d => d.replace(/@[A-Za-z]*$/, '@' + n + ' '))}>
                      <span className="row gap-8"><Avatar name={n} color={member(n).color} size={22} />{n}</span>
                      <span className="xs muted">{member(n).sub}</span>
                    </button>
                  ))}
                </div>
              )}
              <form className="row" onSubmit={e => { e.preventDefault(); post() }}>
                <div className="input-wrap grow">
                  <AtSign />
                  <input className="input" placeholder="Comment, use @ to mention" value={draft} onChange={e => setDraft(e.target.value)} aria-label="Comment" />
                </div>
                <button className="btn btn-primary btn-icon" aria-label="Post comment"><Send /></button>
              </form>
            </div>
          </Card>

          <Card title="Decision log">
            <div className="tl">
              {log.map((d, i) => (
                <div key={i} className={'tl-item' + (i === 0 ? ' now' : ' done')}>
                  <span className="tl-dot" />
                  <div className="small strong">{d.what}</div>
                  <div className="xs muted">{d.when} · {d.by}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <PanelScheduler open={sched} cand={cand.name} onClose={() => setSched(false)} onDone={(slot, tool) => {
        setSched(false)
        setLog(l => [{ when: 'Just now', what: `Panel interview booked: ${slot} on ${tool}`, by: 'Anita Desai' }, ...l])
        toast(`Panel booked for ${slot} · invites sent with ${tool} link`)
      }} />

      <ScorecardForm s={formFor} cand={cand.name} onClose={() => setFormFor(null)} onSubmit={(ratings, rec, notes) => {
        if (!formFor) return
        setCards(all => ({ ...all, [cid]: all[cid].map(x => x === formFor ? { ...x, status: 'submitted', ratings, rec, notes } : x) }))
        setLog(l => [{ when: 'Just now', what: `${formFor.round} scorecard submitted: ${rec}`, by: formFor.interviewer }, ...l])
        setFormFor(null)
        toast('Scorecard submitted · AI summary updated')
      }} />
    </>
  )
}

function PanelScheduler({ open, cand, onClose, onDone }: { open: boolean; cand: string; onClose: () => void; onDone: (slot: string, tool: string) => void }) {
  const suggested = ['Rohit Kapoor', 'Lakshmi Menon', 'Imran Qureshi', 'Kabir Shah']
  const [panel, setPanel] = useState<string[]>([])
  const [slot, setSlot] = useState('')
  const [tool, setTool] = useState('Google Meet')
  const [clicks, setClicks] = useState(0)
  const click = () => setClicks(c => c + 1)
  const reset = () => { setPanel([]); setSlot(''); setClicks(0) }

  return (
    <Modal open={open} onClose={() => { reset(); onClose() }} wide title="Schedule a panel interview"
      subtitle={`${cand} · 60 minutes · ORG-11 target: a 4-person panel in 3 clicks or fewer`}
      footer={<>
        <span className="xs muted grow">Clicks so far: <b className="num">{clicks}</b> · calendars synced: Google Workspace (3), Microsoft 365 (1)</span>
        <button className="btn btn-primary" disabled={panel.length === 0 || !slot} onClick={() => { click(); onDone(slot, tool); reset() }}><Check />Send invites</button>
      </>}>
      <div className="col gap-16">
        <div>
          <div className="row between mb-8">
            <span className="section-title row gap-4"><Users width={15} height={15} />1. Panel</span>
            <button className="btn btn-soft btn-sm" onClick={() => { setPanel(suggested); click() }}>Use suggested panel of 4</button>
          </div>
          <div className="grid" style={{ gap: 8, gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))' }}>
            {TEAM.filter(t => t.name !== 'Anita Desai' && t.name !== 'Deepa Rao').map(t => (
              <button key={t.name} className={'org-pick' + (panel.includes(t.name) ? ' on' : '')}
                onClick={() => { setPanel(p => p.includes(t.name) ? p.filter(x => x !== t.name) : [...p, t.name]); click() }}>
                <Avatar name={t.name} color={t.color} size={28} />
                <span style={{ minWidth: 0 }}><span className="small strong truncate" style={{ display: 'block' }}>{t.name}</span><span className="xs muted">{t.sub}</span></span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="section-title row gap-4 mb-8"><CalendarClock width={15} height={15} />2. Common free slots {panel.length > 0 && <span className="xs muted" style={{ fontWeight: 500 }}>· for {panel.length} panelists and the candidate</span>}</div>
          <div className="org-slots" style={{ gridTemplateColumns: 'repeat(5, minmax(0, 1fr))' }}>
            {DAYS.map(d => (
              <div key={d} className="col" style={{ gap: 6 }}>
                <div className="xs strong center muted">{d} Dec</div>
                {TIMES.map(t => {
                  const k = `${d} ${t}`
                  const busy = BUSY.has(k)
                  return (
                    <button key={k} className={'org-slot' + (busy ? ' busy' : slot === k ? ' on' : '')} disabled={busy || panel.length === 0}
                      onClick={() => { setSlot(k); click() }} title={busy ? 'A panelist is busy' : 'Everyone is free'}>
                      {t}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="section-title row gap-4 mb-8"><Video width={15} height={15} />3. Video</div>
          <Segmented value={tool} onChange={setTool} options={['Google Meet', 'Microsoft Teams', 'Zoom', 'Built-in video'].map(v => ({ value: v, label: v }))} />
          <p className="xs muted mt-8">Candidate gets reminders 24 h and 1 h before by WhatsApp, SMS or email, and can reschedule in 3 taps.</p>
        </div>
      </div>
    </Modal>
  )
}

function ScorecardForm({ s, cand, onClose, onSubmit }: {
  s: Scorecard | null; cand: string; onClose: () => void; onSubmit: (r: number[], rec: NonNullable<Scorecard['rec']>, notes: string) => void
}) {
  const [r, setR] = useState<number[]>([4, 0, 4, 4, 4])
  const [rec, setRec] = useState<NonNullable<Scorecard['rec']>>('Yes')
  const [notes, setNotes] = useState('Strong ownership and clear communication. Wants to lead the streaming platform roadmap.')
  if (!s) return null
  return (
    <Modal open={!!s} onClose={onClose} title={`${s.round} scorecard`} subtitle={`${s.interviewer} on ${cand} · structured, so every candidate is judged on the same criteria`}
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={() => onSubmit(r, rec, notes)}>Submit scorecard</button></>}>
      <div className="col gap-12">
        {COMPETENCIES.map((c, i) => (
          <div key={c} className="row between">
            <span className="small strong">{c}</span>
            <div className="seg">
              {[0, 1, 2, 3, 4, 5].map(n => (
                <button key={n} className={r[i] === n ? 'on' : ''} onClick={() => setR(x => x.map((v, j) => j === i ? n : v))} aria-label={`${c} ${n === 0 ? 'not assessed' : n}`}>{n === 0 ? 'N/A' : n}</button>
              ))}
            </div>
          </div>
        ))}
        <div>
          <span className="label">Recommendation</span>
          <Segmented value={rec} onChange={setRec} options={(['Strong no', 'No', 'Yes', 'Strong yes'] as const).map(v => ({ value: v, label: v }))} />
        </div>
        <div>
          <label className="label" htmlFor="notes">Evidence</label>
          <textarea id="notes" className="textarea" value={notes} onChange={e => setNotes(e.target.value)} />
          <div className="field-hint">Write what the candidate said or did. Avoid comments on appearance, age, accent or background.</div>
        </div>
      </div>
    </Modal>
  )
}
