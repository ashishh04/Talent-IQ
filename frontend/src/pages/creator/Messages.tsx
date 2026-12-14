import { FormEvent, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { FolderKanban, Lock, MessagesSquare, Send } from 'lucide-react'
import { Avatar, Badge, EmptyState, PageHeader } from '../../components/ui'
import { CREATOR } from '../../data/skilliq'
import { useSkill } from '../../skillStore'
import { useStore } from '../../store'

interface DM { me: boolean; text: string; time: string }
const SEED_DMS: Record<string, DM[]> = {
  'Ravi Kulkarni': [
    { me: false, text: 'Do you want the teaser at 30 or 45 seconds?', time: '10 Dec, 16:02' },
    { me: true, text: '30 for reels, 45 for YouTube. Can you cut both?', time: '10 Dec, 16:20' },
    { me: false, text: 'Yes, both by the 22nd.', time: '10 Dec, 16:24' },
  ],
  'Zoya Siddiqui': [{ me: false, text: 'Drone permit for VV Puram needs 5 working days. Applying tomorrow.', time: '12 Dec, 09:41' }],
  'Kavya Reddy': [{ me: false, text: 'Shall I draft captions for the festive reels too?', time: '12 Dec, 10:25' }],
}

type Thread = { key: string; kind: 'project' | 'direct'; title: string; sub: string; color: string; projectId?: string }

/** Direct and project threads (FR-C8). Messaging opens once both people are members. */
export default function Messages() {
  const { projects, shortlists, listing, postMessage } = useSkill()
  const { toast } = useStore()
  const [dms, setDms] = useState(SEED_DMS)
  const [text, setText] = useState('')

  const threads = useMemo<Thread[]>(() => {
    const proj = projects.filter(p => p.status !== 'Archived').map(p => ({ key: `p:${p.id}`, kind: 'project' as const, title: p.title, sub: `${p.members.length} members · project thread`, color: '#db2777', projectId: p.id }))
    const people = new Map<string, string>()
    projects.forEach(p => p.members.forEach(m => { if (m.name !== CREATOR.name && m.permission !== 'viewer') people.set(m.name, m.color) }))
    const direct = [...people].map(([name, color]) => ({ key: `d:${name}`, kind: 'direct' as const, title: name, sub: dms[name]?.slice(-1)[0]?.text ?? 'Say hello', color }))
    return [...proj, ...direct]
  }, [projects, dms])

  const [cur, setCur] = useState<string>(threads[0]?.key ?? '')
  const t = threads.find(x => x.key === cur) ?? threads[0]
  const project = t?.projectId ? projects.find(p => p.id === t.projectId) : undefined
  const memberNames = new Set(projects.flatMap(p => p.members.map(m => m.name)))
  const notYet = [...new Set(shortlists.flatMap(s => s.items.map(i => i.listingId)))].map(id => listing(id)).filter(l => l && !l.claimed && !memberNames.has(l.name)).slice(0, 4)

  const send = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim() || !t) return
    if (t.kind === 'project' && project) postMessage(project.id, CREATOR.name, text.trim(), '#db2777')
    else setDms(d => ({ ...d, [t.title]: [...(d[t.title] ?? []), { me: true, text: text.trim(), time: 'Just now' }] }))
    setText('')
    toast(t.kind === 'project' ? 'Posted to the project thread' : <>Sent to <b>{t.title}</b></>)
  }

  return (
    <div>
      <PageHeader title="Messages" subtitle="Talk to people who have joined SkillIQ, one to one or in a project thread." />
      {!t ? <EmptyState icon={<MessagesSquare />} title="No conversations yet">Invite someone to a project to start talking.</EmptyState> : (
        <div className="card cr-msgs" style={{ overflow: 'hidden' }}>
          <div className="cr-threads">
            {threads.map(x => (
              <button key={x.key} className={'cr-thread' + (x.key === t.key ? ' on' : '')} onClick={() => setCur(x.key)}>
                {x.kind === 'project' ? <span className="cr-thread-ico" style={{ background: x.color }}><FolderKanban /></span> : <Avatar name={x.title} color={x.color} size={34} />}
                <span className="grow" style={{ minWidth: 0 }}>
                  <span className="small strong truncate" style={{ display: 'block' }}>{x.title}</span>
                  <span className="xs muted truncate" style={{ display: 'block' }}>{x.sub}</span>
                </span>
              </button>
            ))}
            {notYet.length > 0 && (
              <div style={{ padding: '12px 14px' }}>
                <div className="xs strong muted mb-8">NOT ON SKILLIQ YET</div>
                {notYet.map(l => l && (
                  <div key={l.id} className="row xs muted" style={{ padding: '4px 0' }}>
                    <Lock width={12} /><span className="grow truncate">{l.name}</span>
                    <Link to={`/app/creator/listing/${l.id}`} style={{ color: 'var(--role)', fontWeight: 600 }}>Contact route</Link>
                  </div>
                ))}
                <div className="xs muted mt-8">Reach them through their own page or send a project invitation. Messaging opens once they join.</div>
              </div>
            )}
          </div>
          <div className="cr-convo">
            <div className="card-head">
              <h3 className="row">{t.title}{t.kind === 'project' && <Badge tone="role">Project thread</Badge>}</h3>
              {t.kind === 'project' && project && <Link to={`/app/creator/projects/${project.id}`} className="btn btn-sm">Open project</Link>}
            </div>
            <div className="chat">
              {t.kind === 'project' && project
                ? project.messages.map(m => (
                  <div key={m.id} className={'bubble ' + (m.author === CREATOR.name ? 'me' : 'ai')}>
                    {m.author !== CREATOR.name && <div className="xs strong" style={{ color: m.color, marginBottom: 2 }}>{m.author}</div>}
                    {m.body}
                    <div className="xs" style={{ opacity: .7, marginTop: 4 }}>{m.time}</div>
                  </div>
                ))
                : (dms[t.title] ?? []).map((m, i) => (
                  <div key={i} className={'bubble ' + (m.me ? 'me' : 'ai')}>{m.text}<div className="xs" style={{ opacity: .7, marginTop: 4 }}>{m.time}</div></div>
                ))}
            </div>
            <form className="row" style={{ padding: 12, borderTop: '1px solid var(--line)' }} onSubmit={send}>
              <input className="input" value={text} onChange={e => setText(e.target.value)} placeholder={`Message ${t.title}`} aria-label="Message" />
              <button className="btn btn-primary" disabled={!text.trim()}><Send />Send</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
