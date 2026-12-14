import { FormEvent, ReactNode, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  Activity, ArrowLeft, AtSign, Bell, BellOff, CalendarDays, Copy, ExternalLink, FolderKanban, HardDrive, Link2, ListChecks, MapPin,
  MessagesSquare, Pencil, Plus, Search, Send, Trash, UserMinus, Users, X,
} from 'lucide-react'
import { Avatar, Badge, Card, EmptyState, Modal, ReleaseTag, Tabs } from '../../components/ui'
import { areaByName, CATEGORIES, CREATOR, roleStatus } from '../../data/skilliq'
import type { Permission, Project as ProjectT, Role, Task } from '../../data/skilliq'
import { useSkill } from '../../skillStore'
import { useStore } from '../../store'
import { InviteBadge, PhaseNote, RoleBadge } from './shared'

type Tab = 'overview' | 'team' | 'discussion' | 'tasks' | 'links' | 'activity' | 'space'

/** Project workspace (FR-P1 to FR-P14): brief, roles, members, invitations, discussion, tasks, links and activity. */
export default function Project() {
  const { id = '' } = useParams()
  const { projects } = useSkill()
  const p = projects.find(x => x.id === id)
  const [tab, setTab] = useState<Tab>('overview')
  if (!p) return <EmptyState icon={<FolderKanban />} title="Project not found" action={<Link to="/app/creator/projects" className="btn">All projects</Link>}>It may have been deleted, or you no longer have access.</EmptyState>
  return <Workspace p={p} tab={tab} setTab={setTab} />
}

function Workspace({ p, tab, setTab }: { p: ProjectT; tab: Tab; setTab: (t: Tab) => void }) {
  const nav = useNavigate()
  const { invites, updateProject } = useSkill()
  const { toast } = useStore()
  const [muted, setMuted] = useState(false)
  const [edit, setEdit] = useState(false)
  const mine = invites.filter(i => i.projectId === p.id)
  const statuses = p.roles.map(r => roleStatus(r, invites))
  const openCount = statuses.filter(s => s !== 'filled').length

  return (
    <div className="col gap-16">
      <Link to="/app/creator/projects" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }}><ArrowLeft />All projects</Link>
      <div className="cr-banner" style={{ background: p.cover }}>
        <div className="row between wrap" style={{ alignItems: 'flex-start', gap: 16 }}>
          <div style={{ minWidth: 0 }}>
            <div className="row wrap gap-4"><Badge tone="dark">{p.status}</Badge><span className="xs" style={{ color: 'rgba(255,255,255,.85)' }}>Owner: {p.owner} · private to members</span></div>
            <h1 className="mt-8">{p.title}</h1>
            <p className="row wrap" style={{ gap: 14 }}>
              <span className="row" style={{ gap: 5 }}><MapPin width={14} />{p.location}</span>
              <span className="row" style={{ gap: 5 }}><CalendarDays width={14} />{p.start} to {p.end}</span>
              <span className="row" style={{ gap: 5 }}><Users width={14} />{p.members.length} members</span>
              <span>{openCount} of {p.roles.length} roles still open</span>
            </p>
          </div>
          <div className="row wrap">
            <button className="btn btn-sm" onClick={() => { setMuted(m => !m); toast(muted ? 'Notifications on for this project' : 'Project muted. You still see mentions in the app.') }}>{muted ? <BellOff /> : <Bell />}{muted ? 'Muted' : 'Mute'}</button>
            <button className="btn btn-sm" onClick={() => setEdit(true)}><Pencil />Edit</button>
            <select className="select" style={{ height: 30, width: 'auto', fontSize: 12.5, color: 'var(--ink-2)' }} value={p.status} aria-label="Project status"
              onChange={e => { updateProject(p.id, { status: e.target.value as ProjectT['status'] }); toast(`Status set to ${e.target.value}`) }}>
              <option>Planning</option><option>Active</option><option>Archived</option>
            </select>
          </div>
        </div>
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'overview', label: 'Overview', icon: <FolderKanban width={15} /> },
        { value: 'team', label: 'Team', count: p.members.length, icon: <Users width={15} /> },
        { value: 'discussion', label: 'Discussion', count: p.messages.length, icon: <MessagesSquare width={15} /> },
        { value: 'tasks', label: 'Tasks', count: p.tasks.filter(t => t.status !== 'Done').length, icon: <ListChecks width={15} /> },
        { value: 'links', label: 'Links', count: p.links.length, icon: <Link2 width={15} /> },
        { value: 'activity', label: 'Activity', icon: <Activity width={15} /> },
        { value: 'space', label: <span className="row" style={{ gap: 6 }}>Shared space<ReleaseTag r="P2" /></span>, icon: <HardDrive width={15} /> },
      ]} />

      {tab === 'overview' && <Overview p={p} />}
      {tab === 'team' && <Team p={p} />}
      {tab === 'discussion' && <Discussion p={p} />}
      {tab === 'tasks' && <Tasks p={p} />}
      {tab === 'links' && <Links p={p} />}
      {tab === 'activity' && (
        <Card title="Activity" actions={<span className="xs muted">In time order. Entries cannot be edited.</span>}>
          <div className="tl">
            {p.activity.map((a, i) => (
              <div key={a.id} className={'tl-item' + (i === p.activity.length - 1 ? ' now' : ' done')}>
                <span className="tl-dot" />
                <div className="small strong">{a.text}</div>
                <div className="xs muted">{a.time}</div>
              </div>
            ))}
          </div>
        </Card>
      )}
      {tab === 'space' && (
        <div className="col gap-12">
          <PhaseNote phase="P2">Shared space arrives in Phase 2: files, drafts and compositions stored against this project, with versions, comments and an ownership record. Until then, keep files where they are and add them under Links.</PhaseNote>
          <div className="row"><button className="btn btn-primary" onClick={() => nav(`/app/creator/space?project=${p.id}`)}><HardDrive />Preview shared space</button><button className="btn" onClick={() => setTab('links')}><Link2 />Go to Links</button></div>
        </div>
      )}

      {edit && <EditProject p={p} onClose={() => setEdit(false)} />}
      <div className="xs muted">{mine.length} invitation{mine.length === 1 ? '' : 's'} on this project. Only the owner changes members and roles.</div>
    </div>
  )
}

