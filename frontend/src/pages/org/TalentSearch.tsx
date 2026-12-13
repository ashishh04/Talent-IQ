import { useMemo, useState } from 'react'
import { Clock, Lock, Mic, Search, Send, Sparkles, X } from 'lucide-react'
import { AIExplain, Badge, Callout, Card, EmptyState, MatchRing, Modal, PageHeader, ReleaseTag } from '../../components/ui'
import { useStore } from '../../store'
import { POOL, PoolProfile } from './data'
import { SkillPill } from './Shortlist'

const SKILLS = ['Java', 'Kafka', 'AWS', 'Spring Boot', 'PostgreSQL', 'Go', 'Kubernetes', 'Spark', 'Airflow', 'Python', 'React', 'TypeScript', 'Docker', 'Terraform']
const CITIES = ['Pune', 'Bengaluru', 'Hyderabad', 'Delhi NCR']

interface Parsed { skills: string[]; city?: string; minYears?: number; maxYears?: number; maxLpa?: number; openOnly: boolean }

function parse(q: string): Parsed {
  const s = q.toLowerCase()
  const skills = SKILLS.filter(k => s.includes(k.toLowerCase()))
  const city = CITIES.find(c => s.includes(c.toLowerCase())) ?? (s.includes('bangalore') ? 'Bengaluru' : undefined)
  const r = s.match(/(\d+)\s*[–-]\s*(\d+)\s*(?:years|yrs)/)
  const plus = s.match(/(\d+)\+\s*(?:years|yrs)/)
  const under = s.match(/(?:under|below|upto|up to|max)\s*₹?\s*(\d+(?:\.\d+)?)\s*(?:lpa|l|lakh)/)
  return {
    skills, city,
    minYears: r ? +r[1] : plus ? +plus[1] : undefined,
    maxYears: r ? +r[2] : undefined,
    maxLpa: under ? +under[1] : undefined,
    openOnly: s.includes('open to offers'),
  }
}

