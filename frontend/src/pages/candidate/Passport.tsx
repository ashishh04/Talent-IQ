import { useState } from 'react'
import {
  BadgeCheck, Building2, CircleCheck, Clock, Download, Eye, EyeOff, Fingerprint, GraduationCap, Link2, LoaderCircle, Plus, QrCode, ShieldCheck, UserRound,
} from 'lucide-react'
import { AIExplain, Badge, Card, Modal, PageHeader, Progress, ReleaseTag, Tabs, Toggle, VERIFY_META, VerifyBadge } from '../../components/ui'
import { PRIYA, PRIYA_CREDENTIALS, PRIYA_SKILLS, PRIYA_WORK } from '../../data/persona'
import type { Skill, VerifyLevel } from '../../data/types'
import { useStore } from '../../store'

const QUESTIONS = [
  { q: 'Which query returns each department\'s highest salary?', opts: ['SELECT dept, MAX(salary) FROM emp GROUP BY dept', 'SELECT dept, salary FROM emp ORDER BY salary DESC LIMIT 1', 'SELECT MAX(dept), salary FROM emp', 'SELECT dept FROM emp HAVING MAX(salary)'], a: 0 },
  { q: 'A LEFT JOIN from orders to customers returns…', opts: ['Only orders with a matching customer', 'All orders, with customer columns NULL where no match', 'All customers, even without orders', 'The Cartesian product'], a: 1 },
  { q: 'Which index best speeds up WHERE city = ? AND created_at > ?', opts: ['Index on created_at only', 'Composite index (city, created_at)', 'Composite index (created_at, city)', 'No index; use a full scan'], a: 1 },
]