/* ------------------------------------------------------------------ overview: brief and roles board */

function Overview({ p }: { p: ProjectT }) {
  const nav = useNavigate()
  const { invites, listing, withdrawInvite, addRole, removeRole } = useSkill()
  const { toast } = useStore()
  const [skill, setSkill] = useState('Photographer')
  const [count, setCount] = useState(1)
  const [notes, setNotes] = useState('')
  const place = areaByName(p.location.split(',')[0]) ? p.location.split(',')[0] : 'Indiranagar'

  const find = (r: Role) => nav(`/app/creator/search?${new URLSearchParams({ q: r.skill.toLowerCase(), role: r.id, project: p.id, place })}`)
  const tally = (s: string) => invites.filter(i => i.projectId === p.id && i.state === s).length

  return (
    <div className="grid g-main">
      <div className="col gap-16">
        <Card title="Brief"><p style={{ lineHeight: 1.6 }}>{p.brief || <span className="muted">No brief yet. Use Edit to add one.</span>}</p></Card>
        <div className="row between"><h2 className="section-title">Roles</h2><span className="xs muted">Open, invited or filled, from each role’s invitations</span></div>
        <div className="grid g-2">
          {p.roles.map(r => {
            const st = roleStatus(r, invites)
            const ri = invites.filter(i => i.roleId === r.id)
            return (
              <div key={r.id} className={'cr-role ' + st}>
                <div className="row between" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <div className="strong">{r.skill}{r.count > 1 && <span className="muted"> × {r.count}</span>}</div>
                    {r.notes && <div className="xs muted mt-4">{r.notes}</div>}
                  </div>
                  <RoleBadge s={st} />
                </div>
                {ri.length > 0 && (
                  <div>
                    {ri.map(i => {
                      const l = listing(i.listingId)
                      return (
                        <div key={i.id} className="cr-inv">
                          <span className="grow truncate"><b>{i.name}</b> <span className="muted">· {i.updated}</span></span>
                          <InviteBadge state={i.state} />
                          {(i.state === 'sent' || i.state === 'viewed') && (
                            <>
                              {l && !l.claimed && <button className="btn btn-ghost btn-icon btn-sm" title="Copy personal invitation link" aria-label="Copy link" onClick={() => { void navigator.clipboard?.writeText(i.link).catch(() => undefined); toast(<>Copied {i.link}</>) }}><Copy /></button>}
                              <button className="btn btn-ghost btn-sm" onClick={() => { withdrawInvite(i.id); toast(<>Withdrew the invitation to <b>{i.name}</b></>) }}>Withdraw</button>
                            </>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
                <div className="row wrap">
                  {st !== 'filled' && <button className="btn btn-sm btn-primary" onClick={() => find(r)}><Search />Find {r.skill.toLowerCase()}</button>}
                  {ri.length === 0 && <button className="btn btn-sm btn-ghost" onClick={() => { removeRole(p.id, r.id); toast(<>Removed the {r.skill} role</>) }}><Trash />Remove</button>}
                </div>
              </div>
            )
          })}
        </div>
        <form className="card card-pad row wrap" style={{ padding: 14 }} onSubmit={(e: FormEvent) => { e.preventDefault(); addRole(p.id, skill, count, notes || undefined); setNotes(''); toast(<>Added a <b>{skill}</b> role</>) }}>
          <span className="small strong">Add a role</span>
          <select className="select" style={{ width: 'auto', height: 34 }} value={skill} onChange={e => setSkill(e.target.value)} aria-label="Skill">
            {CATEGORIES.map(c => <optgroup key={c.id} label={c.name}>{c.skills.map(s => <option key={s.name}>{s.name}</option>)}</optgroup>)}
          </select>
          <input className="input" type="number" min={1} max={9} style={{ width: 70, height: 34 }} value={count} onChange={e => setCount(Math.max(1, Number(e.target.value)))} aria-label="Number needed" />
          <input className="input grow" style={{ height: 34, minWidth: 160 }} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Notes (optional)" />
          <button className="btn btn-sm btn-primary"><Plus />Add</button>
        </form>
      </div>
      <div className="col gap-16">
        <Card title="Invitations">
          <div className="list">
            {(['sent', 'viewed', 'accepted', 'declined', 'expired', 'withdrawn'] as const).map(s => (
              <div key={s} className="list-item small"><span className="grow"><InviteBadge state={s} /></span><b>{tally(s)}</b></div>
            ))}
          </div>
          <Link to="/app/creator/invitations" className="btn btn-sm btn-block mt-12">All invitations</Link>
        </Card>
        <Card title="Members">
          <div className="col" style={{ gap: 10 }}>
            {p.members.map(m => (
              <div key={m.id} className="row">
                <Avatar name={m.name} color={m.color} size={28} />
                <span className="grow small"><b>{m.name}</b><span className="muted xs" style={{ display: 'block' }}>{m.roleId ? p.roles.find(r => r.id === m.roleId)?.skill ?? 'Member' : m.permission === 'owner' ? 'Owner' : 'Member'}</span></span>
                <Badge tone="outline">{m.permission}</Badge>
              </div>
            ))}
          </div>
        </Card>
        <PhaseNote phase="P2">Coming next: AI suggests the roles a project needs from its brief, and a shared space keeps the work. <Link to="/app/creator/space" style={{ fontWeight: 600 }}>Preview</Link></PhaseNote>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ team and permissions (FR-P6, FR-P14) */

function Team({ p }: { p: ProjectT }) {
  const { setPermission, removeMember } = useSkill()
  const { toast } = useStore()
  const [remove, setRemove] = useState<string | null>(null)
  const who = p.members.find(m => m.id === remove)
  return (
    <div className="grid g-main">
      <Card title="Members" pad={false}>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Member</th><th>Role</th><th>Permission</th><th>Joined</th><th /></tr></thead>
            <tbody>
              {p.members.map(m => (
                <tr key={m.id}>
                  <td><div className="row"><Avatar name={m.name} color={m.color} size={30} /><span className="strong small">{m.name}{m.name === CREATOR.name && <span className="muted"> (you)</span>}</span></div></td>
                  <td className="small">{m.roleId ? p.roles.find(r => r.id === m.roleId)?.skill : '—'}</td>
                  <td>
                    {m.permission === 'owner' ? <Badge tone="role">Owner</Badge> : (
                      <select className="select" style={{ height: 30, width: 'auto', fontSize: 12.5 }} value={m.permission} aria-label={`Permission for ${m.name}`}
                        onChange={e => { setPermission(p.id, m.id, e.target.value as Permission); toast(<>{m.name} is now a <b>{e.target.value}</b></>) }}>
                        <option value="contributor">Contributor</option><option value="viewer">Viewer</option>
                      </select>
                    )}
                  </td>
                  <td className="small muted">{m.joined}</td>
                  <td>{m.permission !== 'owner' && <button className="btn btn-ghost btn-sm" onClick={() => setRemove(m.id)}><UserMinus />Remove</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Card title="Who can do what">
        <div className="col gap-12 small">
          <div><Badge tone="role">Owner</Badge><div className="muted mt-4">Manages the brief, roles, members and permissions.</div></div>
          <div><Badge tone="outline">Contributor</Badge><div className="muted mt-4">Takes part in discussion and tasks.</div></div>
          <div><Badge tone="outline">Viewer</Badge><div className="muted mt-4">Reads everything, changes nothing.</div></div>
          <div className="xs muted">Add people by inviting them to a role from search or a shortlist. Permissions are per project.</div>
        </div>
      </Card>
      <Modal open={!!who} onClose={() => setRemove(null)} title={`Remove ${who?.name}?`} subtitle="They lose access to this project at once."
        footer={<><button className="btn" onClick={() => setRemove(null)}>Cancel</button><button className="btn btn-danger" onClick={() => { if (who) { removeMember(p.id, who.id); toast(<><b>{who.name}</b> was removed and lost access</>) } setRemove(null) }}><UserMinus />Remove</button></>}>
        <p className="small muted">Their messages and completed tasks stay in the project record. Their role reopens if no one else fills it.</p>
      </Modal>
    </div>
  )
}

/* ------------------------------------------------------------------ discussion with mentions (FR-P7) */

function renderBody(body: string, names: string[]): ReactNode[] {
  if (!names.length) return [body]
  const re = new RegExp(`(@(?:${names.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')}))`, 'g')
  return body.split(re).map((part, i) => part.startsWith('@') && names.includes(part.slice(1)) ? <span key={i} className="cr-mention">{part}</span> : part)
}

function Discussion({ p }: { p: ProjectT }) {
  const { postMessage } = useSkill()
  const { toast } = useStore()
  const [text, setText] = useState('')
  const names = p.members.map(m => m.name)
  const token = text.split(/\s/).pop() ?? ''
  const matches = token.startsWith('@') ? names.filter(n => n !== CREATOR.name && n.toLowerCase().startsWith(token.slice(1).toLowerCase())) : []
  const post = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    postMessage(p.id, CREATOR.name, text.trim(), '#db2777')
    const mentioned = names.filter(n => text.includes(`@${n}`))
    toast(mentioned.length ? <>Posted. Notified {mentioned.join(', ')}.</> : 'Posted to the project discussion')
    setText('')
  }
  return (
    <Card title="Discussion" actions={<span className="xs muted">Type @ to mention a member</span>}>
      {p.messages.length === 0 && <p className="small muted">No messages yet. Say hello to the team.</p>}
      {p.messages.map(m => (
        <div key={m.id} className="cr-msg">
          <Avatar name={m.author} color={m.color} size={32} />
          <div className="grow">
            <div className="row"><span className="small strong">{m.author}</span><span className="xs muted">{m.time}</span></div>
            <div className="body">{renderBody(m.body, names)}</div>
          </div>
        </div>
      ))}
      <form onSubmit={post} className="mt-12">
        <textarea className="textarea" value={text} onChange={e => setText(e.target.value)} placeholder="Write to the team…" aria-label="Message" />
        {matches.length > 0 && (
          <div className="cr-mentions">
            <span className="xs muted row" style={{ gap: 4 }}><AtSign width={12} />Mention</span>
            {matches.map(n => <button key={n} type="button" className="chip" style={{ height: 26 }} onClick={() => setText(t => t.slice(0, t.length - token.length) + `@${n} `)}>{n}</button>)}
          </div>
        )}
        <div className="row between mt-8"><span className="xs muted">Members are notified in the app and by email, unless they muted the project.</span><button className="btn btn-primary btn-sm" disabled={!text.trim()}><Send />Post</button></div>
      </form>
    </Card>
  )
}

/* ------------------------------------------------------------------ tasks (FR-P8) */

function Tasks({ p }: { p: ProjectT }) {
  const { addTask, setTaskStatus } = useSkill()
  const { toast } = useStore()
  const [who, setWho] = useState('all')
  const [st, setSt] = useState('all')
  const [title, setTitle] = useState('')
  const [assignee, setAssignee] = useState('')
  const [due, setDue] = useState('')
  const rows = useMemo(() => p.tasks.filter(t => (who === 'all' || (who === 'none' ? !t.assignee : t.assignee === who)) && (st === 'all' || t.status === st)), [p.tasks, who, st])
  return (
    <Card title="Tasks" actions={
      <div className="row">
        <select className="select" style={{ height: 30, width: 'auto', fontSize: 12.5 }} value={who} onChange={e => setWho(e.target.value)} aria-label="Filter by assignee">
          <option value="all">Everyone</option><option value="none">Unassigned</option>{p.members.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
        </select>
        <select className="select" style={{ height: 30, width: 'auto', fontSize: 12.5 }} value={st} onChange={e => setSt(e.target.value)} aria-label="Filter by status">
          <option value="all">Any status</option><option>To do</option><option>In progress</option><option>Done</option>
        </select>
      </div>} pad={false}>
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Task</th><th>Assignee</th><th>Due</th><th>Status</th></tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={4} className="small muted" style={{ textAlign: 'center', padding: 24 }}>No tasks match these filters.</td></tr>}
            {rows.map(t => (
              <tr key={t.id}>
                <td className="small strong" style={{ textDecoration: t.status === 'Done' ? 'line-through' : undefined, color: t.status === 'Done' ? 'var(--muted-2)' : undefined }}>{t.title}</td>
                <td className="small">{t.assignee ?? <span className="muted">Unassigned</span>}</td>
                <td className="small">{t.due}</td>
                <td>
                  <select className="select" style={{ height: 30, width: 'auto', fontSize: 12.5 }} value={t.status} aria-label={`Status of ${t.title}`} onChange={e => setTaskStatus(p.id, t.id, e.target.value as Task['status'])}>
                    <option>To do</option><option>In progress</option><option>Done</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <form className="card-foot row wrap" onSubmit={(e: FormEvent) => {
        e.preventDefault(); if (!title.trim()) return
        addTask(p.id, { title: title.trim(), assignee: assignee || undefined, due: due || 'No date', status: 'To do' })
        toast(<>Task added{assignee ? <> and assigned to <b>{assignee}</b></> : ''}</>); setTitle(''); setDue('')
      }}>
        <input className="input grow" style={{ height: 34, minWidth: 180 }} placeholder="New task" value={title} onChange={e => setTitle(e.target.value)} aria-label="Task title" />
        <select className="select" style={{ height: 34, width: 'auto' }} value={assignee} onChange={e => setAssignee(e.target.value)} aria-label="Assignee">
          <option value="">Unassigned</option>{p.members.map(m => <option key={m.id} value={m.name}>{m.name}</option>)}
        </select>
        <input className="input" style={{ height: 34, width: 120 }} placeholder="Due, e.g. 20 Dec" value={due} onChange={e => setDue(e.target.value)} aria-label="Due date" />
        <button className="btn btn-sm btn-primary" disabled={!title.trim()}><Plus />Add task</button>
      </form>
    </Card>
  )
}

/* ------------------------------------------------------------------ links panel until Phase 2 storage (FR-P9) */

function Links({ p }: { p: ProjectT }) {
  const { addLink } = useSkill()
  const { toast } = useStore()
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  return (
    <Card title="Links" actions={<span className="xs muted">Files held elsewhere, until shared space arrives</span>}>
      {p.links.length === 0 ? <p className="small muted">No links yet.</p> : (
        <div className="list">
          {p.links.map(k => (
            <div key={k.id} className="list-item">
              <span className="cr-file-ico" style={{ background: 'var(--role-soft)', color: 'var(--role)' }}><Link2 /></span>
              <div className="grow"><div className="small strong">{k.title}</div><div className="xs muted">{k.url} · added by {k.owner}</div></div>
              <button className="btn btn-sm btn-ghost" onClick={() => toast(<>Opening {k.url} in a new tab</>)}><ExternalLink />Open</button>
            </div>
          ))}
        </div>
      )}
      <form className="row wrap mt-12" onSubmit={(e: FormEvent) => { e.preventDefault(); if (!title.trim() || !url.trim()) return; addLink(p.id, title.trim(), url.trim(), CREATOR.name); toast('Link added'); setTitle(''); setUrl('') }}>
        <input className="input" style={{ height: 34, flex: '1 1 160px' }} placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} aria-label="Link title" />
        <input className="input" style={{ height: 34, flex: '2 1 220px' }} placeholder="drive.example/…" value={url} onChange={e => setUrl(e.target.value)} aria-label="Link address" />
        <button className="btn btn-sm btn-primary" disabled={!title.trim() || !url.trim()}><Plus />Add link</button>
      </form>
    </Card>
  )
}

/* ------------------------------------------------------------------ edit basics */

function EditProject({ p, onClose }: { p: ProjectT; onClose: () => void }) {
  const { updateProject } = useSkill()
  const { toast } = useStore()
  const [title, setTitle] = useState(p.title)
  const [brief, setBrief] = useState(p.brief)
  const [location, setLocation] = useState(p.location)
  const [start, setStart] = useState(p.start)
  const [end, setEnd] = useState(p.end)
  return (
    <Modal open onClose={onClose} wide title="Edit project"
      footer={<><button className="btn" onClick={onClose}><X />Cancel</button><button className="btn btn-primary" disabled={!title.trim()} onClick={() => { updateProject(p.id, { title: title.trim(), brief, location, start, end }); toast('Project updated'); onClose() }}>Save</button></>}>
      <div className="col gap-12">
        <div><label className="label">Title</label><input className="input" value={title} onChange={e => setTitle(e.target.value)} /></div>
        <div><label className="label">Brief</label><textarea className="textarea" value={brief} onChange={e => setBrief(e.target.value)} /></div>
        <div className="grid g-3" style={{ gap: 10 }}>
          <div><label className="label">Location</label><input className="input" value={location} onChange={e => setLocation(e.target.value)} /></div>
          <div><label className="label">Start</label><input className="input" value={start} onChange={e => setStart(e.target.value)} /></div>
          <div><label className="label">End</label><input className="input" value={end} onChange={e => setEnd(e.target.value)} /></div>
        </div>
      </div>
    </Modal>
  )
}