export default function TalentSearch() {
  const { toast } = useStore()
  const [q, setQ] = useState('Java backend engineers in Pune, 3–6 years, under 24 LPA')
  const [applied, setApplied] = useState(q)
  const [removed, setRemoved] = useState<string[]>([])
  const [consent, setConsent] = useState<Record<string, 'pending'>>({})
  const [pitch, setPitch] = useState<PoolProfile | null>(null)
  const [pitchLpa, setPitchLpa] = useState(22)

  const p = useMemo(() => parse(applied), [applied])
  const chips: { k: string; label: string }[] = [
    ...p.skills.map(s => ({ k: 's:' + s, label: s })),
    ...(p.city ? [{ k: 'city', label: p.city }] : []),
    ...(p.minYears !== undefined ? [{ k: 'yrs', label: p.maxYears ? `${p.minYears}–${p.maxYears} yrs` : `${p.minYears}+ yrs` }] : []),
    ...(p.maxLpa ? [{ k: 'lpa', label: `≤ ₹${p.maxLpa} LPA` }] : []),
    ...(p.openOnly ? [{ k: 'open', label: 'Open-to-Offers' }] : []),
  ].filter(c => !removed.includes(c.k))
  const active = (k: string) => !removed.includes(k)

  const results = POOL.filter(r => {
    const skillsOk = p.skills.filter(s => active('s:' + s)).every(s => r.skills.some(x => x.name.toLowerCase() === s.toLowerCase())) || p.skills.filter(s => active('s:' + s)).length === 0
    const cityOk = !p.city || !active('city') || r.city === p.city
    const yrsOk = p.minYears === undefined || !active('yrs') || (r.years >= p.minYears && (!p.maxYears || r.years <= p.maxYears))
    const payOk = !p.maxLpa || !active('lpa') || r.expected <= p.maxLpa
    const openOk = !p.openOnly || !active('open') || r.openToOffers
    return skillsOk && cityOk && yrsOk && payOk && openOk
  }).sort((a, b) => b.match - a.match)

  const run = (v = q) => { setApplied(v); setRemoved([]) }

  return (
    <>
      <PageHeader eyebrow="ORG-07" title="Talent search" subtitle="Search candidates who opted in to be discovered. You see verified skills and expectations, never phone numbers or emails, until a candidate accepts your request." />

      <div className="card card-pad mb-16">
        <form className="row" onSubmit={e => { e.preventDefault(); run() }}>
          <div className="input-wrap grow">
            <Search />
            <input className="input" style={{ height: 46, fontSize: 15 }} value={q} onChange={e => setQ(e.target.value)} aria-label="Search in plain words" />
          </div>
          <button type="button" className="btn btn-icon btn-lg" aria-label="Search by voice"><Mic /></button>
          <button className="btn btn-primary btn-lg"><Sparkles />Search</button>
        </form>
        <div className="row wrap gap-4 mt-12">
          <span className="xs muted">Understood as:</span>
          {chips.map(c => <button key={c.k} className="chip on" onClick={() => setRemoved(r => [...r, c.k])} aria-label={`Remove ${c.label}`}>{c.label}<X className="x" /></button>)}
          {chips.length === 0 && <span className="xs muted">no filters</span>}
        </div>
        <div className="row wrap gap-4 mt-8">
          <span className="xs muted">Try:</span>
          {['Data engineers in Hyderabad with Spark, open to offers', 'Platform engineers with Go and Kubernetes', 'React developers in Pune under 14 LPA'].map(s => (
            <button key={s} className="chip" onClick={() => { setQ(s); run(s) }}>{s}</button>
          ))}
        </div>
      </div>

      <div className="row between mb-12">
        <span className="small muted"><b className="strong">{results.length}</b> opted-in candidates · identities masked</span>
        <span className="xs muted row gap-4"><Lock width={12} height={12} />Requests expire after 7 days · BR-05</span>
      </div>

      {results.length === 0 ? <Card><EmptyState icon={<Search />} title="No opted-in candidates match">Remove a filter chip to widen the search.</EmptyState></Card> : (
        <div className="grid g-2">
          {results.map(r => (
            <div key={r.id} className="card card-pad card-hover">
              <div className="row-top gap-12">
                <MatchRing score={r.match} size={52} />
                <div className="grow">
                  <div className="row wrap gap-8">
                    <span className="bold">{r.title} · {r.years} yrs</span>
                    {r.openToOffers && <Badge tone="role">Open-to-Offers <ReleaseTag r="R2" /></Badge>}
                  </div>
                  <div className="small muted">{r.city} · expects ₹{r.expected} LPA · notice {r.notice}</div>
                  <div className="row wrap gap-4 mt-8">{r.skills.map(s => <SkillPill key={s.name} {...s} />)}</div>
                  <p className="small mt-8">{r.note}</p>
                </div>
              </div>
              <div className="row between mt-12" style={{ borderTop: '1px solid var(--line-2)', paddingTop: 12 }}>
                <span className="xs muted row gap-4"><Lock width={12} height={12} />Name and contact hidden</span>
                {consent[r.id] ? <Badge icon={<Clock />}>Request pending · 7 days</Badge> : r.openToOffers
                  ? <button className="btn btn-primary btn-sm" onClick={() => { setPitch(r); setPitchLpa(Math.round(r.expected)) }}><Send />Pitch with salary</button>
                  : <button className="btn btn-sm" onClick={() => { setConsent(c => ({ ...c, [r.id]: 'pending' })); toast('Contact request sent · the candidate decides') }}><Send />Request contact</button>}
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="mt-16"><AIExplain>Plain-word queries become filters you can see and remove; results rank by verified must-have skills, then by how closely expectations fit your band.</AIExplain></div>

      <Modal open={!!pitch} onClose={() => setPitch(null)} title="Pitch to an Open-to-Offers candidate"
        subtitle="Their identity is revealed only if they accept your pitch (USR-11)."
        footer={<><button className="btn" onClick={() => setPitch(null)}>Cancel</button><button className="btn btn-primary" onClick={() => {
          if (!pitch) return
          setConsent(c => ({ ...c, [pitch.id]: 'pending' })); setPitch(null); toast('Pitch sent with salary · you will hear back within 7 days')
        }}><Send />Send pitch</button></>}>
        {pitch && (
          <div className="col gap-12">
            <div className="small"><b>{pitch.title} · {pitch.years} yrs</b> · {pitch.city} · expects ₹{pitch.expected} LPA</div>
            <div className="grid g-2">
              <div><label className="label" htmlFor="pr">Role</label><select id="pr" className="select"><option>Backend Engineer II</option><option>Senior Data Engineer</option></select></div>
              <div><label className="label" htmlFor="pl">Offered CTC (₹ LPA)</label><input id="pl" type="number" className="input" value={pitchLpa} onChange={e => setPitchLpa(+e.target.value)} /></div>
            </div>
            <div><label className="label" htmlFor="pm">Message</label><textarea id="pm" className="textarea" defaultValue="Hi, we are scaling the event pipeline behind Kestrel’s hiring analytics and your Kafka work stood out. Hybrid in Baner, Pune, with a team of 8." /></div>
            {pitchLpa < pitch.expected ? <Callout tone="warn">Your salary is below the candidate’s stated expectation. Pitches below expectation are accepted far less often.</Callout>
              : <Callout tone="ok">Your salary meets the candidate’s expectation.</Callout>}
          </div>
        )}
      </Modal>
    </>
  )
}
