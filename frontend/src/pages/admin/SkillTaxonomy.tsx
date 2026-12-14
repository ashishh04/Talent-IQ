import { useMemo, useState } from 'react'
import { GitCommitHorizontal, Plus, Search, Upload, X } from 'lucide-react'
import { AIExplain, Badge, Card, PageHeader, ReleaseTag, Toggle } from '../../components/ui'
import { CATEGORIES, LISTINGS, parseNeed } from '../../data/skilliq'
import type { CategoryDef, ListingType } from '../../data/skilliq'
import { useStore } from '../../store'

interface Change { id: string; text: string; impact: number; status: 'Draft' | 'Published' }

/** Rough count of listings a change re-tags: listings with the skill, plus those whose text mentions the word. */
function affected(skill: string, word?: string) {
  return LISTINGS.filter(l => l.skills.includes(skill) || (word && `${l.summary} ${l.speciality ?? ''}`.toLowerCase().includes(word.toLowerCase()))).length * 31 + 4
}

/** Three-level SkillIQ taxonomy: category, skill, speciality, with synonyms (PRD 6.1, FR-M2). */
export default function SkillTaxonomy() {
  const { toast } = useStore()
  const [cats, setCats] = useState<CategoryDef[]>(CATEGORIES)
  const [catId, setCatId] = useState(CATEGORIES[0].id)
  const [skillName, setSkillName] = useState(CATEGORIES[0].skills[0].name)
  const [syn, setSyn] = useState('')
  const [spec, setSpec] = useState('')
  const [newSkill, setNewSkill] = useState('')
  const [newType, setNewType] = useState<ListingType>('Person')
  const [q, setQ] = useState('')
  const [probe, setProbe] = useState('podcast room in Koramangala')
  const [version, setVersion] = useState(7)
  const [changes, setChanges] = useState<Change[]>([
    { id: 'c3', text: 'Add synonym "reels editor" to Video editor', impact: 96, status: 'Draft' },
    { id: 'c2', text: 'Add speciality "Video podcast" to Podcast studio', impact: 35, status: 'Published' },
    { id: 'c1', text: 'Split Photographer into food, portrait and product specialities', impact: 128, status: 'Published' },
  ])

  const cat = cats.find(c => c.id === catId)!
  const skill = cat.skills.find(s => s.name === skillName) ?? cat.skills[0]
  const count = (name: string) => LISTINGS.filter(l => l.skills.includes(name)).length
  const parsed = useMemo(() => parseNeed(probe), [probe])
  const drafts = changes.filter(c => c.status === 'Draft')
  const hits = q.trim() ? cats.flatMap(c => c.skills.filter(s => (s.name + ' ' + s.synonyms.join(' ')).toLowerCase().includes(q.toLowerCase())).map(s => ({ c, s }))) : []

  const patchSkill = (patch: Partial<typeof skill>) =>
    setCats(cs => cs.map(c => c.id !== cat.id ? c : { ...c, skills: c.skills.map(s => s.name === skill.name ? { ...s, ...patch } : s) }))
  const log = (text: string, impact: number) => setChanges(cs => [{ id: 'c' + Date.now(), text, impact, status: 'Draft' }, ...cs])

  const addSyn = () => {
    const v = syn.trim().toLowerCase()
    if (!v || skill.synonyms.includes(v)) return
    patchSkill({ synonyms: [...skill.synonyms, v] })
    log(`Add synonym "${v}" to ${skill.name}`, affected(skill.name, v))
    setSyn('')
  }
  const addSpec = () => {
    const v = spec.trim()
    if (!v) return
    patchSkill({ specialities: [...skill.specialities, v] })
    log(`Add speciality "${v}" to ${skill.name}`, affected(skill.name))
    setSpec('')
  }
  const addSkill = () => {
    const v = newSkill.trim()
    if (!v || cat.skills.some(s => s.name.toLowerCase() === v.toLowerCase())) return
    setCats(cs => cs.map(c => c.id !== cat.id ? c : { ...c, skills: [...c.skills, { name: v, type: newType, specialities: [], synonyms: [v.toLowerCase()], remoteOk: newType === 'Person' }] }))
    log(`Add skill "${v}" (${newType}) to ${cat.name}`, 0)
    setSkillName(v); setNewSkill('')
  }
  const publish = () => {
    const n = drafts.reduce((a, c) => a + c.impact, 0)
    setChanges(cs => cs.map(c => ({ ...c, status: 'Published' })))
    setVersion(v => v + 1)
    toast(`Taxonomy v${version + 1} published. Re-tagging ${n} affected listings in the background.`)
  }

  return (
    <>
      <PageHeader
        eyebrow={<span className="row gap-4">Admin · SkillIQ <ReleaseTag r="P1" /></span>}
        title="SkillIQ taxonomy"
        subtitle="Three levels: category, skill and speciality, plus the everyday words people search with. Listing types are Person, Business and Space. Publishing a change re-tags the listings it affects."
        actions={<>
          <Badge tone="outline">v{version} live</Badge>
          <button className="btn btn-primary" disabled={!drafts.length} onClick={publish}><Upload />Publish {drafts.length || ''} change{drafts.length === 1 ? '' : 's'}</button>
        </>}
      />

      <div className="sq-tax mb-16">
        <Card title="Categories" pad={false}>
          {cats.map(c => (
            <button key={c.id} className={'adm-queue-item' + (c.id === cat.id ? ' on' : '')} onClick={() => { setCatId(c.id); setSkillName(c.skills[0].name) }}>
              <i className="sq-dot" style={{ background: c.color }} />
              <div className="grow">
                <div className="small strong">{c.name}</div>
                <div className="xs muted">{c.skills.length} skills · {c.skills.reduce((a, s) => a + count(s.name), 0)} demo listings</div>
              </div>
            </button>
          ))}
        </Card>

        <Card title={cat.name} pad={false}>
          {cat.skills.map(s => (
            <button key={s.name} className={'adm-queue-item' + (s.name === skill.name ? ' on' : '')} onClick={() => setSkillName(s.name)}>
              <div className="grow">
                <div className="small strong">{s.name}</div>
                <div className="xs muted">{s.type} · {s.specialities.length} specialities · {s.synonyms.length} synonyms</div>
              </div>
              {s.remoteOk && <Badge tone="info">Remote ok</Badge>}
            </button>
          ))}
          <div className="card-pad" style={{ borderTop: '1px solid var(--line-2)' }}>
            <div className="row gap-8">
              <input className="input" style={{ height: 34 }} placeholder="New skill" value={newSkill} onChange={e => setNewSkill(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') addSkill() }} aria-label="New skill name" />
              <select className="select" style={{ width: 110, height: 34 }} value={newType} onChange={e => setNewType(e.target.value as ListingType)} aria-label="Listing type">
                {(['Person', 'Business', 'Space'] as ListingType[]).map(t => <option key={t}>{t}</option>)}
              </select>
              <button className="btn btn-sm" onClick={addSkill} aria-label="Add skill"><Plus /></button>
            </div>
          </div>
        </Card>

        <Card title={skill.name} actions={<Badge tone="outline">{skill.type}</Badge>}>
          <div className="xs muted strong mb-8">SPECIALITIES</div>
          <div className="row wrap gap-4">
            {skill.specialities.map(s => <span key={s} className="adm-syn">{s}</span>)}
            {!skill.specialities.length && <span className="xs muted">None yet</span>}
          </div>
          <div className="row gap-8 mt-8">
            <input className="input" style={{ height: 34 }} placeholder="Add a speciality" value={spec} onChange={e => setSpec(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') addSpec() }} aria-label="New speciality" />
            <button className="btn btn-sm" onClick={addSpec}><Plus />Add</button>
          </div>

          <div className="xs muted strong mb-8 mt-16">SYNONYMS · words people type</div>
          <div className="row wrap gap-4">
            {skill.synonyms.map(s => (
              <span key={s} className="adm-syn">{s}
                <button className="sq-x" aria-label={`Remove ${s}`} onClick={() => { patchSkill({ synonyms: skill.synonyms.filter(x => x !== s) }); log(`Remove synonym "${s}" from ${skill.name}`, affected(skill.name, s)) }}><X width={12} /></button>
              </span>
            ))}
          </div>
          <div className="row gap-8 mt-8">
            <input className="input" style={{ height: 34 }} placeholder="For example: background score" value={syn} onChange={e => setSyn(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') addSyn() }} aria-label="New synonym" />
            <button className="btn btn-sm" onClick={addSyn}><Plus />Add</button>
          </div>

          <div className="row between mt-16">
            <div>
              <div className="small strong">Remote is fine</div>
              <div className="xs muted">Searches can include providers outside the radius</div>
            </div>
            <Toggle on={skill.remoteOk} label="Remote is fine" onChange={v => { patchSkill({ remoteOk: v }); log(`${v ? 'Allow' : 'Stop'} remote results for ${skill.name}`, affected(skill.name)) }} />
          </div>
          <p className="xs muted mt-12">{count(skill.name)} demo listings carry this skill · about {affected(skill.name)} in the Bengaluru index.</p>
        </Card>
      </div>

      <div className="grid g-main-wide">
        <Card title="Pending and recent changes" pad={false}>
          {changes.map(c => (
            <div key={c.id} className="adm-queue-item" style={{ cursor: 'default' }}>
              <GitCommitHorizontal width={16} color="var(--muted-2)" />
              <div className="grow">
                <div className="small">{c.text}</div>
                <div className="xs muted">{c.impact ? `Re-tags about ${c.impact} listings` : 'No listings affected until tagged'}</div>
              </div>
              <Badge tone={c.status === 'Draft' ? 'warn' : 'ok'}>{c.status}</Badge>
            </div>
          ))}
        </Card>

        <div className="col" style={{ gap: 16 }}>
          <Card title="Find a skill">
            <div className="input-wrap">
              <Search />
              <input className="input" placeholder="Skill or synonym" value={q} onChange={e => setQ(e.target.value)} aria-label="Find a skill" />
            </div>
            <div className="col mt-8" style={{ gap: 4 }}>
              {hits.slice(0, 6).map(h => (
                <button key={h.s.name} className="btn btn-ghost btn-sm" style={{ justifyContent: 'flex-start' }} onClick={() => { setCatId(h.c.id); setSkillName(h.s.name); setQ('') }}>
                  {h.s.name} <span className="xs muted">· {h.c.name}</span>
                </button>
              ))}
              {q.trim() && !hits.length && <span className="xs muted">No skill or synonym matches.</span>}
            </div>
          </Card>
          <Card title="Test the query parser">
            <input className="input" value={probe} onChange={e => setProbe(e.target.value)} aria-label="Phrase to parse" />
            <div className="row wrap gap-4 mt-12">
              <span className="chip">Skill: {parsed.skill ?? 'not found'}</span>
              <span className="chip">Type: {parsed.type ?? 'any'}</span>
              <span className="chip">Place: {parsed.place}</span>
              <span className="chip">{parsed.radiusKm} km</span>
              {parsed.remote && <span className="chip">Remote is fine</span>}
            </div>
            <div className="mt-12"><AIExplain>The live parser uses the published taxonomy (v{version}). Rules-based parsing keeps working if the AI service is down.</AIExplain></div>
          </Card>
        </div>
      </div>
    </>
  )
}
