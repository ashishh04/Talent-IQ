import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarDays, Check, Globe, Plus, School, Send, Trash2, Users, Video, X } from 'lucide-react'
import { AIExplain, Badge, Callout, Card, EmptyState, LogoTile, Modal, PageHeader, Progress, Segmented, Tabs, VerifiedEmployer } from '../../components/ui'
import { COMPANIES, companyById } from '../../data/jobs'
import { useStore } from '../../store'
import { Drive, DriveRequest, Program, PROGRAMS, ROSTER } from './data'
import { useEdu } from './state'

type Tab = 'drives' | 'requests'

export default function Drives() {
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'drives'
  const creating = params.get('new') === '1'
  const { drives, requests } = useEdu()
  const [sel, setSel] = useState(drives[0]?.id)
  const drive = drives.find(d => d.id === sel) ?? drives[0]

  const setTab = (t: Tab) => setParams(t === 'drives' ? {} : { tab: t })
  const openCreate = (v: boolean) => {
    const p = new URLSearchParams(params)
    if (v) p.set('new', '1'); else p.delete('new')
    setParams(p)
  }

  return (
    <>
      <PageHeader title="Placement drives" subtitle="Eligibility rules apply automatically, rounds run in booked slots, and students hear each result within 5 minutes."
        actions={<button className="btn btn-primary" onClick={() => openCreate(true)}><Plus />Create drive</button>} />
      <Tabs<Tab> value={tab} onChange={setTab} tabs={[
        { value: 'drives', label: 'Drives', count: drives.length },
        { value: 'requests', label: 'Requests from employers', count: requests.length },
      ]} />

      {tab === 'drives' ? (
        <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 360px) minmax(0, 1fr)' }}>
          <div className="col gap-8">
            {drives.map(d => {
              const c = d.companyId ? companyById(d.companyId) : null
              return (
                <button key={d.id} className={'card card-hover card-pad' + (d.id === drive?.id ? ' card-sel' : '')} style={{ textAlign: 'left', padding: 14 }} onClick={() => setSel(d.id)}>
                  <div className="row gap-12">
                    {c ? <LogoTile name={c.name} color={c.color} size={36} /> : <LogoTile name="Pooled Drive" color="#15803d" size={36} />}
                    <div className="grow" style={{ minWidth: 0 }}>
                      <div className="small strong truncate">{d.title}</div>
                      <div className="xs muted truncate">{d.role}</div>
                    </div>
                  </div>
                  <div className="row between mt-8">
                    <span className="xs muted">{d.dates}</span>
                    <StatusBadge s={d.status} />
                  </div>
                </button>
              )
            })}
          </div>
          {drive ? <DriveDetail key={drive.id} d={drive} /> : <Card><EmptyState icon={<CalendarDays />} title="No drives yet" /></Card>}
        </div>
      ) : <Requests onOpen={id => { setSel(id); setTab('drives') }} />}

      <CreateDrive open={creating} onClose={() => openCreate(false)} onCreated={id => setSel(id)} />
    </>
  )
}

function StatusBadge({ s }: { s: Drive['status'] }) {
  return <Badge tone={s === 'In progress' ? 'role' : s === 'Registration open' ? 'info' : s === 'Completed' ? 'ok' : 'neutral'}>{s}</Badge>
}

