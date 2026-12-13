import { useState } from 'react'
import { BadgeCheck, CalendarPlus, GraduationCap, MapPin, Search, Send, Users } from 'lucide-react'
import { AIExplain, Badge, Card, LogoTile, Modal, PageHeader, Progress, ReleaseTag, Stat, Tabs } from '../../components/ui'
import { useStore } from '../../store'
import { DRIVE_STEPS, FINALISTS, INSTITUTIONS } from './data'
import { Steps } from './shared'
import { useOrg } from './state'

type Tab = 'drives' | 'find' | 'offers'

export default function Campus() {
  const [tab, setTab] = useState<Tab>('drives')
  const { drives } = useOrg()
  const [req, setReq] = useState<string | null>(null)
  return (
    <>
      <PageHeader eyebrow={<span className="row gap-4">Campus-to-Career · ORG-17 <ReleaseTag r="R2" /></span>} title="Campus hiring"
        subtitle="Find verified institutions, request drives, see institution-verified credentials and readiness scores, and send bulk offers to finalists."
        actions={<button className="btn btn-primary" onClick={() => setReq(INSTITUTIONS[1].name)}><CalendarPlus />Request a drive</button>} />
      <div className="grid g-4 mb-16">
        <Stat icon={<GraduationCap />} label="Partner institutions" value={INSTITUTIONS.filter(i => i.partner).length} hint="AISHE-verified" />
        <Stat icon={<CalendarPlus />} label="Drives this season" value={drives.length} hint="1 pooled across 2 campuses" />
        <Stat icon={<Users />} label="Students registered" value={drives.reduce((a, d) => a + d.registered, 0)} />
        <Stat label="Campus hires, 90 days" value={14} hint="96% still in role" />
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'drives', label: 'Drives', count: drives.length },
        { value: 'find', label: 'Find institutions', count: INSTITUTIONS.length },
        { value: 'offers', label: 'Bulk offers' },
      ]} />
      {tab === 'drives' && <Drives />}
      {tab === 'find' && <Find onRequest={setReq} />}
      {tab === 'offers' && <BulkOffers />}
      <RequestDrive inst={req} onClose={() => setReq(null)} />
    </>
  )
}

function Drives() {
  const { drives } = useOrg()
  return (
    <div className="col gap-12">
      {drives.map(d => (
        <div key={d.id} className="card card-pad">
          <div className="row between wrap gap-12">
            <div>
              <div className="row gap-8"><span className="bold">{d.inst}</span>{d.pooled && <Badge tone="info">Pooled virtual drive</Badge>}</div>
              <div className="small muted">{d.role} · {d.seats} seats · {d.mode} · {d.date}{d.registered ? ` · ${d.registered} registered` : ''}</div>
            </div>
            <Badge tone={d.step >= 5 ? 'ok' : d.step === 0 ? 'neutral' : 'role'}>{DRIVE_STEPS[d.step]}</Badge>
          </div>
          <div className="mt-16" style={{ overflowX: 'auto' }}><Steps steps={DRIVE_STEPS} at={d.step} /></div>
        </div>
      ))}
      <AIExplain>Results reach students within 5 minutes of each round because shortlists apply your cut-offs automatically and a person approves them (EDU-03).</AIExplain>
    </div>
  )
}

