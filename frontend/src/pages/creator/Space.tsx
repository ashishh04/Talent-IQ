import { MouseEvent, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, FileAudio, FileImage, FileText, FileVideo, Folder, History, MessageSquare, Trash, Upload } from 'lucide-react'
import { Avatar, Badge, Card, PageHeader, ReleaseTag } from '../../components/ui'
import { useSkill } from '../../skillStore'
import { useStore } from '../../store'
import { PhaseNote, UsageMeter } from './shared'

type Kind = 'audio' | 'video' | 'image' | 'doc'
interface Ver { v: number; by: string; when: string; note: string }
interface Cmt { at?: number; by: string; text: string; color: string }
interface SpaceFile { id: string; folder: string; name: string; kind: Kind; size: string; versions: Ver[]; comments: Cmt[] }

const FILES: SpaceFile[] = [
  { id: 'f1', folder: 'Music', name: 'Episode 1 theme, draft.wav', kind: 'audio', size: '38 MB',
    versions: [{ v: 3, by: 'Ishita Rao', when: '12 Dec', note: 'Temp track, shorter intro' }, { v: 2, by: 'Ishita Rao', when: '9 Dec', note: 'Added percussion' }, { v: 1, by: 'Ishita Rao', when: '6 Dec', note: 'First idea' }],
    comments: [{ at: 0.18, by: 'Ravi Kulkarni', text: 'Cut here for the title card?', color: '#0e7490' }, { at: 0.62, by: 'Zoya Siddiqui', text: 'Love this build. Matches the tawa sizzle shot.', color: '#7c3aed' }] },
  { id: 'f2', folder: 'Music', name: 'Sting set A.wav', kind: 'audio', size: '6 MB', versions: [{ v: 1, by: 'Ishita Rao', when: '11 Dec', note: 'Three 4-second stings' }], comments: [] },
  { id: 'f3', folder: 'Footage', name: 'VV Puram night market, A-cam.mp4', kind: 'video', size: '4.2 GB', versions: [{ v: 1, by: 'Zoya Siddiqui', when: '7 Dec', note: 'Scouting footage' }], comments: [{ by: 'Ishita Rao', text: 'The 02:14 lane shot is the opener.', color: '#db2777' }] },
  { id: 'f4', folder: 'Footage', name: 'Teaser rough cut.mp4', kind: 'video', size: '820 MB', versions: [{ v: 2, by: 'Ravi Kulkarni', when: '13 Dec', note: '30-second reel cut' }, { v: 1, by: 'Ravi Kulkarni', when: '11 Dec', note: '45-second cut' }], comments: [] },
  { id: 'f5', folder: 'Stills', name: 'Dosa stall hero.jpg', kind: 'image', size: '14 MB', versions: [{ v: 1, by: 'Zoya Siddiqui', when: '7 Dec', note: 'Frame grab' }], comments: [] },
  { id: 'f6', folder: 'Scripts', name: 'Episode 1 script.docx', kind: 'doc', size: '48 KB', versions: [{ v: 4, by: 'Ishita Rao', when: '12 Dec', note: 'Tightened the cold open' }], comments: [{ by: 'Neha Sharma', text: 'Brand mention lands well in the middle.', color: '#64748b' }] },
]
const ICON: Record<Kind, typeof FileAudio> = { audio: FileAudio, video: FileVideo, image: FileImage, doc: FileText }
const TINT: Record<Kind, string> = { audio: '#db2777', video: '#0e7490', image: '#b45309', doc: '#475569' }
const BARS = Array.from({ length: 72 }, (_, i) => 18 + Math.round(Math.abs(Math.sin(i * 0.7) * 40 + Math.sin(i * 0.23) * 22)))