function DriveDetail({ d }: { d: Drive }) {
  const { updateDrive } = useEdu()
  const { toast } = useStore()
  const [publish, setPublish] = useState(false)
  const [slots, setSlots] = useState(['10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00'].map((t, i) => ({ t, booked: [5, 5, 5, 4, 5, 5, 3, 2][i], cap: 5 })))
  const c = d.companyId ? companyById(d.companyId) : null
  const now = d.rounds.find(r => r.state === 'now')

  const doPublish = () => {
    const before = d
    updateDrive(d.id, {
      status: 'Completed', offers: 12,
      rounds: d.rounds.map(r => (r.state === 'now' ? { ...r, outCount: 12, state: 'done' } : r)),
    })
    setPublish(false)
    toast(<>Results published. 38 students notified on WhatsApp and in-app within 5 minutes; 12 offers sent.</>, () => updateDrive(d.id, before))
  }

  return (
    <div className="col gap-16">
      <Card>
        <div className="row-top gap-16 wrap">
          {c ? <LogoTile name={c.name} color={c.color} size={48} /> : <LogoTile name="Pooled Drive" color="#15803d" size={48} />}
          <div className="grow" style={{ minWidth: 0 }}>
            <div className="row wrap gap-8"><h2 style={{ fontSize: 18 }}>{d.title}</h2>{c && <VerifiedEmployer small />}<StatusBadge s={d.status} /></div>
            <div className="small muted mt-4">{d.role} · {d.ctc} · {d.seats} seats</div>
            <div className="row wrap small muted mt-8" style={{ gap: 14 }}>
              <span className="row gap-4">{d.mode === 'On-campus' ? <School width={14} /> : d.mode === 'Virtual' ? <Video width={14} /> : <Globe width={14} />}{d.mode}</span>
              <span className="row gap-4"><CalendarDays width={14} />{d.dates}</span>
              <span className="row gap-4"><Users width={14} />{d.registered} registered of {d.eligible} eligible</span>
            </div>
          </div>
        </div>
        <div className="mt-16"><Badge tone="outline">Eligibility: {d.rules}</Badge></div>
        {d.institutions && (
          <div className="mt-16">
            <div className="section-title mb-8">Pooled across {d.institutions.length} institutions</div>
            <div className="row wrap gap-8">{d.institutions.map(i => <span key={i} className="chip">{i}</span>)}</div>
          </div>
        )}
      </Card>

      <Card title="Rounds" actions={d.offers ? <Badge tone="ok">{d.offers} offers</Badge> : undefined}>
        <div className="col gap-8">
          {d.rounds.map((r, i) => (
            <div key={r.name} className={'edu-round' + (r.state === 'done' ? ' done' : '')}>
              <span className="n">{r.state === 'done' ? <Check width={14} /> : i + 1}</span>
              <div className="grow">
                <div className="small strong">{r.name}</div>
                <div className="xs muted">{r.when}</div>
              </div>
              {r.inCount > 0 && (
                <div style={{ width: 180 }}>
                  <div className="row between xs muted mb-8" style={{ marginBottom: 4 }}><span>{r.inCount} in</span><span>{r.outCount !== undefined ? `${r.outCount} advanced` : 'In progress'}</span></div>
                  <Progress value={r.outCount !== undefined ? (r.outCount / r.inCount) * 100 : 50} thin />
                </div>
              )}
              {r.state === 'now' && <Badge tone="role">Now</Badge>}
              {r.state === 'next' && <Badge>Upcoming</Badge>}
            </div>
          ))}
        </div>
        {now && d.status === 'In progress' && (
          <div className="row wrap mt-16 gap-8">
            <button className="btn btn-primary" onClick={() => setPublish(true)}><Send />Review and publish {now.name.toLowerCase()} results</button>
          </div>
        )}
        {d.status === 'Registration open' && (
          <div className="row wrap mt-16 gap-8">
            <button className="btn" onClick={() => toast(`Reminder sent to ${d.eligible - d.registered} eligible students who have not registered`)}><Send />Remind {d.eligible - d.registered} eligible students</button>
          </div>
        )}
      </Card>

      {now && d.status === 'In progress' && (
        <Card title={`${now.name} slots · ${now.when}`} actions={<span className="xs muted">Students self-book; reminders 24 h and 1 h before</span>}>
          <div className="row wrap gap-8">
            {slots.map((s, i) => (
              <button key={s.t} className={'edu-slot' + (s.booked >= s.cap ? ' full' : '')} onClick={() => {
                if (s.booked >= s.cap) return
                setSlots(list => list.map((x, j) => (j === i ? { ...x, cap: x.cap + 1 } : x)))
              }} title={s.booked >= s.cap ? 'Full' : 'Click to add capacity'}>
                <b>{s.t}</b><span>{s.booked}/{s.cap}</span>
              </button>
            ))}
          </div>
          <p className="xs muted mt-12">{slots.reduce((a, s) => a + s.booked, 0)} of 38 students booked · panel of 3 from Orbitly · Room 204 and Google Meet</p>
        </Card>
      )}

      <Modal open={publish} onClose={() => setPublish(false)} title="Publish HR round results" subtitle="Results shortlist against Orbitly's decisions. A person approves before anything is sent."
        footer={<><button className="btn" onClick={() => setPublish(false)}>Cancel</button><button className="btn btn-primary" onClick={doPublish}><Check />Approve and publish</button></>}>
        <div className="col gap-12">
          <div className="grid g-3" style={{ gap: 10 }}>
            <div className="card stat"><div className="k">Interviewed</div><div className="v">38</div></div>
            <div className="card stat"><div className="k">Selected</div><div className="v" style={{ color: 'var(--ok)' }}>12</div></div>
            <div className="card stat"><div className="k">Not selected</div><div className="v">26</div></div>
          </div>
          <AIExplain>Orbitly selected 12 against 10 seats; the 2 extra offers cover their expected 15% drop-out, which matches last year's joining data.</AIExplain>
          <Callout tone="info">Students not selected receive a reason and a gap-closing course suggestion, never silence.</Callout>
        </div>
      </Modal>
    </div>
  )
}

