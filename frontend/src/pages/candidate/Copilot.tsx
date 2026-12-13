import { useEffect, useState } from 'react'
import { BookOpen, Bot, CircleCheck, Clock, GraduationCap, Mic, Play, Route, Sparkles, Square, TrendingUp, Video } from 'lucide-react'
import { AIExplain, Badge, Card, PageHeader, Progress, ReleaseTag, Tabs } from '../../components/ui'
import { useStore } from '../../store'

const QS = [
  'Walk me through how you would manage refund status that can change while the user is on the page.',
  'A payment succeeds on the server but the client times out. What should the UI show, and why?',
  'How did you cut the checkout bundle by 18% during your internship?',
]

const FEEDBACK = [
  { k: 'Technical depth', v: 82, note: 'Good use of optimistic updates; mention idempotency keys earlier.' },
  { k: 'Structure', v: 74, note: 'Use a situation, action, result order for the internship story.' },
  { k: 'Clarity', v: 88, note: 'Clear and paced well; fewer filler words than last time.' },
  { k: 'Edge cases', v: 61, note: 'Missed the double-refund race condition. Practise this one.' },
]

export default function Copilot() {
  const { toast } = useStore()
  const [tab, setTab] = useState<'mock' | 'path' | 'sim'>('mock')
  const [state, setState] = useState<'idle' | 'live' | 'scoring' | 'done'>('idle')
  const [q, setQ] = useState(0)
  const [secs, setSecs] = useState(0)
  const [enrolled, setEnrolled] = useState<string[]>([])

  useEffect(() => {
    if (state !== 'live') return
    const t = setInterval(() => setSecs(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [state])

  const next = () => {
    if (q < QS.length - 1) setQ(q + 1)
    else { setState('scoring'); setTimeout(() => setState('done'), 2200) }
  }

  return (
    <>
      <PageHeader eyebrow={<span className="row gap-8">Career Copilot <ReleaseTag r="R2" /></span>} title="Practise, close gaps, plan your path"
        subtitle="AI mock interviews with feedback in under 60 seconds, a gap-closing path to verified courses, and career-path simulation." />
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'mock', label: 'Mock interview', icon: <Video width={15} /> },
        { value: 'path', label: 'Gap-closing path', icon: <Route width={15} /> },
        { value: 'sim', label: 'Career simulation', icon: <TrendingUp width={15} /> },
      ]} />

      {tab === 'mock' && (
        <div className="cd-mock">
          <Card>
            <div className="row between mb-12">
              <div><div className="strong">Orbitly Fintech · Payments UI · technical round</div><div className="xs muted">Tailored from the job description and your Passport</div></div>
              <Badge tone="brand" icon={<Clock />}>{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, '0')}</Badge>
            </div>
            <div className="cd-cam">
              {state === 'live' && <div className="rec"><i />Recording · consented</div>}
              {state === 'idle' && <div className="col" style={{ alignItems: 'center', gap: 8 }}><Video width={32} /><span className="small">Camera preview</span></div>}
              {state === 'live' && <div className="cd-wave">{Array.from({ length: 18 }).map((_, i) => <i key={i} style={{ animationDelay: `${i * 0.06}s` }} />)}</div>}
              {state === 'scoring' && <div className="col" style={{ alignItems: 'center', gap: 8 }}><Sparkles width={28} className="pulse" color="#a5b4fc" /><span className="small">Scoring your answers…</span></div>}
              {state === 'done' && <div className="col" style={{ alignItems: 'center', gap: 8, color: '#e0e7ff' }}><CircleCheck width={32} color="#86efac" /><span className="small">Feedback ready in 41 seconds</span></div>}
            </div>
            {(state === 'live' || state === 'idle') && (
              <div className="card mt-12" style={{ padding: 14, background: 'var(--surface-2)' }}>
                <div className="xs muted strong">QUESTION {q + 1} OF {QS.length}</div>
                <div className="strong mt-4">{QS[q]}</div>
              </div>
            )}
            <div className="row gap-8 mt-12">
              {state === 'idle' && <button className="btn btn-primary" onClick={() => { setState('live'); setSecs(0) }}><Play />Start mock interview</button>}
              {state === 'live' && <><button className="btn btn-primary" onClick={next}><Mic />{q < QS.length - 1 ? 'Next question' : 'Finish'}</button><button className="btn" onClick={() => { setState('scoring'); setTimeout(() => setState('done'), 2200) }}><Square />End early</button></>}
              {state === 'done' && <button className="btn" onClick={() => { setState('idle'); setQ(0); setSecs(0) }}>Practise again</button>}
            </div>
          </Card>

          <Card title="Feedback" actions={state === 'done' ? <Badge tone="ok">Overall 76 · up 9 from last week</Badge> : undefined}>
            {state !== 'done' ? (
              <div className="empty"><div className="ico"><Bot /></div><h4>Feedback appears here</h4><p className="small">Within 60 seconds of finishing. Recordings are deleted after 30 days.</p></div>
            ) : (
              <div className="col gap-12 rise">
                {FEEDBACK.map(f => (
                  <div key={f.k}>
                    <div className="row between small"><span className="strong">{f.k}</span><span className="num">{f.v}</span></div>
                    <Progress value={f.v} color={f.v < 70 ? '#b45309' : undefined} />
                    <div className="xs muted mt-4">{f.note}</div>
                  </div>
                ))}
                <AIExplain>Practise race conditions in payment flows: it is the gap most likely to come up in Tuesday's round, based on the job description.</AIExplain>
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'path' && (
        <div className="grid g-main">
          <Card title="Close your top gaps" actions={<Badge tone="brand">From your top 10 matches</Badge>}>
            <div className="cd-path">
              {[
                { gap: 'SQL is self-declared', fix: '15-min SQL assessment', by: 'Talent-IQ Assessments', time: '15 min', gain: '+8 on 4 jobs', free: true },
                { gap: 'TypeScript not verified', fix: 'TypeScript for React developers', by: 'Pune Code Academy (Education partner)', time: '6 h', gain: '+6 on 3 jobs', free: false },
                { gap: 'No testing project', fix: 'Testing React apps with Vitest', by: 'Skillbridge Institute (Partner)', time: '4 h', gain: '+5 on 2 jobs', free: false },
                { gap: 'Docker not on Passport', fix: 'Containers in a weekend', by: 'Sahyadri Institute — elective', time: '8 h', gain: '+7 on Monsoon', free: true },
              ].map(c => (
                <div key={c.fix} className="st">
                  <span className="logo-tile" style={{ width: 40, height: 40, background: 'var(--brand-50)', color: 'var(--brand)' }}>{c.by.includes('Assess') ? <CircleCheck width={18} /> : <BookOpen width={18} />}</span>
                  <div className="grow">
                    <div className="xs" style={{ color: 'var(--warn)' }}>Gap: {c.gap}</div>
                    <div className="strong">{c.fix}</div>
                    <div className="xs muted">{c.by} · {c.time} · {c.free ? 'Free' : 'Paid course'}</div>
                  </div>
                  <Badge tone="ok">{c.gain}</Badge>
                  <button className="btn btn-sm" disabled={enrolled.includes(c.fix)} onClick={() => { setEnrolled(e => [...e, c.fix]); toast(`Enrolled in "${c.fix}". Completion updates your Passport within 24 hours.`, () => setEnrolled(e => e.filter(x => x !== c.fix))) }}>
                    {enrolled.includes(c.fix) ? 'Enrolled' : 'Start'}
                  </button>
                </div>
              ))}
            </div>
          </Card>
          <Card title="Why these">
            <AIExplain>Each course maps to a gap that appears in at least 2 of your top 10 matches. Score gains are estimates from the matching model.</AIExplain>
            <div className="small muted mt-12">Courses come from verified Education and Partner providers. Talent-IQ never ranks you higher for buying anything.</div>
          </Card>
        </div>
      )}

      {tab === 'sim' && (
        <Card title="Where could you be in 5 years?">
          <div className="grid g-3">
            {[
              { p: 'Frontend specialist', steps: ['Associate Frontend Engineer', 'Frontend Engineer II', 'Senior Frontend Engineer'], pay: '₹28–38 LPA', fit: 88 },
              { p: 'Full-stack product engineer', steps: ['Full-Stack Developer', 'Software Engineer II', 'Senior Product Engineer'], pay: '₹30–42 LPA', fit: 76 },
              { p: 'Design systems engineer', steps: ['UI Engineer', 'Design Systems Engineer', 'Staff UI Engineer'], pay: '₹32–45 LPA', fit: 71 },
            ].map(s => (
              <div key={s.p} className="card" style={{ padding: 16 }}>
                <div className="row between"><span className="strong">{s.p}</span><Badge tone="brand">{s.fit}% fit</Badge></div>
                <div className="tl mt-12">
                  {s.steps.map((st, i) => (
                    <div key={st} className={'tl-item ' + (i === 0 ? 'done' : '')}><span className="tl-dot" /><div className="small strong">{st}</div><div className="xs muted">Year {i === 0 ? '0–2' : i === 1 ? '2–4' : '4–5'}</div></div>
                  ))}
                </div>
                <div className="divider" />
                <div className="row between small"><span className="muted">Typical pay at year 5</span><span className="strong">{s.pay}</span></div>
              </div>
            ))}
          </div>
          <div className="mt-16"><AIExplain>Paths come from anonymised career moves of people with similar verified skills. Pay is shown only where at least 30 data points exist.</AIExplain></div>
          <div className="row gap-8 mt-12"><GraduationCap width={16} color="var(--muted)" /><span className="small muted">Want a human view? Your placement officer can see this simulation if you share it.</span></div>
        </Card>
      )}
    </>
  )
}
