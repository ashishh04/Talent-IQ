import { ReactNode, useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Activity, CalendarDays, FolderKanban, Link2, ListChecks, LogOut, MapPin, MessagesSquare, Plus, Send, Users } from 'lucide-react'
import { Avatar, Badge, Callout, Card, EmptyState, Modal, PageHeader, Tabs } from '../../components/ui'
import { roleStatus } from '../../data/skilliq'
import type { Project, Task } from '../../data/skilliq'
import { useStore } from '../../store'
import { BASE, ME, ME_COLOR, MY_ID, Req, useMe } from './shared'

type Tab = 'overview' | 'discussion' | 'tasks' | 'links' | 'activity'
const STATUS_TONE = { filled: 'ok', invited: 'info', open: 'warn' } as const
const TASK_TONE = { 'To do': 'neutral', 'In progress': 'info', Done: 'ok' } as const

/** Highlights @mentions in a message body (FR-P7). */
function withMentions(body: string, names: string[]): ReactNode[] {
  const out: ReactNode[] = []
  let rest = body
  let k = 0
  while (rest.length) {
    const hit = names.map(n => ({ n, i: rest.indexOf(`@${n}`) })).filter(x => x.i >= 0).sort((a, b) => a.i - b.i)[0]
    if (!hit) { out.push(rest); break }
    if (hit.i > 0) out.push(rest.slice(0, hit.i))
    out.push(<span key={k++} className={'pv-mention' + (hit.n === ME ? ' me' : '')}>@{hit.n}</span>)
    rest = rest.slice(hit.i + hit.n.length + 1)
  }
  return out
}

export default function Projects() {
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const { myProjects, myInvites, invites, me } = useMe()
  const accepted = myInvites.filter(i => i.state === 'accepted' && !myProjects.some(p => p.id === i.projectId))
  const selId = params.get('p') ?? myProjects[0]?.id
  const sel = myProjects.find(p => p.id === selId) ?? myProjects[0]

  return (
    <>
      <PageHeader eyebrow="SkillIQ · Provider" title="Projects"
        subtitle="Projects you joined. As a contributor you take part in discussion, tasks and links. Only the owner changes members and roles." />

      {myProjects.length === 0 && accepted.length === 0 && (
        <Card><EmptyState icon={<FolderKanban />} title="No projects yet"
          action={<button className="btn btn-primary" onClick={() => nav(`${BASE}/invitations`)}>See invitations</button>}>
          {me.claimed ? 'Accept an invitation to join a project team.' : 'Claim your listing, then accept an invitation to join a project team.'}
        </EmptyState></Card>
      )}

      {(myProjects.length > 0 || accepted.length > 0) && (
        <div className="pv-proj-tabs mb-16">
          {myProjects.map(p => (
            <button key={p.id} className={'pv-proj-pill' + (sel?.id === p.id ? ' on' : '')} onClick={() => setParams({ p: p.id })}>
              <span className="pv-cover" style={{ background: p.cover }} />
              <span><span className="strong small" style={{ display: 'block' }}>{p.title}</span><span className="xs muted">{p.owner} · {p.status}</span></span>
            </button>
          ))}
          {accepted.map(i => (
            <div key={i.id} className="pv-proj-pill ext" title="The owner manages this project outside your current workspace">
              <span className="pv-cover" style={{ background: 'linear-gradient(135deg,#b45309,#f59e0b)' }} />
              <span><span className="strong small" style={{ display: 'block' }}>{i.projectTitle}</span><span className="xs muted">{i.ownerName} · joined, workspace opening soon</span></span>
            </div>
          ))}
        </div>
      )}

      {sel && <ProjectView key={sel.id} p={sel} invites={invites} />}
    </>
  )
}