function Requests({ onOpen }: { onOpen: (driveId: string) => void }) {
  const { requests, removeRequest, restoreRequest, addDrive, removeDrive } = useEdu()
  const { toast } = useStore()

  const accept = (r: DriveRequest) => {
    const id = 'd-' + r.id
    addDrive({
      id, companyId: r.companyId, title: companyById(r.companyId).name, role: r.role, ctc: r.ctc, mode: r.mode.includes('pooled') ? 'Pooled virtual' : r.mode === 'Virtual' ? 'Virtual' : 'On-campus',
      status: 'Registration open', dates: r.when, seats: r.seats, registered: 0, eligible: 241, rules: r.rules,
      rounds: [{ name: 'Online assessment', inCount: 0, when: 'To be scheduled', state: 'next' }, { name: 'Technical interview', inCount: 0, when: r.when, state: 'next' }],
    })
    removeRequest(r.id)
    toast(<>Drive confirmed with {companyById(r.companyId).name}. Eligible students are notified within 5 minutes.</>, () => { removeDrive(id); restoreRequest(r) })
    onOpen(id)
  }
  const decline = (r: DriveRequest) => {
    removeRequest(r.id)
    toast(<>Declined {companyById(r.companyId).name} with a reason</>, () => restoreRequest(r))
  }

  if (requests.length === 0) return <Card><EmptyState icon={<CalendarDays />} title="No pending requests">Verified employers can request drives from your institution page.</EmptyState></Card>

  return (
    <div className="col gap-12">
      {requests.map(r => {
        const c = companyById(r.companyId)
        return (
          <Card key={r.id}>
            <div className="row-top gap-16 wrap">
              <LogoTile name={c.name} color={c.color} size={44} />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="row wrap gap-8"><span className="strong">{c.name}</span><VerifiedEmployer small /><span className="badge badge-outline">Responsiveness {c.responsiveness}%</span></div>
                <h3 style={{ fontSize: 16, marginTop: 4 }}>{r.role}</h3>
                <div className="row wrap small muted mt-4" style={{ gap: 14 }}>
                  <span>{r.seats} seats</span><span>{r.ctc}</span><span>{r.when}</span><span>{r.mode}</span><span>{r.rules}</span>
                </div>
                <div className="mt-12"><AIExplain>{r.note}</AIExplain></div>
              </div>
              <div className="row">
                <button className="btn btn-ghost" onClick={() => decline(r)}><X />Decline</button>
                <button className="btn btn-primary" onClick={() => accept(r)}><Check />Accept drive</button>
              </div>
            </div>
          </Card>
        )
      })}
    </div>
  )
}

