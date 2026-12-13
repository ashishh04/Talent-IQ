import { useState } from 'react'
import { GitCommitHorizontal, Languages, Plus, Search, Upload } from 'lucide-react'
import { AIExplain, Badge, Card, PageHeader } from '../../components/ui'
import { compact } from '../../data/format'
import { LANGUAGES, useStore } from '../../store'
import { TAX_CHANGES, TAXONOMY, TaxSkill } from './data'

function Graph({ skill }: { skill: TaxSkill }) {
  const W = 520, H = 260, cx = W / 2, cy = H / 2
  const n = skill.adjacent.length
  return (
    <svg className="adm-graph" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${skill.name} and adjacent skills`}>
      {skill.adjacent.map((a, i) => {
        const ang = (i / n) * Math.PI * 2 - Math.PI / 2
        const x = cx + Math.cos(ang) * 175, y = cy + Math.sin(ang) * 92
        return (
          <g key={a}>
            <line x1={cx} y1={cy} x2={x} y2={y} stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 3" />
            <rect x={x - 62} y={y - 15} width="124" height="30" rx="15" fill="#fff" stroke="#cbd5e1" />
            <text x={x} y={y + 4.5} textAnchor="middle" fontSize="12" fill="#334155" fontFamily="Inter, Segoe UI, sans-serif">{a}</text>
          </g>
        )
      })}
      <rect x={cx - 74} y={cy - 22} width="148" height="44" rx="22" fill="#1e2a4a" />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill="#fff" fontFamily="Inter, Segoe UI, sans-serif">{skill.name}</text>
    </svg>
  )
}

export default function Taxonomy() {
  const { toast } = useStore()
  const [skills, setSkills] = useState(TAXONOMY)
  const [selId, setSelId] = useState(TAXONOMY[0].id)
  const [q, setQ] = useState('')
  const [lang, setLang] = useState('hi')
  const [syn, setSyn] = useState('')
  const [changes, setChanges] = useState(TAX_CHANGES)
  const [version, setVersion] = useState(41)

  const sel = skills.find(s => s.id === selId)!
  const list = skills.filter(s => !q || (s.name + s.synonyms.map(x => x.text).join(' ')).toLowerCase().includes(q.toLowerCase()))
  const drafts = changes.filter(c => c.status !== 'Published')

  const addSyn = () => {
    if (!syn.trim()) return
    setSkills(ss => ss.map(s => s.id === sel.id ? { ...s, synonyms: [...s.synonyms, { lang, text: syn.trim() }] } : s))
    setChanges(c => [{ id: 'tc' + Date.now(), change: `Add ${LANGUAGES.find(l => l.code === lang)?.label} synonym "${syn.trim()}" to ${sel.name}`, by: 'Meera Iyer', impact: `About ${Math.round(sel.profiles * 0.004).toLocaleString('en-IN')} more profiles match ${sel.name} jobs`, status: 'Draft' }, ...c])
    setSyn('')
  }

  const publish = () => {
    const prev = changes
    setChanges(cs => cs.map(c => c.status === 'Draft' ? { ...c, status: 'Published' } : c))
    setVersion(v => v + 1)
    toast(<>Taxonomy v{version + 1} published; matching re-ranks within 1 hour</>, () => { setChanges(prev); setVersion(version) })
  }

  return (
    <>
      <PageHeader eyebrow="Admin · ADM-05 · PLT-02" title="Skills taxonomy"
        subtitle="Normalized skills with levels, synonyms in every live language and adjacency; mapped to ESCO, O*NET, NCO and NSQF. Changes are versioned with an impact preview."
        actions={<><Badge tone="outline" icon={<GitCommitHorizontal />}>Live v{version}</Badge><button className="btn" onClick={() => toast('Import CSV: choose a file with skill, synonym and language columns')}><Upload />Import</button></>} />

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0, 280px) minmax(0, 1fr)', alignItems: 'start' }}>
        <Card pad={false}>
          <div style={{ padding: 12, borderBottom: '1px solid var(--line-2)' }}>
            <div className="input-wrap"><Search /><input className="input" style={{ height: 34 }} placeholder="Search skills or synonyms" value={q} onChange={e => setQ(e.target.value)} aria-label="Search skills" /></div>
          </div>
          {list.map(s => (
            <button key={s.id} className={'adm-queue-item' + (s.id === selId ? ' on' : '')} onClick={() => setSelId(s.id)} aria-pressed={s.id === selId}>
              <div className="grow">
                <div className="small strong">{s.name}</div>
                <div className="xs muted">{s.family} · {s.synonyms.length} synonyms</div>
              </div>
            </button>
          ))}
          <div className="xs muted" style={{ padding: '10px 16px' }}>Showing 4 of 18,240 skills</div>
        </Card>

        <div className="col" style={{ gap: 16 }}>
          <Card title={sel.name} actions={<Badge tone="outline">{sel.codes}</Badge>}>
            <div className="row wrap gap-16 small muted mb-12">
              <span>{sel.family}</span><span>·</span><span>{compact(sel.jobs)} jobs</span><span>·</span><span>{compact(sel.profiles)} profiles</span>
            </div>
            <Graph skill={sel} />
            <div className="label mt-16 row"><Languages width={14} />Synonyms</div>
            <div className="row wrap gap-4 mb-12">
              {sel.synonyms.map(s => <span key={s.lang + s.text} className="adm-syn"><span className="lang">{s.lang}</span>{s.text}</span>)}
            </div>
            <form className="row" onSubmit={e => { e.preventDefault(); addSyn() }}>
              <select className="select" style={{ width: 150 }} value={lang} onChange={e => setLang(e.target.value)} aria-label="Synonym language">
                {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
              </select>
              <input className="input" value={syn} onChange={e => setSyn(e.target.value)} placeholder={`Add a synonym for ${sel.name}`} aria-label="New synonym" />
              <button className="btn" disabled={!syn.trim()}><Plus />Add as draft</button>
            </form>
          </Card>

          <Card title="Pending changes" pad={false} actions={<button className="btn btn-sm btn-primary" disabled={!drafts.some(d => d.status === 'Draft')} onClick={publish}>Publish as v{version + 1}</button>}>
            {changes.map(c => (
              <div key={c.id} style={{ padding: '12px 20px', borderBottom: '1px solid var(--line-2)' }}>
                <div className="row between">
                  <span className="small strong">{c.change}</span>
                  <Badge tone={c.status === 'Published' ? 'ok' : c.status === 'Needs review' ? 'warn' : 'outline'}>{c.status}</Badge>
                </div>
                <div className="xs muted mt-4">{c.by}</div>
                <div className="mt-8"><AIExplain>Impact preview: {c.impact}.</AIExplain></div>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </>
  )
}
