import { useEffect, useMemo, useState } from 'react'
import { Check, CircleAlert, Database, FileSpreadsheet, Link2, Search, Send, ShieldCheck, TriangleAlert, Upload, UserCheck, Users } from 'lucide-react'
import { Avatar, Badge, Callout, Card, Modal, PageHeader, Progress, Segmented, Stat } from '../../components/ui'
import { useStore } from '../../store'
import { PROGRAMS, Student } from './data'
import { useEdu } from './state'

const LINK_LABEL = { linked: 'Linked', pending: 'OTP pending', 'not-invited': 'Not invited' } as const

export default function Students() {
  const { students, setStudents } = useEdu()
  const { toast } = useStore()
  const [q, setQ] = useState('')
  const [program, setProgram] = useState('All')
  const [link, setLink] = useState<'all' | 'linked' | 'pending'>('all')
  const [importing, setImporting] = useState(false)
  const [linkedCount, setLinkedCount] = useState(2612)

  const list = useMemo(() => students
    .filter(s => program === 'All' || s.program === program)
    .filter(s => link === 'all' || (link === 'linked' ? s.link === 'linked' : s.link !== 'linked'))
    .filter(s => !q || (s.name + ' ' + s.program).toLowerCase().includes(q.toLowerCase())), [students, program, link, q])

  const invite = (s: Student) => {
    setStudents(list => list.map(x => (x.id === s.id ? { ...x, link: 'pending' } : x)))
    toast(<>Linking invite sent to {s.name} by WhatsApp and SMS. Linking needs their OTP.</>)
  }
  const simulateLink = (s: Student) => {
    setStudents(list => list.map(x => (x.id === s.id ? { ...x, link: 'linked' } : x)))
    setLinkedCount(c => c + 1)
    toast(<>{s.name} confirmed with OTP and linked their Talent-IQ account</>, () => {
      setStudents(list => list.map(x => (x.id === s.id ? { ...x, link: s.link } : x)))
      setLinkedCount(c => c - 1)
    })
  }
  const guardian = (s: Student) => toast(<>Guardian consent request sent for {s.name}. No data is processed until a guardian verifies.</>)

  return (
    <>
      <PageHeader title="Students and roster" subtitle="Import rosters by CSV or ERP. Students link their own Talent-IQ account with an OTP, so they stay in control of their data."
        actions={<button className="btn btn-primary" onClick={() => setImporting(true)}><Upload />Import roster</button>} />

      <div className="grid g-4 mb-16">
        <Stat icon={<Users />} label="Students on roster" value="3,000" hint="Last import 2 Dec · ERP sync nightly" />
        <Stat icon={<UserCheck />} label="Linked accounts" value={linkedCount.toLocaleString('en-IN')} hint={`${Math.round((linkedCount / 3000) * 100)}% of roster`} />
        <Stat icon={<Link2 />} label="Waiting for student OTP" value={(3000 - linkedCount - 37).toLocaleString('en-IN')} hint="Reminders every 3 days, max 3" />
        <Stat icon={<ShieldCheck />} label="Under 18 · guardian consent" value="188 / 214" hint="26 pending; no processing until verified" />
      </div>

      <div className="row wrap gap-12 mb-16">
        <div className="input-wrap" style={{ width: 280 }}>
          <Search />
          <input className="input" placeholder="Search by name or program" value={q} onChange={e => setQ(e.target.value)} aria-label="Search students" />
        </div>
        <select className="select" style={{ width: 200 }} value={program} onChange={e => setProgram(e.target.value)} aria-label="Program">
          <option>All</option>
          {PROGRAMS.map(p => <option key={p}>{p}</option>)}
          <option>Diploma Computer</option><option>Diploma Mechanical</option>
        </select>
        <Segmented value={link} onChange={setLink} options={[{ value: 'all', label: 'All' }, { value: 'linked', label: 'Linked' }, { value: 'pending', label: 'Not linked' }]} />
      </div>

      <Card pad={false}>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Student</th><th>Program</th><th className="right">CGPA</th><th className="right">Backlogs</th><th style={{ width: 150 }}>Readiness</th><th>Account</th><th>Placement</th><th /></tr></thead>
            <tbody>
              {list.map(s => {
                const minorBlocked = s.age < 18 && s.guardian !== 'granted'
                return (
                  <tr key={s.id}>
                    <td>
                      <div className="row">
                        <Avatar name={s.name} color={s.color} size={30} />
                        <div>
                          <div className="strong small">{s.name}</div>
                          {s.age < 18 && <div className="mt-4"><Badge tone={s.guardian === 'granted' ? 'ok' : 'warn'} icon={<ShieldCheck />}>Under 18 · guardian {s.guardian === 'granted' ? 'consented' : 'pending'}</Badge></div>}
                        </div>
                      </div>
                    </td>
                    <td className="small">{s.program}<div className="xs muted">Batch {s.batch}</div></td>
                    <td className="right num small">{minorBlocked ? '—' : s.cgpa.toFixed(1)}</td>
                    <td className="right num small">{minorBlocked ? '—' : s.backlogs}</td>
                    <td>
                      {minorBlocked ? <span className="xs muted">Not processed</span> : (
                        <div className="row gap-8"><div className="grow"><Progress value={s.readiness} thin color={s.readiness >= 75 ? '#15803d' : s.readiness >= 60 ? '#4f46e5' : '#b45309'} /></div><span className="xs num strong">{s.readiness}</span></div>
                      )}
                    </td>
                    <td><Badge tone={s.link === 'linked' ? 'ok' : s.link === 'pending' ? 'warn' : 'neutral'}>{LINK_LABEL[s.link]}</Badge></td>
                    <td className="small">
                      <Badge tone={s.status === 'Placed' ? 'ok' : s.status === 'Interviewing' ? 'brand' : s.status === 'Higher studies' ? 'info' : 'neutral'}>{s.status}</Badge>
                      {s.offer && <div className="xs muted mt-4">{s.offer}</div>}
                    </td>
                    <td className="right nowrap">
                      {minorBlocked ? <button className="btn btn-sm" onClick={() => guardian(s)}><ShieldCheck />Ask guardian</button>
                        : s.link === 'not-invited' ? <button className="btn btn-sm" onClick={() => invite(s)}><Send />Invite</button>
                          : s.link === 'pending' ? <button className="btn btn-sm btn-ghost" onClick={() => simulateLink(s)} title="Demo: simulate the student entering their OTP">Simulate OTP</button>
                            : null}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="xs muted mt-12">Showing {list.length} of 3,000 students. The institution sees a student's Talent Passport only after they link with their own OTP (EDU-02).</p>

      <div className="mt-16">
        <Callout tone="info" icon={<ShieldCheck />}>Students under 18 (diploma and ITI programs) need verifiable guardian consent before any processing. Minors are never tracked for behaviour or shown targeted advertising (EDU-10, BR-14).</Callout>
      </div>

      <ImportFlow open={importing} onClose={() => setImporting(false)} onDone={() => {}} />
    </>
  )
}

const PREVIEW = [
  { roll: 'SIT27CS041', name: 'Priya Sharma', program: 'B.Tech CSE', email: 'priya.s@sitnashik.edu.in', cgpa: '8.70', issue: '' },
  { roll: 'SIT27CS042', name: 'Aniket Deshmukh', program: 'B.Tech CSE', email: 'aniket.d@sitnashik.edu.in', cgpa: '9.10', issue: '' },
  { roll: 'SIT27IT017', name: 'Sakshi Patil', program: 'B.Tech IT', email: '', cgpa: '8.20', issue: 'warn:Missing email · will invite by mobile only' },
  { roll: 'SIT27ET088', name: 'Rohan Gaikwad', program: 'B.Tech E&TC', email: 'rohan.g@sitnashik.edu.in', cgpa: '7.40', issue: '' },
  { roll: 'SIT27CS042', name: 'Aniket Deshmukh', program: 'B.Tech CSE', email: 'aniket.d@sitnashik.edu.in', cgpa: '9.10', issue: 'err:Duplicate enrollment number · row skipped' },
  { roll: 'SIT29DM003', name: 'Om Gaikwad', program: 'Diploma Mechanical', email: 'guardian on file', cgpa: '7.20', issue: 'warn:Under 18 · guardian consent will be requested' },
]

function ImportFlow({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: (n: number) => void }) {
  const { toast } = useStore()
  const [step, setStep] = useState(0)
  const [source, setSource] = useState<'csv' | 'erp'>('csv')
  const [file, setFile] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => { if (open) { setStep(0); setFile(null); setProgress(0) } }, [open])

  useEffect(() => {
    if (step !== 2) return
    setProgress(0)
    const t = setInterval(() => setProgress(p => { if (p >= 100) { clearInterval(t); return 100 } return p + 4 }), 60)
    return () => clearInterval(t)
  }, [step])

  const steps = ['Source', 'Validate', 'Import', 'Invite to link']
  const footer = (
    <>
      <button className="btn" onClick={onClose}>{step === 3 ? 'Close' : 'Cancel'}</button>
      {step === 0 && <button className="btn btn-primary" disabled={!file} onClick={() => setStep(1)}>Validate</button>}
      {step === 1 && <button className="btn btn-primary" onClick={() => setStep(2)}>Import 3,035 rows</button>}
      {step === 2 && <button className="btn btn-primary" disabled={progress < 100} onClick={() => setStep(3)}>Continue</button>}
      {step === 3 && <button className="btn btn-primary" onClick={() => { onDone(0); onClose(); toast('Linking invites sent to 423 new students by WhatsApp and SMS') }}><Send />Send 423 invites</button>}
    </>
  )

  return (
    <Modal open={open} onClose={onClose} wide title="Import student roster" subtitle="A 5,000-student roster imports in under 10 minutes. Nothing is shared until each student links with their OTP." footer={footer}>
      <div className="edu-stepper">
        {steps.map((s, i) => <div key={s} className={'st' + (i < step ? ' done' : i === step ? ' on' : '')}><i />{i + 1}. {s}</div>)}
      </div>

      {step === 0 && (
        <div className="col gap-16">
          <Segmented value={source} onChange={v => { setSource(v); setFile(null) }} options={[{ value: 'csv', label: <><FileSpreadsheet />CSV file</> }, { value: 'erp', label: <><Database />College ERP</> }]} />
          {source === 'csv' ? (
            <button className={'edu-drop' + (file ? ' over' : '')} onClick={() => setFile('sit_roster_2026-27.csv')}>
              <Upload width={28} height={28} color="#15803d" style={{ margin: '0 auto 8px' }} />
              {file ? <><div className="strong">{file}</div><div className="xs muted">3,042 rows · 412 KB · click to replace</div></>
                : <><div className="strong">Drop a CSV here or click to choose</div><div className="xs muted">Columns: enrollment no., name, program, batch, CGPA, backlogs, mobile, email, date of birth</div></>}
            </button>
          ) : (
            <div className="col gap-12">
              <div className="card card-pad row between">
                <div className="row gap-12"><Database width={20} color="#15803d" /><div><div className="strong small">Campus ERP · SFTP export</div><div className="xs muted">Nightly at 02:00 · last success 13 Dec, 02:04</div></div></div>
                <Badge tone="ok">Connected</Badge>
              </div>
              <button className="btn" onClick={() => setFile('ERP snapshot 13 Dec 2026')}>{file ? <><Check />Snapshot selected</> : 'Use latest ERP snapshot'}</button>
            </div>
          )}
        </div>
      )}

      {step === 1 && (
        <div className="col gap-16">
          <div className="grid g-4" style={{ gap: 10 }}>
            <div className="card stat"><div className="k">Rows read</div><div className="v">3,042</div></div>
            <div className="card stat"><div className="k">Ready</div><div className="v" style={{ color: 'var(--ok)' }}>3,018</div></div>
            <div className="card stat"><div className="k">Warnings</div><div className="v" style={{ color: 'var(--warn)' }}>17</div></div>
            <div className="card stat"><div className="k">Errors (skipped)</div><div className="v" style={{ color: 'var(--bad)' }}>7</div></div>
          </div>
          <div className="table-wrap card">
            <table className="table">
              <thead><tr><th>Enrollment</th><th>Name</th><th>Program</th><th>Email</th><th className="right">CGPA</th><th>Check</th></tr></thead>
              <tbody>
                {PREVIEW.map((r, i) => {
                  const [kind, msg] = r.issue ? r.issue.split(':') : ['', '']
                  return (
                    <tr key={i}>
                      <td className="edu-mono">{r.roll}</td><td className="small">{r.name}</td><td className="small">{r.program}</td>
                      <td className="small muted">{r.email || '—'}</td><td className="right num small">{r.cgpa}</td>
                      <td>{!kind ? <Badge tone="ok" icon={<Check />}>OK</Badge> : kind === 'warn' ? <span className="row gap-4 xs" style={{ color: 'var(--warn)' }}><TriangleAlert width={13} />{msg}</span> : <span className="row gap-4 xs" style={{ color: 'var(--bad)' }}><CircleAlert width={13} />{msg}</span>}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="xs muted">Rows with errors are skipped and listed in a downloadable fix-up file. 2,612 students already linked are matched, not duplicated.</p>
        </div>
      )}

      {step === 2 && (
        <div className="col gap-12" aria-live="polite">
          <div className="row between small"><span className="strong">{progress < 100 ? 'Importing and matching existing accounts…' : 'Import complete'}</span><span className="num">{Math.min(100, progress)}%</span></div>
          <Progress value={progress} />
          <div className="xs muted">{progress < 100 ? `${Math.round(30.35 * Math.min(100, progress)).toLocaleString('en-IN')} of 3,035 rows` : '3,035 rows imported in 2 min 14 s · 2,612 matched to linked accounts · 423 new'}</div>
          {progress >= 100 && <Callout tone="ok">Roster saved. Eligibility rules for drives now use the updated CGPA and backlog data.</Callout>}
        </div>
      )}

      {step === 3 && (
        <div className="col gap-12">
          <Callout tone="info">423 new students receive a link by WhatsApp and SMS. Their account links only after they enter the OTP, and they choose what the placement cell can see.</Callout>
          <div className="card card-pad" style={{ background: 'var(--surface-2)' }}>
            <div className="xs muted strong mb-8">MESSAGE PREVIEW · MARATHI AND ENGLISH</div>
            <p className="small">Sahyadri Institute of Technology invites you to link your Talent-IQ account for campus placements. Tap the link and enter the OTP to confirm. You can unlink at any time.</p>
          </div>
          <p className="xs muted">26 students under 18 get a guardian consent request instead.</p>
        </div>
      )}
    </Modal>
  )
}
