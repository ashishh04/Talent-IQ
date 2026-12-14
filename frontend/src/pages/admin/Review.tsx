import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleCheck, GitMerge, Inbox, MapPin, ShieldX, Split, Tags, Trash, TriangleAlert, UserX } from 'lucide-react'
import { AIExplain, Badge, Callout, Card, EmptyState, PageHeader, ReleaseTag, Tabs } from '../../components/ui'
import { AREAS, ALL_SKILLS } from '../../data/skilliq'
import { useStore } from '../../store'
import { MATCH_QUEUE, QUARANTINE, TAG_QUEUE } from './skilliqData'
import type { MatchItem, QuarantineItem, TagItem } from './skilliqData'

type Tab = 'match' | 'tag' | 'quarantine'

function Conf({ label, value, best }: { label: string; value: number; best?: boolean }) {
  return (
    <div className={'sq-conf' + (best ? ' best' : '')}>
      <div className="row between small"><span className={best ? 'strong' : ''}>{label}</span><span className="num strong">{Math.round(value * 100)}%</span></div>
      <div className="sq-conf-track"><span style={{ width: `${value * 100}%` }} /></div>
      <div className="xs muted">{best ? 'AI suggestion' : 'Runner-up'}</div>
    </div>
  )
}

/** Human review of what rules and AI could not decide (FR-M3, FR-D8, FR-D9, FR-D12). */
export default function Review() {
  const { toast } = useStore()
  const [tab, setTab] = useState<Tab>('match')
  const [matches, setMatches] = useState<MatchItem[]>(MATCH_QUEUE)
  const [tags, setTags] = useState<TagItem[]>(TAG_QUEUE)
  const [quar, setQuar] = useState<QuarantineItem[]>(QUARANTINE)
  const [selM, setSelM] = useState(MATCH_QUEUE[0].id)
  const [selT, setSelT] = useState(TAG_QUEUE[0].id)
  const [selQ, setSelQ] = useState(QUARANTINE[0].id)
  const [otherSkill, setOtherSkill] = useState('')
  const [area, setArea] = useState('')
  const [done, setDone] = useState(0)

  const m = matches.find(x => x.id === selM) ?? matches[0]
  const t = tags.find(x => x.id === selT) ?? tags[0]
  const q = quar.find(x => x.id === selQ) ?? quar[0]

  const resolveMatch = (decision: string) => {
    if (!m) return
    const rest = matches.filter(x => x.id !== m.id)
    setMatches(rest); setSelM(rest[0]?.id ?? ''); setDone(d => d + 1)
    toast(`${m.id}: ${decision}. Your decision and the AI suggestion are both logged.`)
  }
  const resolveTag = (skill: string) => {
    if (!t) return
    const rest = tags.filter(x => x.id !== t.id)
    setTags(rest); setSelT(rest[0]?.id ?? ''); setOtherSkill(''); setDone(d => d + 1)
    toast(`${t.listing} tagged as ${skill}. The listing re-ranks on the next index refresh.`)
  }
  const resolveQ = (msg: string) => {
    if (!q) return
    const rest = quar.filter(x => x.id !== q.id)
    setQuar(rest); setSelQ(rest[0]?.id ?? ''); setArea(''); setDone(d => d + 1)
    toast(msg)
  }

  return (
    <>
      <PageHeader
        eyebrow={<span className="row gap-4">Admin · SkillIQ <ReleaseTag r="P1" /></span>}
        title="Review queues"
        subtitle="Where rules and AI could not decide, a person does. Each item shows the AI suggestion and the runner-up, and nothing low-confidence is published unreviewed."
        actions={<Badge tone="ok" icon={<CircleCheck />}>{done} resolved this session</Badge>}
      />

      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'match', label: 'Possible duplicates', count: matches.length, icon: <GitMerge width={15} /> },
        { value: 'tag', label: 'Low-confidence skill tags', count: tags.length, icon: <Tags width={15} /> },
        { value: 'quarantine', label: 'Quarantined records', count: quar.length, icon: <ShieldX width={15} /> },
      ]} />

      <div className="mt-16">
        {tab === 'match' && (matches.length === 0 ? <Card><EmptyState icon={<Inbox />} title="No possible duplicates waiting">New items arrive when the matching cascade scores a pair between 0.4 and 0.9.</EmptyState></Card> : (
          <div className="adm-split">
            <Card pad={false} title="Pairs to decide">
              {matches.map(x => (
                <button key={x.id} className={'adm-queue-item' + (x.id === m?.id ? ' on' : '')} onClick={() => setSelM(x.id)}>
                  <GitMerge width={16} color="var(--muted-2)" />
                  <div className="grow">
                    <div className="small strong">{x.a.name} <span className="muted">and</span> {x.b.name}</div>
                    <div className="xs muted">{x.id} · {x.a.source} + {x.b.source}</div>
                  </div>
                  {x.flagged && <Badge tone="warn">Reported</Badge>}
                  <span className="small num strong">{Math.round(x.confidence * 100)}%</span>
                </button>
              ))}
            </Card>
            {m && (
              <Card title={`${m.id} · same provider or not?`}>
                {m.flagged && <div className="mb-12"><Callout tone="warn">A member reported this merged listing ({m.flagged}). <Link to="/app/admin/removals" className="strong">See the report</Link></Callout></div>}
                <div className="adm-sides">
                  {[m.a, m.b].map((r, i) => (
                    <div key={i} className="adm-side">
                      <h5>Record {i === 0 ? 'A' : 'B'} · {r.source}</h5>
                      <div className="small strong">{r.name}</div>
                      <div className="small muted mt-4">{r.detail}</div>
                      <div className="adm-mono xs mt-8">{r.url}</div>
                    </div>
                  ))}
                </div>
                <div className="grid g-2 mt-16" style={{ gap: 12 }}>
                  <Conf label={m.suggestion} value={m.confidence} best />
                  <Conf label={m.runnerUp} value={m.runnerConf} />
                </div>
                <div className="mt-12"><AIExplain>{m.reason}</AIExplain></div>
                <div className="row wrap gap-8 mt-16">
                  <button className="btn btn-primary" onClick={() => resolveMatch(m.suggestion === 'Same provider' ? 'merged into one listing' : 'kept as separate listings')}>
                    {m.suggestion === 'Same provider' ? <GitMerge /> : <Split />}{m.suggestion === 'Same provider' ? 'Merge' : 'Keep separate'}
                  </button>
                  <button className="btn" onClick={() => resolveMatch(m.runnerUp === 'Same provider' ? 'merged against the suggestion' : 'split against the suggestion')}>
                    {m.runnerUp === 'Same provider' ? 'Merge instead' : 'Keep separate instead'}
                  </button>
                  <button className="btn btn-ghost" onClick={() => resolveMatch('escalated to the data lead')}>Escalate</button>
                </div>
              </Card>
            )}
          </div>
        ))}

        {tab === 'tag' && (tags.length === 0 ? <Card><EmptyState icon={<Inbox />} title="No skill tags waiting">Tags below 0.7 confidence arrive here.</EmptyState></Card> : (
          <div className="adm-split">
            <Card pad={false} title="Tags to confirm">
              {tags.map(x => (
                <button key={x.id} className={'adm-queue-item' + (x.id === t?.id ? ' on' : '')} onClick={() => { setSelT(x.id); setOtherSkill('') }}>
                  <Tags width={16} color="var(--muted-2)" />
                  <div className="grow">
                    <div className="small strong">{x.listing}</div>
                    <div className="xs muted">{x.id} · suggested {x.suggestion}</div>
                  </div>
                  <span className="small num strong">{Math.round(x.confidence * 100)}%</span>
                </button>
              ))}
            </Card>
            {t && (
              <Card title={`${t.listing} · which skill?`}>
                <div className="xs muted mb-8">Public description from {t.source}</div>
                <div className="adm-quote">{t.text}</div>
                <div className="grid g-2 mt-16" style={{ gap: 12 }}>
                  <Conf label={t.suggestion} value={t.confidence} best />
                  <Conf label={t.runnerUp} value={t.runnerConf} />
                </div>
                <div className="row wrap gap-8 mt-16">
                  <button className="btn btn-primary" onClick={() => resolveTag(t.suggestion)}><CircleCheck />Tag {t.suggestion}</button>
                  <button className="btn" onClick={() => resolveTag(t.runnerUp)}>Tag {t.runnerUp}</button>
                </div>
                <div className="row gap-8 mt-12">
                  <select className="select" style={{ maxWidth: 260 }} value={otherSkill} onChange={e => setOtherSkill(e.target.value)} aria-label="Another skill">
                    <option value="">Another skill from the taxonomy…</option>
                    {ALL_SKILLS.map(s => <option key={s.name}>{s.name}</option>)}
                  </select>
                  <button className="btn" disabled={!otherSkill} onClick={() => resolveTag(otherSkill)}>Apply</button>
                </div>
                <p className="xs muted mt-12">AI reads the listing’s own text; it never creates a listing, location or contact detail.</p>
              </Card>
            )}
          </div>
        ))}

        {tab === 'quarantine' && (quar.length === 0 ? <Card><EmptyState icon={<Inbox />} title="Nothing in quarantine">Records that fail validation are held here.</EmptyState></Card> : (
          <div className="adm-split">
            <Card pad={false} title="Held records">
              {quar.map(x => (
                <button key={x.id} className={'adm-queue-item' + (x.id === q?.id ? ' on' : '')} onClick={() => { setSelQ(x.id); setArea('') }}>
                  {x.kind === 'age' ? <UserX width={16} color="var(--bad)" /> : x.kind === 'geocode' ? <MapPin width={16} color="var(--warn)" /> : <ShieldX width={16} color="var(--warn)" />}
                  <div className="grow">
                    <div className="small strong">{x.record}</div>
                    <div className="xs muted">{x.id} · {x.run} · {x.source}</div>
                  </div>
                  <Badge tone={x.kind === 'age' ? 'bad' : 'warn'}>{x.kind === 'age' ? 'Under 18' : x.kind === 'geocode' ? 'Location' : 'Field policy'}</Badge>
                </button>
              ))}
            </Card>
            {q && (
              <Card title={q.record}>
                <Callout tone={q.kind === 'age' ? 'bad' : 'warn'} icon={<TriangleAlert />}>{q.reason}</Callout>
                {q.dropped && (
                  <div className="sq-dropped mt-12">
                    <div className="xs muted strong">FIELD POLICY</div>
                    <div className="small"><s>{q.dropped}</s></div>
                    <div className="xs muted">Private phones, private emails and home addresses are dropped at ingestion. Business contact routes the provider published may be linked.</div>
                  </div>
                )}
                {q.kind === 'geocode' && (
                  <div className="row gap-8 mt-12">
                    <select className="select" style={{ maxWidth: 240 }} value={area} onChange={e => setArea(e.target.value)} aria-label="Area">
                      <option value="">Set an area by hand…</option>
                      {AREAS.map(a => <option key={a.name}>{a.name}</option>)}
                    </select>
                    <button className="btn btn-primary" disabled={!area} onClick={() => resolveQ(`${q.record} published with area-level precision: ${area}. No street pin is shown.`)}>Publish as area</button>
                  </div>
                )}
                <div className="row wrap gap-8 mt-16">
                  {q.kind === 'field-policy' && <button className="btn" onClick={() => resolveQ(`${q.id} held until the provider claims the listing and adds a public contact route`)}>Hold for claim</button>}
                  <button className="btn" onClick={() => resolveQ(`${q.id} discarded. The raw record stays archived for audit.`)}><Trash />Discard</button>
                  <button className={'btn' + (q.kind === 'age' ? ' btn-primary' : '')} onClick={() => resolveQ(`${q.id} discarded and its source link added to the suppression list`)}><ShieldX />Discard and suppress</button>
                </div>
              </Card>
            )}
          </div>
        ))}
      </div>

      <p className="xs muted mt-16">Every AI call is logged with its input reference, model and result. Rules-based parsing and matching keep working if the AI service is unavailable.</p>
    </>
  )
}
