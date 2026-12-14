import { useMemo, useState } from 'react'
import { CalendarClock, ChartColumn, CircleCheck, Newspaper, Plug, Podcast, Send, Tv, Video, X } from 'lucide-react'
import { Badge, Card, PageHeader, ReleaseTag } from '../../components/ui'
import { CREATOR } from '../../data/skilliq'
import { useSkill } from '../../skillStore'
import { useStore } from '../../store'
import { PhaseNote } from './shared'

interface Channel { id: string; name: string; kind: string; icon: typeof Tv; connected: boolean; account: string }
const SEED_CHANNELS: Channel[] = [
  { id: 'yt', name: 'Video channel', kind: 'Long-form video', icon: Tv, connected: true, account: 'Monsoon Kitchen Diaries' },
  { id: 'sv', name: 'Short-video channel', kind: 'Reels and shorts', icon: Video, connected: false, account: '' },
  { id: 'pod', name: 'Podcast feed', kind: 'Audio episodes', icon: Podcast, connected: true, account: 'Bengaluru Bites' },
  { id: 'blog', name: 'Blog and newsletter', kind: 'Posts and email', icon: Newspaper, connected: true, account: 'monsoonkitchen.example' },
]
const WORKS = ['Teaser rough cut.mp4 (v2)', 'Episode 1 theme, draft.wav (v3)', 'Dosa stall hero.jpg']
interface Post { id: string; work: string; channels: string[]; when: string; status: 'Scheduled' | 'Published'; credits: number }