const OWNERSHIP = [
  { work: 'Episode 1 (final cut)', parts: [['Ishita Rao', 'Creator, owner', 60], ['Ravi Kulkarni', 'Edit', 15], ['Zoya Siddiqui', 'Cinematography', 15], ['Composer (role open)', 'Music', 10]] as [string, string, number][], agreed: 3, total: 4 },
  { work: 'Theme music', parts: [['Composer (role open)', 'Composition', 100]] as [string, string, number][], agreed: 0, total: 1 },
]

/** Phase 2 preview: team storage with versions, comments and an ownership record (BR-7.1 to BR-7.4). */
export default function Space() {
  const [params] = useSearchParams()
  const { projects } = useSkill()
  const { toast } = useStore()
  const live = projects.filter(p => p.status !== 'Archived')
  const [pid, setPid] = useState(params.get('project') ?? live[0]?.id ?? '')
  const [files, setFiles] = useState(FILES)
  const [sel, setSel] = useState('f1')
  const [at, setAt] = useState(0.4)
  const [text, setText] = useState('')
  const f = files.find(x => x.id === sel)!
  const Icon = ICON[f.kind]
  const folders = [...new Set(files.map(x => x.folder))]

  const clickWave = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setAt(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)))
  }
  const time = (x: number) => { const s = Math.round(x * 94); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` }
  const addComment = () => {
    if (!text.trim()) return
    setFiles(fs => fs.map(x => x.id === f.id ? { ...x, comments: [...x.comments, { at: f.kind === 'audio' ? at : undefined, by: 'Ishita Rao', text: text.trim(), color: '#db2777' }] } : x))
    setText(''); toast(f.kind === 'audio' ? `Comment pinned at ${time(at)}` : 'Comment added')
  }

  return (
    <div className="col gap-16">
      <PageHeader eyebrow={<span className="row" style={{ gap: 6 }}>Shared space <ReleaseTag r="P2" /></span>} title="Shared space"
        subtitle="A team keeps its files, drafts and compositions against the project, with every version and who contributed what."
        actions={<>
          <select className="select" style={{ height: 36, width: 'auto' }} value={pid} onChange={e => setPid(e.target.value)} aria-label="Project">
            {live.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => toast('Upload is part of Phase 2. In this preview nothing leaves your device.')}><Upload />Upload</button>
        </>} />
      <PhaseNote phase="P2">Preview of Phase 2. Nothing here is stored yet. Phase 1 projects already own their content, so storage attaches without a migration.</PhaseNote>

      <div className="cr-sl">
        <Card title="Files" pad={false}>
          <div style={{ padding: 8 }}>
            {folders.map(fo => (
              <div key={fo}>
                <div className="row xs strong muted" style={{ padding: '8px 10px 4px' }}><Folder width={13} />{fo.toUpperCase()}</div>
                {files.filter(x => x.folder === fo).map(x => {
                  const I = ICON[x.kind]
                  return (
                    <div key={x.id} className={'cr-file' + (x.id === sel ? ' on' : '')} onClick={() => setSel(x.id)} role="button" tabIndex={0} onKeyDown={e => { if (e.key === 'Enter') setSel(x.id) }}>
                      <span className="cr-file-ico" style={{ background: `${TINT[x.kind]}1a`, color: TINT[x.kind] }}><I /></span>
                      <span className="grow" style={{ minWidth: 0 }}><span className="small strong truncate" style={{ display: 'block' }}>{x.name}</span><span className="xs muted">v{x.versions[0].v} · {x.size}</span></span>
                      {x.comments.length > 0 && <Badge tone="outline"><MessageSquare />{x.comments.length}</Badge>}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
          <div className="card-foot"><UsageMeter label="Storage" used={12.4} limit={50} hint="GB on the Creator plan. Export or delete everything on request." /></div>
        </Card>

        <div className="col gap-16">
          <Card title={<span className="row"><Icon width={16} color={TINT[f.kind]} />{f.name}</span>} actions={<button className="btn btn-sm" onClick={() => toast('Download starts in the live product')}><Download />Download</button>}>
            {f.kind === 'audio' ? (
              <>
                <div className="cr-wave" onClick={clickWave} title="Click to place the playhead, then comment at that time">
                  {BARS.map((h, i) => <i key={i} className={i / BARS.length < at ? 'past' : ''} style={{ height: `${h}%` }} />)}
                  {f.comments.filter(c => c.at !== undefined).map((c, i) => <span key={i} className="cr-pin" style={{ left: `${(c.at ?? 0) * 100}%`, background: c.color, color: '#fff' }} title={`${c.by}: ${c.text}`}>{c.by[0]}</span>)}
                </div>
                <div className="row between xs muted mt-8"><span>Playhead {time(at)} of 1:34</span><span>Click the waveform to comment at a point in the track</span></div>
              </>
            ) : (
              <div style={{ height: 180, borderRadius: 12, background: `linear-gradient(135deg, ${TINT[f.kind]}, #0f172a)`, display: 'grid', placeItems: 'center', color: '#fff' }}>
                <div className="col" style={{ alignItems: 'center' }}><Icon width={34} /><span className="small">Preview for {f.kind === 'doc' ? 'documents' : f.kind === 'image' ? 'images' : 'video'} in Phase 2</span></div>
              </div>
            )}
            <div className="divider" />
            <div className="strong small mb-8">Comments</div>
            {f.comments.length === 0 && <div className="small muted">No comments yet.</div>}
            {f.comments.map((c, i) => (
              <div key={i} className="cr-msg" style={{ padding: '6px 0' }}>
                <Avatar name={c.by} color={c.color} size={26} />
                <div className="grow"><div className="xs"><b>{c.by}</b>{c.at !== undefined && <span className="muted"> · at {time(c.at)}</span>}</div><div className="body" style={{ fontSize: 13 }}>{c.text}</div></div>
              </div>
            ))}
            <div className="row mt-8">
              <input className="input" value={text} onChange={e => setText(e.target.value)} placeholder={f.kind === 'audio' ? `Comment at ${time(at)}` : 'Add a comment'} onKeyDown={e => { if (e.key === 'Enter') addComment() }} />
              <button className="btn btn-primary" onClick={addComment} disabled={!text.trim()}>Comment</button>
            </div>
          </Card>

          <div className="grid g-2">
            <Card title={<span className="row"><History width={16} />Versions</span>}>
              <div className="list">
                {f.versions.map((v, i) => (
                  <div key={v.v} className="list-item">
                    <Badge tone={i === 0 ? 'role' : 'outline'}>v{v.v}</Badge>
                    <div className="grow"><div className="small strong">{v.note}</div><div className="xs muted">{v.by} · {v.when}</div></div>
                    {i > 0 && <button className="btn btn-sm btn-ghost" onClick={() => toast(`v${v.v} restored as a new version. Nothing is overwritten.`)}>Restore</button>}
                  </div>
                ))}
              </div>
            </Card>
            <Card title="Ownership record" actions={<span className="xs muted">Agreed by contributors</span>}>
              {OWNERSHIP.map(o => (
                <div key={o.work} className="mb-12">
                  <div className="row between small"><b>{o.work}</b>{o.agreed === o.total ? <Badge tone="ok">Agreed</Badge> : <Badge tone="warn">{o.agreed} of {o.total} agreed</Badge>}</div>
                  {o.parts.map(([who, what, pct]) => (
                    <div key={who} className="row xs mt-4"><span className="grow muted">{who} · {what}</span><b>{pct}%</b></div>
                  ))}
                </div>
              ))}
              <div className="xs muted">Uploaded work stays the property of its owners. Phase 3 credits are read from this record.</div>
            </Card>
          </div>
          <div className="row">
            <button className="btn btn-sm" onClick={() => toast('Export requested. A download link arrives by email within 72 hours.')}><Download />Export project data</button>
            <button className="btn btn-sm btn-ghost" onClick={() => toast('Deletion requests complete within 72 hours and are logged.')}><Trash />Delete on request</button>
          </div>
        </div>
      </div>
    </div>
  )
}