function CreateDrive({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (id: string) => void }) {
  const { addDrive, removeDrive } = useEdu()
  const { toast } = useStore()
  const verified = COMPANIES.filter(c => c.verified)
  const [company, setCompany] = useState(verified[0].id)
  const [role, setRole] = useState('Graduate Engineer Trainee')
  const [ctc, setCtc] = useState('₹6–9 LPA')
  const [date, setDate] = useState('2027-01-18')
  const [mode, setMode] = useState<Drive['mode']>('On-campus')
  const [minCgpa, setMinCgpa] = useState(7)
  const [branches, setBranches] = useState<Program[]>(['B.Tech CSE', 'B.Tech IT', 'MCA'])
  const [maxBacklogs, setMaxBacklogs] = useState(0)
  const [rounds, setRounds] = useState(['Online assessment', 'Technical interview', 'HR interview'])
  const [newRound, setNewRound] = useState('')

  const eligible = useMemo(() => ROSTER.filter(r => branches.includes(r.program) && r.cgpa >= minCgpa && r.backlogs <= maxBacklogs), [branches, minCgpa, maxBacklogs])
  const byProgram = PROGRAMS.map(p => ({ p, n: eligible.filter(r => r.program === p).length, total: ROSTER.filter(r => r.program === p).length }))

  const toggleBranch = (p: Program) => setBranches(b => b.includes(p) ? b.filter(x => x !== p) : [...b, p])

  const create = () => {
    const c = companyById(company)
    const id = 'd-new-' + Date.now()
    const nice = new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    addDrive({
      id, companyId: company, title: c.name, role, ctc, mode, status: 'Registration open', dates: nice, seats: 10, registered: 0, eligible: eligible.length,
      rules: `CGPA ≥ ${minCgpa.toFixed(1)} · ${branches.map(b => b.replace('B.Tech ', '')).join(', ')} · ${maxBacklogs === 0 ? '0 active backlogs' : `≤ ${maxBacklogs} backlog${maxBacklogs > 1 ? 's' : ''}`}`,
      rounds: rounds.map((r, i) => ({ name: r, inCount: 0, when: i === 0 ? nice : 'To be scheduled', state: 'next' as const })),
    })
    onCreated(id)
    onClose()
    toast(<>Drive published. {eligible.length} eligible students are being notified now.</>, () => removeDrive(id))
  }

  return (
    <Modal open={open} onClose={onClose} wide title="Create a placement drive" subtitle="Eligibility applies automatically from the roster. Students who do not qualify never see the drive."
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!role.trim() || branches.length === 0 || eligible.length === 0} onClick={create}><Send />Publish to {eligible.length} students</button></>}>
      <div className="grid g-2" style={{ gap: 20 }}>
        <div className="col gap-12">
          <div>
            <label className="label" htmlFor="co">Employer</label>
            <select id="co" className="select" value={company} onChange={e => setCompany(e.target.value)}>
              {verified.map(c => <option key={c.id} value={c.id}>{c.name} · verified</option>)}
            </select>
          </div>
          <div><label className="label" htmlFor="ro">Role</label><input id="ro" className="input" value={role} onChange={e => setRole(e.target.value)} /></div>
          <div className="grid g-2" style={{ gap: 10 }}>
            <div><label className="label" htmlFor="ct">CTC range</label><input id="ct" className="input" value={ctc} onChange={e => setCtc(e.target.value)} /></div>
            <div><label className="label" htmlFor="dt">First round</label><input id="dt" className="input" type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
          </div>
          <div>
            <div className="label">Mode</div>
            <Segmented value={mode} onChange={setMode} options={[{ value: 'On-campus', label: 'On-campus' }, { value: 'Virtual', label: 'Virtual' }, { value: 'Pooled virtual', label: 'Pooled' }]} />
          </div>
          <div>
            <div className="label">Rounds</div>
            <div className="col gap-4">
              {rounds.map((r, i) => (
                <div key={r + i} className="row between small" style={{ padding: '6px 10px', border: '1px solid var(--line)', borderRadius: 8 }}>
                  <span>{i + 1}. {r}</span>
                  <button className="btn btn-ghost btn-icon btn-sm" aria-label={`Remove ${r}`} onClick={() => setRounds(rs => rs.filter((_, j) => j !== i))}><Trash2 /></button>
                </div>
              ))}
              <form className="row" onSubmit={e => { e.preventDefault(); if (newRound.trim()) { setRounds(rs => [...rs, newRound.trim()]); setNewRound('') } }}>
                <input className="input" style={{ height: 34 }} placeholder="Add a round, e.g. Group discussion" value={newRound} onChange={e => setNewRound(e.target.value)} aria-label="New round" />
                <button className="btn btn-sm"><Plus />Add</button>
              </form>
            </div>
          </div>
        </div>

        <div className="col gap-12">
          <div className="section-title">Eligibility rules</div>
          <div>
            <div className="row between"><label className="label" htmlFor="cg">Minimum CGPA</label><span className="strong num">{minCgpa.toFixed(1)}</span></div>
            <input id="cg" type="range" min={5} max={9.5} step={0.1} value={minCgpa} onChange={e => setMinCgpa(Number(e.target.value))} style={{ width: '100%', accentColor: 'var(--role)' }} />
          </div>
          <div>
            <div className="label">Branches</div>
            <div className="row wrap gap-4">{PROGRAMS.map(p => <button key={p} className={'chip' + (branches.includes(p) ? ' on' : '')} onClick={() => toggleBranch(p)} aria-pressed={branches.includes(p)}>{p.replace('B.Tech ', '')}</button>)}</div>
          </div>
          <div>
            <div className="label">Active backlogs allowed</div>
            <Segmented value={String(maxBacklogs)} onChange={v => setMaxBacklogs(Number(v))} options={[{ value: '0', label: 'None' }, { value: '1', label: 'Up to 1' }, { value: '2', label: 'Up to 2' }]} />
          </div>
          <div className="card card-pad" style={{ background: 'var(--role-soft)', borderColor: 'transparent' }}>
            <div className="row between"><span className="small strong">Eligible now</span><span className="edu-big" style={{ fontSize: 30 }}>{eligible.length}</span></div>
            <div className="xs muted">of {ROSTER.length} final-year students · updates as you change rules</div>
            <div className="col gap-4 mt-12">
              {byProgram.filter(b => branches.includes(b.p)).map(b => (
                <div key={b.p} className="row gap-8 xs">
                  <span style={{ width: 110 }} className="truncate">{b.p}</span>
                  <div className="grow"><Progress value={(b.n / b.total) * 100} thin /></div>
                  <span className="num strong" style={{ width: 54, textAlign: 'right' }}>{b.n}/{b.total}</span>
                </div>
              ))}
            </div>
          </div>
          {eligible.length < 30 && <Callout tone="warn">Fewer than 30 students qualify. Consider lowering the CGPA cut-off.</Callout>}
        </div>
      </div>
    </Modal>
  )
}
