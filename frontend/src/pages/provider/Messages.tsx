import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FolderKanban, Lock, MessagesSquare, Send } from 'lucide-react'
import { Avatar, Card, EmptyState, PageHeader } from '../../components/ui'
import { usePv } from './state'
import { BASE, ClaimGate, ME, ME_COLOR, MY_ID, Req, useMe } from './shared'

type Thread = { kind: 'project'; id: string } | { kind: 'direct'; id: string }

const REPLY: Record<string, string> = {
  'Ishita Rao': 'Thanks Kabir! I will share the episode list and a reference track tonight.',
  'Ravi Kulkarni': 'Sounds good. I will leave a 10-second gap at the top of the teaser for the theme.',
  'Zoya Siddiqui': 'Great. I can send you ambient sound from the market scout on Saturday.',
}

export default function Messages() {
  const nav = useNavigate()
  const { me, myProjects, myInvites, postMessage } = useMe()
  const { dms, sendDm, receiveDm } = usePv()
  const [sel, setSel] = useState<Thread | null>(null)
  const [text, setText] = useState('')
  const end = useRef<HTMLDivElement>(null)

  // People Kabir can message: members of his projects and members who invited him. Both must be members (FR-C8).
  const contacts = [...new Set([
    ...myProjects.flatMap(p => p.members.filter(m => m.listingId !== MY_ID && m.permission !== 'viewer').map(m => m.name)),
    ...myInvites.filter(i => i.state !== 'expired' && i.state !== 'withdrawn').map(i => i.ownerName),
  ])]
  const current = sel ?? (myProjects[0] ? { kind: 'project' as const, id: myProjects[0].id } : contacts[0] ? { kind: 'direct' as const, id: contacts[0] } : null)
  const project = current?.kind === 'project' ? myProjects.find(p => p.id === current.id) : undefined
  const msgs = current?.kind === 'project'
    ? (project?.messages ?? []).map(m => ({ id: m.id, me: m.author === ME, who: m.author, color: m.color, body: m.body, time: m.time }))
    : (dms[current?.id ?? ''] ?? []).map(m => ({ id: m.id, me: m.me, who: m.me ? ME : current!.id, color: m.me ? ME_COLOR : '#db2777', body: m.body, time: m.time }))

  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [msgs.length, current?.id])

  const send = () => {
    if (!text.trim() || !current) return
    if (current.kind === 'project') postMessage(current.id, ME, text.trim(), ME_COLOR)
    else {
      sendDm(current.id, text.trim())
      const who = current.id
      if (REPLY[who]) setTimeout(() => receiveDm(who, REPLY[who]), 1500)
    }
    setText('')
  }

  return (
    <>
      <PageHeader eyebrow="SkillIQ · Provider" title="Messages"
        subtitle={<>Direct and project conversations. Messaging opens once both of you are members. <Req id="FR-C8" /></>} />

      {!me.claimed ? (
        <ClaimGate title="Messaging opens when you claim your listing">
          Creators can still reach you through your own contact route. Inside SkillIQ, both people must be members before they can message.
        </ClaimGate>
      ) : !current ? (
        <Card><EmptyState icon={<MessagesSquare />} title="No conversations yet"
          action={<button className="btn btn-primary" onClick={() => nav(`${BASE}/invitations`)}>See invitations</button>}>
          Join a project to talk to its team, or reply to a creator who invited you.
        </EmptyState></Card>
      ) : (
        <div className="pv-inbox card">
          <aside className="pv-inbox-list">
            {myProjects.length > 0 && <div className="pv-inbox-head">Projects</div>}
            {myProjects.map(p => (
              <button key={p.id} className={'pv-inbox-item' + (current.kind === 'project' && current.id === p.id ? ' on' : '')} onClick={() => setSel({ kind: 'project', id: p.id })}>
                <span className="pv-cover sm" style={{ background: p.cover }}><FolderKanban width={14} /></span>
                <span className="grow" style={{ minWidth: 0 }}>
                  <span className="small strong truncate" style={{ display: 'block' }}>{p.title}</span>
                  <span className="xs muted truncate" style={{ display: 'block' }}>{p.messages.at(-1)?.body ?? 'No messages yet'}</span>
                </span>
              </button>
            ))}
            <div className="pv-inbox-head">Direct</div>
            {contacts.map(c => (
              <button key={c} className={'pv-inbox-item' + (current.kind === 'direct' && current.id === c ? ' on' : '')} onClick={() => setSel({ kind: 'direct', id: c })}>
                <Avatar name={c} color={c === 'Ishita Rao' ? '#db2777' : '#0e7490'} size={30} />
                <span className="grow" style={{ minWidth: 0 }}>
                  <span className="small strong truncate" style={{ display: 'block' }}>{c}</span>
                  <span className="xs muted truncate" style={{ display: 'block' }}>{dms[c]?.at(-1)?.body ?? 'Start a conversation'}</span>
                </span>
              </button>
            ))}
          </aside>
          <section className="pv-inbox-main">
            <div className="pv-inbox-title">
              <div className="strong">{project ? project.title : current.id}</div>
              <div className="xs muted">{project ? `${project.members.length} members · visible only to the team` : 'Direct message · both of you are members'}</div>
            </div>
            <div className="pv-inbox-msgs">
              {msgs.length === 0 && <div className="small muted center" style={{ padding: 24 }}>No messages yet.</div>}
              {msgs.map(m => (
                <div key={m.id} className={'pv-bubble-row' + (m.me ? ' me' : '')}>
                  {!m.me && <Avatar name={m.who} color={m.color} size={26} />}
                  <div>
                    {!m.me && project && <div className="xs muted" style={{ marginBottom: 2 }}>{m.who}</div>}
                    <div className={'bubble ' + (m.me ? 'me' : 'ai')}>{m.body}</div>
                    <div className="xs muted" style={{ marginTop: 2, textAlign: m.me ? 'right' : 'left' }}>{m.time}</div>
                  </div>
                </div>
              ))}
              <div ref={end} />
            </div>
            <div className="pv-compose">
              <input className="input" value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send() }}
                placeholder={project ? `Message ${project.title}` : `Message ${current.id}`} aria-label="Message" />
              <button className="btn btn-primary" onClick={send} disabled={!text.trim()}><Send />Send</button>
            </div>
            <div className="xs muted row gap-4" style={{ padding: '0 16px 12px' }}><Lock width={12} />SkillIQ never asks for payment or bank details in messages. Report anyone who does.</div>
          </section>
        </div>
      )}
    </>
  )
}