function ProjectView({ p, invites }: { p: Project; invites: ReturnType<typeof useMe>['invites'] }) {
  const nav = useNavigate()
  const { postMessage, addTask, setTaskStatus, addLink, removeMember } = useMe()
  const { toast } = useStore()
  const [tab, setTab] = useState<Tab>('overview')
  const [msg, setMsg] = useState('')
  const [taskTitle, setTaskTitle] = useState('')
  const [taskDue, setTaskDue] = useState('20 Dec')
  const [linkTitle, setLinkTitle] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [leaving, setLeaving] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const meMember = p.members.find(m => m.listingId === MY_ID)
  const myRole = p.roles.find(r => r.id === meMember?.roleId)
  const names = p.members.map(m => m.name)

  useEffect(() => { if (tab === 'discussion') end.current?.scrollIntoView({ block: 'nearest' }) }, [tab, p.messages.length])

  const send = () => {
    if (!msg.trim()) return
    postMessage(p.id, ME, msg.trim(), ME_COLOR)
    setMsg('')
  }
  const mine = (t: Task) => t.assignee === ME

  return (
    <div className="grid g-main">
      <div>
        <div className="card pv-proj-head">
          <div className="pv-proj-banner" style={{ background: p.cover }} />
          <div className="card-pad">
            <div className="row between wrap">
              <div>
                <h2 style={{ fontSize: 20 }}>{p.title}</h2>
                <div className="xs muted mt-4 row wrap" style={{ gap: 12 }}>
                  <span className="row gap-4"><MapPin width={12} />{p.location}</span>
                  <span className="row gap-4"><CalendarDays width={12} />{p.start} to {p.end}</span>
                  <span className="row gap-4"><Users width={12} />{p.members.length} members</span>
                </div>
              </div>
              <div className="row">
                <Badge tone="role">You: {myRole?.skill ?? 'member'} · {meMember?.permission}</Badge>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16">
          <Tabs value={tab} onChange={setTab} tabs={[
            { value: 'overview', label: 'Overview', icon: <FolderKanban width={14} /> },
            { value: 'discussion', label: 'Discussion', icon: <MessagesSquare width={14} />, count: p.messages.length },
            { value: 'tasks', label: 'Tasks', icon: <ListChecks width={14} />, count: p.tasks.filter(t => t.status !== 'Done').length },
            { value: 'links', label: 'Links', icon: <Link2 width={14} />, count: p.links.length },
            { value: 'activity', label: 'Activity', icon: <Activity width={14} /> },
          ]} />
        </div>

        {tab === 'overview' && (
          <div className="col" style={{ gap: 16 }}>
            <Card title="Brief"><p className="small" style={{ lineHeight: 1.6 }}>{p.brief}</p></Card>
            <Card title="Roles" actions={<span className="xs muted">{p.roles.filter(r => roleStatus(r, invites) !== 'filled').length} still open</span>}>
              <div className="list">
                {p.roles.map(r => {
                  const st = roleStatus(r, invites)
                  const holder = p.members.find(m => m.roleId === r.id)
                  return (
                    <div key={r.id} className="list-item">
                      <div className="grow">
                        <div className="small strong">{r.skill}{r.id === meMember?.roleId && <span className="muted"> · you</span>}</div>
                        {r.notes && <div className="xs muted">{r.notes}</div>}
                      </div>
                      {holder && <span className="xs muted">{holder.name}</span>}
                      <Badge tone={STATUS_TONE[st]}>{st[0].toUpperCase() + st.slice(1)}</Badge>
                    </div>
                  )
                })}
              </div>
            </Card>
          </div>
        )}

        {tab === 'discussion' && (
          <Card pad={false}>
            <div className="pv-thread">
              {p.messages.length === 0 && <div className="small muted center" style={{ padding: 20 }}>No messages yet. Say hello to the team.</div>}
              {p.messages.map(m => (
                <div key={m.id} className={'pv-msg' + (m.author === ME ? ' me' : '')}>
                  <Avatar name={m.author} color={m.color} size={30} />
                  <div className="grow">
                    <div className="row" style={{ gap: 6 }}><span className="small strong">{m.author}</span><span className="xs muted">{m.time}</span></div>
                    <div className="small mt-4" style={{ lineHeight: 1.5 }}>{withMentions(m.body, names)}</div>
                  </div>
                </div>
              ))}
              <div ref={end} />
            </div>
            <div className="pv-compose">
              <input className="input" placeholder="Write to the team. Type @ and a name to mention someone." value={msg}
                onChange={e => setMsg(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send() }} aria-label="Message" />
              <button className="btn btn-primary" onClick={send} disabled={!msg.trim()}><Send />Send</button>
            </div>
            <div className="row wrap xs muted" style={{ padding: '0 16px 12px', gap: 6 }}>
              Mention:
              {names.filter(n => n !== ME).map(n => <button key={n} className="chip" style={{ height: 24 }} onClick={() => setMsg(v => `${v}${v && !v.endsWith(' ') ? ' ' : ''}@${n} `)}>@{n}</button>)}
            </div>
          </Card>
        )}

        {tab === 'tasks' && (
          <Card title="Tasks" actions={<span className="xs muted">You can update tasks assigned to you</span>}>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Task</th><th>Assignee</th><th>Due</th><th>Status</th></tr></thead>
                <tbody>
                  {p.tasks.map(t => (
                    <tr key={t.id}>
                      <td className="small strong">{t.title}</td>
                      <td className="small">{t.assignee ?? <span className="muted">Unassigned</span>}</td>
                      <td className="small num">{t.due}</td>
                      <td>
                        {mine(t) ? (
                          <select className="select pv-status" value={t.status} onChange={e => { setTaskStatus(p.id, t.id, e.target.value as Task['status']); toast(`“${t.title}” is now ${e.target.value.toLowerCase()}`) }} aria-label={`Status of ${t.title}`}>
                            {(['To do', 'In progress', 'Done'] as const).map(s => <option key={s}>{s}</option>)}
                          </select>
                        ) : <Badge tone={TASK_TONE[t.status]}>{t.status}</Badge>}
                      </td>
                    </tr>
                  ))}
                  {p.tasks.length === 0 && <tr><td colSpan={4} className="small muted">No tasks yet.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="divider" />
            <div className="small strong mb-8">Add a task for yourself</div>
            <div className="row wrap">
              <input className="input grow" placeholder="For example: first draft of the theme, 45 seconds" value={taskTitle} onChange={e => setTaskTitle(e.target.value)} aria-label="Task title" />
              <select className="select" style={{ width: 120 }} value={taskDue} onChange={e => setTaskDue(e.target.value)} aria-label="Due date">
                {['18 Dec', '20 Dec', '23 Dec', '27 Dec', '3 Jan', '10 Jan'].map(d => <option key={d}>{d}</option>)}
              </select>
              <button className="btn" disabled={!taskTitle.trim()} onClick={() => { addTask(p.id, { title: taskTitle.trim(), assignee: ME, due: taskDue, status: 'To do' }); setTaskTitle(''); toast('Task added') }}><Plus />Add</button>
            </div>
          </Card>
        )}

        {tab === 'links' && (
          <Card title="Links" actions={<span className="xs muted">Files held elsewhere until shared space arrives <Req id="FR-P9" /></span>}>
            <div className="list">
              {p.links.map(l => (
                <div key={l.id} className="list-item">
                  <Link2 width={16} color="var(--muted-2)" />
                  <div className="grow"><div className="small strong">{l.title}</div><div className="xs muted">{l.url} · added by {l.owner}</div></div>
                </div>
              ))}
              {p.links.length === 0 && <div className="small muted">No links yet.</div>}
            </div>
            <div className="divider" />
            <div className="row wrap">
              <input className="input" style={{ flex: '1 1 160px' }} placeholder="Title, e.g. Theme demo v1" value={linkTitle} onChange={e => setLinkTitle(e.target.value)} aria-label="Link title" />
              <input className="input" style={{ flex: '1 1 200px' }} placeholder="drive.example/…" value={linkUrl} onChange={e => setLinkUrl(e.target.value)} aria-label="Link address" />
              <button className="btn" disabled={!linkTitle.trim() || !linkUrl.trim()} onClick={() => { addLink(p.id, linkTitle.trim(), linkUrl.trim(), ME); setLinkTitle(''); setLinkUrl(''); toast('Link added') }}><Plus />Add link</button>
            </div>
          </Card>
        )}

        {tab === 'activity' && (
          <Card title="Activity" actions={<span className="xs muted">In time order. Entries cannot be edited.</span>}>
            <div className="tl">
              {[...p.activity].reverse().map((a, i) => (
                <div key={a.id} className={'tl-item' + (i === 0 ? ' now' : ' done')}>
                  <span className="tl-dot" />
                  <div className="small">{a.text}</div>
                  <div className="xs muted">{a.time}</div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      <div className="col" style={{ gap: 16 }}>
        <Card title="Team">
          <div className="list">
            {p.members.map(m => (
              <div key={m.id} className="list-item" style={{ padding: '8px 0' }}>
                <Avatar name={m.name} color={m.color} size={30} />
                <div className="grow">
                  <div className="small strong">{m.name}{m.listingId === MY_ID && <span className="muted"> (you)</span>}</div>
                  <div className="xs muted">{p.roles.find(r => r.id === m.roleId)?.skill ?? (m.permission === 'owner' ? 'Project owner' : 'Viewer')} · joined {m.joined}</div>
                </div>
                <Badge tone={m.permission === 'owner' ? 'dark' : m.permission === 'contributor' ? 'role' : 'neutral'}>{m.permission}</Badge>
              </div>
            ))}
          </div>
        </Card>
        <Callout tone="info">Messages in this project are only visible to its members. Payments and contracts happen outside SkillIQ.</Callout>
        <Card title="Leave project">
          <p className="small muted">You lose access to the discussion, tasks and links at once. The owner sees that you left.</p>
          <button className="btn btn-sm mt-12" onClick={() => setLeaving(true)}><LogOut />Leave {p.title}</button>
        </Card>
      </div>

      <Modal open={leaving} onClose={() => setLeaving(false)} title={`Leave ${p.title}?`} subtitle="You lose access at once. To come back, the owner must invite you again."
        footer={<>
          <button className="btn" onClick={() => setLeaving(false)}>Stay</button>
          <button className="btn btn-danger" onClick={() => {
            if (meMember) removeMember(p.id, meMember.id)
            setLeaving(false)
            toast(`You left ${p.title}`)
            nav(`${BASE}/projects`)
          }}><LogOut />Leave project</button>
        </>}>
        <p className="small">The owner sees that you left the {myRole?.skill.toLowerCase() ?? 'member'} role and can invite someone else.</p>
      </Modal>
    </div>
  )
}
