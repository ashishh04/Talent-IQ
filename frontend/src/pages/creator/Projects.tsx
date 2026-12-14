import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Archive, ArchiveRestore, ArrowRight, CalendarDays, Check, FolderKanban, ListChecks, MapPin, Plus, Sparkles, Wand2 } from 'lucide-react'
import { Avatar, Badge, EmptyState, Modal, PageHeader, Progress, ReleaseTag, Segmented } from '../../components/ui'
import { AREAS, CATEGORIES, planByKey, roleStatus } from '../../data/skilliq'
import type { Project } from '../../data/skilliq'
import { useSkill } from '../../skillStore'
import { useStore } from '../../store'
import { UpgradeModal } from './shared'

/** Projects created in the current month, for the Free plan's one-a-month limit. */
export const createdThisMonth = (ps: Project[]) => ps.filter(p => /Dec|Today/.test(p.activity[0]?.time ?? '')).length

/** Projects dashboard (FR-P12): every project with open roles and due tasks. */
export default function Projects() {
  const nav = useNavigate()
  const { projects, invites, updateProject, plan } = useSkill()
  const { toast } = useStore()
  const [view, setView] = useState<'current' | 'archived'>('current')
  const [wizard, setWizard] = useState(false)
  const [upgrade, setUpgrade] = useState(false)
  const list = projects.filter(p => view === 'archived' ? p.status === 'Archived' : p.status !== 'Archived')
  const limit = planByKey(plan).projects
  const made = createdThisMonth(projects)

  const startNew = () => { if (made >= limit) setUpgrade(true); else setWizard(true) }

  return (
    <div>
      <PageHeader title="Projects" subtitle="Where a shortlist becomes a team. Projects are private to their members."
        actions={<>
          <span className="xs muted">{made} of {limit} new project{limit === 1 ? '' : 's'} this month on {plan}</span>
          <button className="btn btn-primary" onClick={startNew}><Plus />New project</button>
        </>} />
      <div className="row between mb-16">
        <Segmented value={view} onChange={setView} options={[
          { value: 'current', label: `Current · ${projects.filter(p => p.status !== 'Archived').length}` },
          { value: 'archived', label: `Archived · ${projects.filter(p => p.status === 'Archived').length}` },
        ]} />
      </div>

      {list.length === 0 ? (
        <EmptyState icon={<FolderKanban />} title={view === 'archived' ? 'Nothing archived' : 'No projects yet'} action={view === 'current' ? <button className="btn btn-primary" onClick={startNew}><Plus />New project</button> : undefined}>
          {view === 'archived' ? 'Archived projects keep their members, tasks and discussion. Restore one any time.' : 'Create a project, add the roles it needs, then search from each role.'}
        </EmptyState>
      ) : (
        <div className="grid g-3">
          {list.map(p => {
            const st = p.roles.map(r => roleStatus(r, invites))
            const filled = st.filter(s => s === 'filled').length
            const open = p.roles.filter((r, i) => st[i] === 'open')
            const due = p.tasks.filter(t => t.status !== 'Done').length
            return (
              <div key={p.id} className="cr-proj" role="button" tabIndex={0} onClick={() => nav(`/app/creator/projects/${p.id}`)} onKeyDown={e => { if (e.key === 'Enter') nav(`/app/creator/projects/${p.id}`) }}>
                <div className="cr-cover" style={{ background: p.cover }}><Badge tone={p.status === 'Active' ? 'ok' : p.status === 'Planning' ? 'warn' : 'outline'}>{p.status}</Badge></div>
                <div className="cr-proj-body">
                  <div>
                    <h3 style={{ fontSize: 16 }}>{p.title}</h3>
                    <div className="xs muted mt-4 row wrap" style={{ gap: 10 }}>
                      <span className="row" style={{ gap: 4 }}><MapPin width={12} />{p.location}</span>
                      <span className="row" style={{ gap: 4 }}><CalendarDays width={12} />{p.start} to {p.end}</span>
                    </div>
                  </div>
                  <div>
                    <div className="row between xs"><span className="muted">Roles filled</span><b>{filled} of {p.roles.length}</b></div>
                    <div className="mt-4"><Progress value={p.roles.length ? filled / p.roles.length * 100 : 0} thin /></div>
                  </div>
                  {open.length > 0 && <div className="row wrap gap-4">{open.map(r => <Badge key={r.id} tone="role">Open: {r.skill}</Badge>)}</div>}
                  <div className="row between mt-4" style={{ marginTop: 'auto' }}>
                    <div className="cr-avatars">{p.members.slice(0, 5).map(m => <Avatar key={m.id} name={m.name} color={m.color} size={26} />)}</div>
                    <span className="xs muted row" style={{ gap: 4 }}><ListChecks width={13} />{due} open task{due === 1 ? '' : 's'}</span>
                  </div>
                  <div className="row between" onClick={e => e.stopPropagation()}>
                    {p.status === 'Archived'
                      ? <button className="btn btn-sm" onClick={() => { updateProject(p.id, { status: 'Active' }); toast(<>Restored <b>{p.title}</b></>) }}><ArchiveRestore />Restore</button>
                      : <button className="btn btn-sm btn-ghost" onClick={() => { updateProject(p.id, { status: 'Archived' }); toast(<>Archived <b>{p.title}</b></>, () => updateProject(p.id, { status: p.status })) }}><Archive />Archive</button>}
                    <button className="btn btn-sm btn-soft" onClick={() => nav(`/app/creator/projects/${p.id}`)}>Open<ArrowRight /></button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {wizard && <NewProject onClose={() => setWizard(false)} onCreated={id => { setWizard(false); nav(`/app/creator/projects/${id}`) }} />}
      {upgrade && <UpgradeModal onClose={() => setUpgrade(false)} reason={`The ${plan} plan allows ${limit} new project${limit === 1 ? '' : 's'} a month. Upgrade to start another now.`} />}
    </div>
  )
}

/** Keyword hints for "Suggest roles from brief". Phase 2 brings AI team suggestion; this preview is rules-based. */
const HINTS: [RegExp, string][] = [
  [/music|theme|score|jingle|song/i, 'Composer'], [/podcast/i, 'Podcast studio'], [/edit|cut|youtube|episode/i, 'Video editor'],
  [/shoot|film|camera|travel/i, 'Cinematographer'], [/photo|stills|blog/i, 'Photographer'], [/caption|script|copy|blog/i, 'Copy editor'],
  [/cover|illustrat|art/i, 'Illustrator'], [/launch|campaign|brand/i, 'Social media manager'], [/event|live|venue/i, 'Event venue'], [/drone|aerial/i, 'Drone pilot'],
]

function NewProject({ onClose, onCreated }: { onClose: () => void; onCreated: (id: string) => void }) {
  const { createProject } = useSkill()
  const { toast } = useStore()
  const [step, setStep] = useState(0)
  const [title, setTitle] = useState('')
  const [brief, setBrief] = useState('')
  const [location, setLocation] = useState('Bengaluru')
  const [start, setStart] = useState('2027-01-10')
  const [end, setEnd] = useState('2027-03-01')
  const [roles, setRoles] = useState<string[]>([])
  const [suggested, setSuggested] = useState<string[]>([])
  const fmt = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
  const toggle = (s: string) => setRoles(r => r.includes(s) ? r.filter(x => x !== s) : [...r, s])

  const create = () => {
    const id = createProject({ title: title.trim(), brief: brief.trim(), location, start: fmt(start), end: fmt(end), roles })
    toast(<>Created <b>{title.trim()}</b> with {roles.length} role{roles.length === 1 ? '' : 's'}. Search from each role to fill it.</>)
    onCreated(id)
  }

  return (
    <Modal open onClose={onClose} wide title="New project" subtitle={['Basics', 'Roles the project needs', 'Review'][step]}
      footer={<>
        {step > 0 ? <button className="btn" onClick={() => setStep(s => s - 1)}>Back</button> : <button className="btn" onClick={onClose}>Cancel</button>}
        {step < 2
          ? <button className="btn btn-primary" disabled={step === 0 ? !title.trim() : roles.length === 0} onClick={() => setStep(s => s + 1)}>Next<ArrowRight /></button>
          : <button className="btn btn-primary" onClick={create}><Check />Create project</button>}
      </>}>
      <div className="cr-steps">{[0, 1, 2].map(i => <span key={i} className={i <= step ? 'on' : ''} />)}</div>
      {step === 0 && (
        <div className="col gap-12">
          <div><label className="label">Title</label><input className="input" value={title} onChange={e => setTitle(e.target.value)} placeholder="Monsoon Food Trail, season 2" autoFocus /></div>
          <div><label className="label">Brief</label><textarea className="textarea" value={brief} onChange={e => setBrief(e.target.value)} placeholder="What you’re making, for whom, and what help you need." /></div>
          <div className="grid g-3" style={{ gap: 10 }}>
            <div><label className="label">Location</label>
              <select className="select" value={location} onChange={e => setLocation(e.target.value)}>
                <option>Bengaluru</option>{AREAS.map(a => <option key={a.name} value={`${a.name}, Bengaluru`}>{a.name}</option>)}<option>Remote</option>
              </select></div>
            <div><label className="label">Start</label><input type="date" className="input" value={start} onChange={e => setStart(e.target.value)} /></div>
            <div><label className="label">End</label><input type="date" className="input" value={end} onChange={e => setEnd(e.target.value)} /></div>
          </div>
          <div className="xs muted">Projects are private to their members. Cover image can be added later.</div>
        </div>
      )}
      {step === 1 && (
        <div className="col gap-16">
          <div className="row between wrap">
            <span className="small muted">Pick every skill, service or space you need. Each becomes a role you can search from.</span>
            <button className="btn btn-sm btn-soft" onClick={() => {
              const s = [...new Set(HINTS.filter(([re]) => re.test(`${title} ${brief}`)).map(([, k]) => k))]
              setSuggested(s); setRoles(r => [...new Set([...r, ...s])])
              toast(s.length ? `Suggested ${s.length} role${s.length === 1 ? '' : 's'} from your brief` : 'Add a few words to the brief to get suggestions')
            }}><Wand2 />Suggest roles from brief <ReleaseTag r="P2" /></button>
          </div>
          {suggested.length > 0 && <div className="ai-line"><Sparkles /><span>Suggested from your brief: {suggested.join(', ')}. Remove any you don’t need.</span></div>}
          {CATEGORIES.map(c => (
            <div key={c.id}>
              <div className="xs strong muted mb-8">{c.name.toUpperCase()}</div>
              <div className="row wrap gap-4">
                {c.skills.map(s => <button key={s.name} className={'chip' + (roles.includes(s.name) ? ' on' : '')} onClick={() => toggle(s.name)}>{roles.includes(s.name) && <Check />}{s.name}</button>)}
              </div>
            </div>
          ))}
        </div>
      )}
      {step === 2 && (
        <div className="col gap-12">
          <div className="card card-pad" style={{ padding: 16 }}>
            <div className="bold" style={{ fontSize: 17 }}>{title}</div>
            <div className="xs muted mt-4">{location} · {fmt(start)} to {fmt(end)}</div>
            {brief && <p className="small muted mt-8">{brief}</p>}
          </div>
          <div className="row wrap gap-4">{roles.map(r => <Badge key={r} tone="role">{r}</Badge>)}</div>
          <div className="xs muted">You’ll be the owner. Add contributors and viewers from the Team tab.</div>
        </div>
      )}
    </Modal>
  )
}