function Find({ onRequest }: { onRequest: (n: string) => void }) {
  const [q, setQ] = useState('')
  const list = INSTITUTIONS.filter(i => (i.name + i.city + i.programs.join(' ')).toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <div className="input-wrap mb-16" style={{ maxWidth: 420 }}>
        <Search />
        <input className="input" placeholder="Search by name, city or program" value={q} onChange={e => setQ(e.target.value)} aria-label="Search institutions" />
      </div>
      <div className="grid g-3">
        {list.map(i => (
          <div key={i.id} className="card card-pad card-hover col gap-12">
            <div className="row gap-12">
              <LogoTile name={i.name} color={i.color} size={40} />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="strong truncate">{i.name}</div>
                <div className="xs muted row gap-4"><MapPin width={12} height={12} />{i.city} · {i.type}</div>
              </div>
            </div>
            <div className="row wrap gap-4">
              <Badge tone="ok" icon={<BadgeCheck />}>AISHE verified</Badge>
              {i.partner && <Badge tone="role">Past partner</Badge>}
              {i.programs.map(p => <Badge key={p} tone="outline">{p}</Badge>)}
            </div>
            <div>
              <div className="row between xs mb-8"><span className="muted">Avg placement readiness</span><span className="strong num">{i.readiness}</span></div>
              <Progress value={i.readiness} thin />
            </div>
            <div className="row between">
              <span className="xs muted">{i.batch} in the 2027 batch · {i.hires} hired by Kestrel</span>
              <button className="btn btn-sm" onClick={() => onRequest(i.name)}>Request drive</button>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

function BulkOffers() {
  const { toast } = useStore()
  const [sel, setSel] = useState<string[]>(FINALISTS.slice(0, 6).map(f => f.name))
  const all = sel.length === FINALISTS.length
  return (
    <Card title="Sahyadri Institute of Technology · Associate Frontend Engineer" actions={<span className="xs muted">Round 3 complete · 12 seats · up to 500 offers per batch</span>} pad={false}
      foot={<div className="row between">
        <span className="small muted">{sel.length} selected · ₹9 LPA · campus graduate template · joining 12 Jul 2027</span>
        <button className="btn btn-primary" disabled={!sel.length} onClick={() => { toast(`${sel.length} offers sent · students accept in-app; the placement cell sees it live`); setSel([]) }}><Send />Send {sel.length} offers</button>
      </div>}>
      <div className="table-wrap">
        <table className="table">
          <thead><tr>
            <th style={{ width: 36 }}><input type="checkbox" aria-label="Select all" checked={all} onChange={() => setSel(all ? [] : FINALISTS.map(f => f.name))} style={{ accentColor: 'var(--role)' }} /></th>
            <th>Student</th><th>Program</th><th>Assessment</th><th>Readiness</th><th>Credentials</th>
          </tr></thead>
          <tbody>
            {FINALISTS.map(f => (
              <tr key={f.name} className="clickable" onClick={() => setSel(s => s.includes(f.name) ? s.filter(x => x !== f.name) : [...s, f.name])}>
                <td><input type="checkbox" checked={sel.includes(f.name)} readOnly aria-label={`Select ${f.name}`} style={{ accentColor: 'var(--role)' }} /></td>
                <td className="strong">{f.name}</td>
                <td className="small">{f.program}</td>
                <td className="num">{f.score}</td>
                <td><div className="row gap-8" style={{ width: 140 }}><Progress value={f.readiness} thin /><span className="xs num">{f.readiness}</span></div></td>
                <td><Badge tone="ok" icon={<GraduationCap />}>Institution-verified</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

function RequestDrive({ inst, onClose }: { inst: string | null; onClose: () => void }) {
  const { setDrives } = useOrg()
  const { toast } = useStore()
  const [role, setRole] = useState('Associate Frontend Engineer')
  const [seats, setSeats] = useState(10)
  const [date, setDate] = useState('2027-02-10')
  const [cgpa, setCgpa] = useState(7)
  const [mode, setMode] = useState('Virtual')
  const submit = () => {
    if (!inst) return
    setDrives(d => [{ id: 'd' + Date.now(), inst, role, seats, date: new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }), step: 0, registered: 0, mode }, ...d])
    toast(`Drive requested at ${inst} · the placement officer is notified`)
    onClose()
  }
  return (
    <Modal open={!!inst} onClose={onClose} title="Request a campus drive" subtitle={inst ?? ''}
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn btn-primary" onClick={submit}>Send request</button></>}>
      <div className="grid g-2">
        <div><label className="label" htmlFor="dr">Role</label><select id="dr" className="select" value={role} onChange={e => setRole(e.target.value)}><option>Associate Frontend Engineer</option><option>Customer Success Associate</option><option>Graduate Data Analyst</option></select></div>
        <div><label className="label" htmlFor="ds">Seats</label><input id="ds" type="number" className="input" value={seats} onChange={e => setSeats(+e.target.value)} /></div>
        <div><label className="label" htmlFor="dd">Preferred date</label><input id="dd" type="date" className="input" value={date} onChange={e => setDate(e.target.value)} /></div>
        <div><label className="label" htmlFor="dm">Mode</label><select id="dm" className="select" value={mode} onChange={e => setMode(e.target.value)}><option>Virtual</option><option>On campus</option><option>Pooled virtual</option></select></div>
        <div><label className="label" htmlFor="dc">Minimum CGPA</label><input id="dc" type="number" step={0.5} className="input" value={cgpa} onChange={e => setCgpa(+e.target.value)} /></div>
        <div><span className="label">Other eligibility</span><div className="small">CSE, IT, AI &amp; DS · no active backlogs</div></div>
      </div>
      <p className="xs muted mt-12">Eligibility rules apply automatically when students register (EDU-03).</p>
    </Modal>
  )
}