export default function Passport() {
  const { toast } = useStore()
  const [skills, setSkills] = useState<Skill[]>(PRIYA_SKILLS)
  const [tab, setTab] = useState<'skills' | 'creds' | 'work'>('skills')
  const [assess, setAssess] = useState<string | null>(null)
  const [qi, setQi] = useState(0)
  const [phase, setPhase] = useState<'intro' | 'q' | 'grading' | 'done'>('intro')
  const [digi, setDigi] = useState<'idle' | 'loading' | 'done'>('idle')
  const [share, setShare] = useState(false)

  const verified = skills.filter(s => s.level !== 'self').length
  const counts = (['self', 'assessed', 'institution', 'employer'] as VerifyLevel[]).map(l => ({ l, n: skills.filter(s => s.level === l).length + (l === 'institution' ? 2 : l === 'employer' ? 1 : 0) }))

  const startAssess = (name: string) => { setAssess(name); setQi(0); setPhase('intro') }
  const answer = () => {
    if (qi < QUESTIONS.length - 1) setQi(qi + 1)
    else { setPhase('grading'); setTimeout(() => setPhase('done'), 1500) }
  }
  const finish = () => {
    setSkills(s => s.map(x => x.name === assess ? { ...x, level: 'assessed', source: 'Talent-IQ adaptive test · scored 81', proficiency: 'Advanced', expires: 'Dec 2028' } : x))
    toast(<><b>{assess}</b> is now Assessed. 4 match scores went up.</>)
    setAssess(null)
  }

  return (
    <>
      <PageHeader title="Talent Passport" subtitle="Your portable, verified profile. Every item shows who verified it. You own it and choose what each employer sees."
        actions={<><button className="btn" onClick={() => setShare(true)}><Link2 />Share link</button><button className="btn"><Download />Download</button></>} />

      <div className="grid g-main">
        <div style={{ minWidth: 0 }}>
          <div className="cd-pass-card mb-16">
            <div className="row between wrap gap-16">
              <div className="row gap-16">
                <span className="avatar" style={{ width: 64, height: 64, fontSize: 22, background: '#4f46e5', border: '3px solid rgba(255,255,255,.25)' }}>PS</span>
                <div>
                  <div className="xs" style={{ letterSpacing: '.12em', color: '#a5b4fc', fontWeight: 700 }}>TALENT PASSPORT</div>
                  <div style={{ color: '#fff', fontSize: 22, fontWeight: 800 }}>{PRIYA.name}</div>
                  <div className="small">{PRIYA.headline}</div>
                </div>
              </div>
              <div className="col" style={{ alignItems: 'flex-end', gap: 6 }}>
                <span className="badge" style={{ background: 'rgba(255,255,255,.12)', color: '#fff' }}><ShieldCheck />Phone verified</span>
                <span className="badge" style={{ background: 'rgba(255,255,255,.12)', color: '#c7d2fe' }}><Fingerprint />ID via DigiLocker <ReleaseTag r="R2" /></span>
              </div>
            </div>
            <div className="row gap-24 wrap mt-16 small">
              <span>{PRIYA.college}</span><span>CGPA {PRIYA.cgpa}</span><span>{PRIYA.languages.join(' · ')}</span>
            </div>
          </div>

          <div className="cd-levels mb-16">
            {counts.map(({ l, n }) => (
              <div key={l} className="cd-level">
                <VerifyBadge level={l} />
                <div className="n mt-8">{n}</div>
                <div className="xs muted">{l === 'self' ? 'Add proof to rank higher' : l === 'assessed' ? 'Expire after 24 months' : 'Never expire; can be revoked'}</div>
              </div>
            ))}
          </div>

          <Tabs value={tab} onChange={setTab} tabs={[
            { value: 'skills', label: 'Skills', count: skills.length },
            { value: 'creds', label: 'Credentials', count: PRIYA_CREDENTIALS.length + (digi === 'done' ? 2 : 0) },
            { value: 'work', label: 'Work & projects', count: PRIYA_WORK.length },
          ]} />

          {tab === 'skills' && (
            <Card pad={false}>
              {skills.map(s => (
                <div key={s.name} className="cd-skill">
                  <div><div className="strong">{s.name}</div><div className="xs muted">{s.proficiency}</div></div>
                  <div><VerifyBadge level={s.level} /></div>
                  <div className="xs muted">{s.source}{s.expires && <><br />Valid until {s.expires}</>}</div>
                  <div>
                    {s.level === 'self' ? (
                      <button className="btn btn-sm btn-soft" onClick={() => startAssess(s.name)}><BadgeCheck />Verify</button>
                    ) : <span className="xs row gap-4" style={{ color: VERIFY_META[s.level].color }}><CircleCheck width={14} />Verified</span>}
                  </div>
                  <div className="row gap-4" title={s.visible ? 'Visible to employers' : 'Hidden from employers'}>
                    <Toggle on={s.visible} onChange={v => setSkills(x => x.map(y => y.name === s.name ? { ...y, visible: v } : y))} label={`Show ${s.name} to employers`} />
                    {s.visible ? <Eye width={14} color="#94a3b8" /> : <EyeOff width={14} color="#94a3b8" />}
                  </div>
                </div>
              ))}
              <div className="card-foot row between">
                <span className="xs muted">Visibility is set per item. Hidden items still count toward your matches.</span>
                <button className="btn btn-sm"><Plus />Add skill</button>
              </div>
            </Card>
          )}

          {tab === 'creds' && (
            <div className="col gap-12">
              <Card>
                <div className="row gap-12">
                  <span className="logo-tile" style={{ width: 44, height: 44, background: '#1e3a8a' }}>DL</span>
                  <div className="grow">
                    <div className="strong">DigiLocker and APAAR</div>
                    <div className="small muted">Import marksheets, degrees and your APAAR ID. Issued documents arrive Institution-verified.</div>
                  </div>
                  {digi === 'done' ? <Badge tone="ok" icon={<CircleCheck />}>Synced just now</Badge> : (
                    <button className="btn btn-primary" disabled={digi === 'loading'} onClick={() => { setDigi('loading'); setTimeout(() => { setDigi('done'); toast('2 new documents imported from DigiLocker.') }, 1600) }}>
                      {digi === 'loading' ? <><LoaderCircle className="spin" />Connecting…</> : 'Sync now'}
                    </button>
                  )}
                </div>
              </Card>
              <Card pad={false}>
                {[...(digi === 'done' ? [
                  { title: 'Semester 6 marksheet', issuer: 'Sahyadri Institute of Technology', level: 'institution' as const, via: 'DigiLocker', date: 'Jun 2026' },
                  { title: 'APAAR ID linked', issuer: 'Academic Bank of Credits', level: 'institution' as const, via: 'APAAR', date: 'Just now' },
                ] : []), ...PRIYA_CREDENTIALS].map(c => (
                  <div key={c.title} className="list-item" style={{ padding: '14px 20px' }}>
                    <span className="logo-tile" style={{ width: 40, height: 40, background: VERIFY_META[c.level].bg, color: VERIFY_META[c.level].color }}>
                      {c.level === 'institution' ? <GraduationCap width={18} /> : c.level === 'employer' ? <Building2 width={18} /> : <BadgeCheck width={18} />}
                    </span>
                    <div className="grow"><div className="strong">{c.title}</div><div className="xs muted">{c.issuer} · {c.via} · {c.date}</div></div>
                    <VerifyBadge level={c.level} />
                    <span className="xs muted" title="W3C Verifiable Credential">VC</span>
                  </div>
                ))}
              </Card>
            </div>
          )}

          {tab === 'work' && (
            <div className="col gap-12">
              {PRIYA_WORK.map(w => (
                <Card key={w.role}>
                  <div className="row between">
                    <div><div className="strong">{w.role}</div><div className="small muted">{w.org} · {w.period}</div></div>
                    <VerifyBadge level={w.level} />
                  </div>
                  <ul className="small mt-8" style={{ paddingLeft: 18, margin: '8px 0 0' }}>{w.points.map(p => <li key={p}>{p}</li>)}</ul>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="col gap-16">
          <Card title="Verification strength">
            <div className="row between small mb-8"><span className="muted">{verified} of {skills.length} skills verified</span><span className="strong">{Math.round(verified / skills.length * 100)}%</span></div>
            <Progress value={verified / skills.length * 100} />
            <div className="mt-12"><AIExplain>SQL is the best next step: it appears in 4 of your top 10 matches and takes about 15 minutes to verify.</AIExplain></div>
            <button className="btn btn-primary btn-block mt-12" onClick={() => startAssess('SQL')}><BadgeCheck />Verify SQL now</button>
          </Card>
          <Card title="Levels explained">
            <div className="col small" style={{ gap: 10 }}>
              <div className="row-top gap-8"><UserRound width={16} color="#64748b" /><span><b>Self-declared</b> — you said so. Still counts, ranks lowest.</span></div>
              <div className="row-top gap-8"><BadgeCheck width={16} color="#4338ca" /><span><b>Assessed</b> — passed a proctored test. Refresh every 24 months.</span></div>
              <div className="row-top gap-8"><GraduationCap width={16} color="#15803d" /><span><b>Institution-verified</b> — issued by your college or DigiLocker.</span></div>
              <div className="row-top gap-8"><Building2 width={16} color="#0e7490" /><span><b>Employer-verified</b> — attested by a past manager.</span></div>
            </div>
          </Card>
          <Card title="Who viewed your Passport">
            <div className="col small" style={{ gap: 8 }}>
              <div className="row between"><span>Orbitly Fintech</span><span className="muted xs">2 days ago</span></div>
              <div className="row between"><span>Quanta Analytics</span><span className="muted xs">4 days ago</span></div>
              <div className="row between"><span>Kestrel Software</span><span className="muted xs">Today</span></div>
            </div>
          </Card>
        </div>
      </div>

      <Modal open={!!assess} onClose={() => setAssess(null)} title={`Verify ${assess}`} subtitle="Adaptive test · about 15 minutes · proctored by webcam"
        footer={phase === 'intro' ? <><button className="btn" onClick={() => setAssess(null)}>Later</button><button className="btn btn-primary" onClick={() => setPhase('q')}>Start test</button></>
          : phase === 'q' ? <button className="btn btn-primary" onClick={answer}>{qi < QUESTIONS.length - 1 ? 'Next question' : 'Submit'}</button>
          : phase === 'done' ? <button className="btn btn-primary" onClick={finish}><BadgeCheck />Add badge to Passport</button> : null}>
        {phase === 'intro' && (
          <div className="col gap-12">
            <div className="grid g-3" style={{ gap: 10 }}>
              <div className="card" style={{ padding: 12 }}><Clock width={16} /><div className="strong mt-4">≤ 20 min</div><div className="xs muted">Adapts to your answers</div></div>
              <div className="card" style={{ padding: 12 }}><BadgeCheck width={16} /><div className="strong mt-4">Badge in 5 min</div><div className="xs muted">After you pass</div></div>
              <div className="card" style={{ padding: 12 }}><QrCode width={16} /><div className="strong mt-4">Retake in 30 days</div><div className="xs muted">If you want a higher level</div></div>
            </div>
            <p className="small muted">This demo shows 3 sample questions. The full test adjusts difficulty to place you at Beginner, Intermediate, Advanced or Expert.</p>
          </div>
        )}
        {phase === 'q' && (
          <div>
            <div className="row between mb-8"><span className="xs muted strong">QUESTION {qi + 1} OF {QUESTIONS.length}</span><Progress value={(qi + 1) / QUESTIONS.length * 100} thin /></div>
            <div className="strong" style={{ fontSize: 15 }}>{QUESTIONS[qi].q}</div>
            <div className="col mt-12" style={{ gap: 8 }}>
              {QUESTIONS[qi].opts.map((o, i) => (
                <label key={o} className="card check" style={{ padding: '10px 12px', fontFamily: 'ui-monospace, Consolas, monospace', fontSize: 12.5 }}>
                  <input type="radio" name={'q' + qi} defaultChecked={i === QUESTIONS[qi].a} />{o}
                </label>
              ))}
            </div>
          </div>
        )}
        {phase === 'grading' && <div className="empty"><LoaderCircle className="spin" width={32} color="#4f46e5" style={{ margin: '0 auto' }} /><h4 className="mt-12">Scoring and checking proctoring signals…</h4></div>}
        {phase === 'done' && (
          <div className="center col" style={{ alignItems: 'center', gap: 8, padding: '12px 0' }}>
            <span className="logo-tile" style={{ width: 64, height: 64, background: '#eef2ff', color: '#4338ca', borderRadius: 18 }}><BadgeCheck width={30} /></span>
            <h3>{assess}: Advanced</h3>
            <p className="muted small">Score 81 · top 18% of candidates this month · valid until Dec 2028</p>
            <div className="ai-line mt-8" style={{ textAlign: 'left' }}><BadgeCheck />Proctoring found no issues. Any flag would go to a human reviewer, never an automatic fail.</div>
          </div>
        )}
      </Modal>

      <Modal open={share} onClose={() => setShare(false)} title="Share your Passport" subtitle="Anyone with the link sees only items you've made visible. Every view is logged."
        footer={<button className="btn btn-primary" onClick={() => { setShare(false); toast('Link copied. It expires in 30 days.') }}>Copy link</button>}>
        <div className="input row" style={{ height: 'auto', padding: '10px 12px', fontFamily: 'ui-monospace, Consolas, monospace', fontSize: 12.5 }}>talent-iq.in/p/priya-s-7Kd2x</div>
        <div className="col mt-16" style={{ gap: 10 }}>
          <label className="check"><input type="checkbox" defaultChecked />Include verification sources</label>
          <label className="check"><input type="checkbox" />Include phone and email</label>
          <label className="check"><input type="checkbox" defaultChecked />Expire after 30 days</label>
        </div>
      </Modal>
    </>
  )
}