/** Phase 3 preview: publish finished work to the creator's own channels with credits for every contributor (BR-8.1 to BR-8.3). */
export default function Publish() {
  const { projects, invites } = useSkill()
  const { toast } = useStore()
  const [channels, setChannels] = useState(SEED_CHANNELS)
  const project = projects.find(p => p.id === 'p-monsoon') ?? projects[0]
  const credits = useMemo(() => project.members.filter(m => m.permission !== 'viewer').map(m => ({
    name: m.name, role: m.roleId ? project.roles.find(r => r.id === m.roleId)?.skill ?? 'Contributor' : 'Creator',
  })), [project])
  const composerAccepted = invites.some(i => i.projectId === project.id && i.roleSkill === 'Composer' && i.state === 'accepted')
  const [removed, setRemoved] = useState<string[]>([])
  const [work, setWork] = useState(WORKS[0])
  const [caption, setCaption] = useState('Episode 1 drops Friday. VV Puram after the rain, one tawa at a time.')
  const [pick, setPick] = useState<string[]>(['yt'])
  const [when, setWhen] = useState('2027-01-15T18:00')
  const [posts, setPosts] = useState<Post[]>([
    { id: 'po1', work: 'Season 1 trailer', channels: ['Video channel', 'Podcast feed'], when: '1 Aug 2026', status: 'Published', credits: 3 },
  ])
  const live = credits.filter(c => !removed.includes(c.name))

  const schedule = (now: boolean) => {
    const names = channels.filter(c => pick.includes(c.id)).map(c => c.name)
    setPosts(ps => [{ id: `po${ps.length + 2}`, work, channels: names, when: now ? 'Just now' : new Date(when).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), status: now ? 'Published' : 'Scheduled', credits: live.length }, ...ps])
    toast(now ? <>Published to {names.join(', ')} with {live.length} credits</> : <>Scheduled for {names.join(', ')}</>)
  }

  return (
    <div className="col gap-16">
      <PageHeader eyebrow={<span className="row" style={{ gap: 6 }}>Publish <ReleaseTag r="P3" /></span>} title="Publish"
        subtitle="Send finished work from the shared space to your own channels, with every contributor credited, and see how each piece performs." />
      <PhaseNote phase="P3">Preview of Phase 3. Channels connect only through each channel’s official API, and nothing is posted from this preview.</PhaseNote>

      <div className="grid g-4">
        {channels.map(c => {
          const I = c.icon
          return (
            <div key={c.id} className="cr-channel">
              <span className="cr-file-ico" style={{ background: c.connected ? 'var(--role-soft)' : 'var(--surface-2)', color: c.connected ? 'var(--role)' : 'var(--muted-2)' }}><I /></span>
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="small strong">{c.name}</div>
                <div className="xs muted truncate">{c.connected ? c.account : c.kind}</div>
              </div>
              {c.connected ? <Badge tone="ok"><CircleCheck />On</Badge> : (
                <button className="btn btn-sm" onClick={() => { setChannels(cs => cs.map(x => x.id === c.id ? { ...x, connected: true, account: '@monsoonkitchen' } : x)); toast(`${c.name} connected through its official API`) }}><Plug />Connect</button>
              )}
            </div>
          )
        })}
      </div>

      <div className="grid g-main">
        <Card title="Prepare a post">
          <div className="col gap-12">
            <div className="grid g-2" style={{ gap: 10 }}>
              <div><label className="label">Work from shared space</label>
                <select className="select" value={work} onChange={e => setWork(e.target.value)}>{WORKS.map(w => <option key={w}>{w}</option>)}</select></div>
              <div><label className="label">When</label><input className="input" type="datetime-local" value={when} onChange={e => setWhen(e.target.value)} /></div>
            </div>
            <div><label className="label">Caption</label><textarea className="textarea" value={caption} onChange={e => setCaption(e.target.value)} /></div>
            <div>
              <label className="label">Channels</label>
              <div className="row wrap gap-4">
                {channels.filter(c => c.connected).map(c => (
                  <button key={c.id} className={'chip' + (pick.includes(c.id) ? ' on' : '')} onClick={() => setPick(p => p.includes(c.id) ? p.filter(x => x !== c.id) : [...p, c.id])}>{pick.includes(c.id) && <CircleCheck />}{c.name}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Credits <span className="xs muted">· from {project.title}’s contributor list</span></label>
              <div className="row wrap gap-4">
                {live.map(c => <span key={c.name} className="chip on">{c.name} · {c.role}<button className="btn btn-ghost btn-icon btn-sm" style={{ width: 18, height: 18 }} aria-label={`Remove ${c.name}`} onClick={() => setRemoved(r => [...r, c.name])}><X /></button></span>)}
                {!composerAccepted && <span className="chip" title="Filled once the composer accepts">Composer · role open</span>}
              </div>
            </div>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button className="btn" disabled={!pick.length} onClick={() => schedule(false)}><CalendarClock />Schedule</button>
              <button className="btn btn-primary" disabled={!pick.length} onClick={() => schedule(true)}><Send />Publish now</button>
            </div>
          </div>
        </Card>
        <Card title="Preview">
          <div style={{ borderRadius: 12, height: 150, background: 'linear-gradient(135deg,#db2777,#f59e0b)', display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 700 }}>{work.replace(/\s\(v\d\)$/, '')}</div>
          <div className="small mt-12" style={{ lineHeight: 1.5 }}><b>{CREATOR.handle}</b> {caption}</div>
          <div className="xs muted mt-8">Credits: {live.map(c => `${c.name} (${c.role.toLowerCase()})`).join(', ')}</div>
        </Card>
      </div>

      <Card title={<span className="row"><ChartColumn width={16} />Published and scheduled</span>} actions={<span className="xs muted">Figures are read back from each channel</span>} pad={false}>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Piece</th><th>Channels</th><th>When</th><th>Status</th><th>Credits</th><th>Views</th><th>Watch time</th></tr></thead>
            <tbody>
              {posts.map((p, i) => (
                <tr key={p.id}>
                  <td className="small strong">{p.work}</td>
                  <td className="small">{p.channels.join(', ')}</td>
                  <td className="small">{p.when}</td>
                  <td><Badge tone={p.status === 'Published' ? 'ok' : 'warn'}>{p.status}</Badge></td>
                  <td className="small">{p.credits}</td>
                  <td className="small">{p.status === 'Published' ? (i === posts.length - 1 ? '84,210' : '—') : '—'}</td>
                  <td className="small">{p.status === 'Published' ? (i === posts.length - 1 ? '2,940 h' : 'Collecting') : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
