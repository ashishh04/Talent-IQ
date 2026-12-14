import { FormEvent, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BellRing, Clock3, History, Link2, LocateFixed, MapPin, Search, ShieldCheck, Sparkles, UserRound } from 'lucide-react'
import { Badge, Card, Modal } from '../../components/ui'
import { AREAS, CATEGORIES, CREATOR, MARKET, roleStatus, suggest } from '../../data/skilliq'
import { useSkill } from '../../skillStore'
import { CAT_ICON, UsageMeter, useSearchBalance } from './shared'

const EXAMPLES = ['music composer near me', 'podcast studio in Koramangala', 'food photographer within 5 km', 'sitar player near me', 'video editor remote is fine']
const RECENT = ['illustrator for cover art', 'recording studio in Jayanagar', 'social media manager']

/** Search first: the first screen is a search box, not a feed (PRD 1.3). */
export default function Discover() {
  const nav = useNavigate()
  const { savedSearches, projects, invites, visible } = useSkill()
  const bal = useSearchBalance()
  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)
  const [hi, setHi] = useState(0)
  const [place, setPlace] = useState('near')
  const [radius, setRadius] = useState(MARKET.defaultRadiusKm)
  const [consent, setConsent] = useState<'unknown' | 'granted' | 'denied'>('unknown')
  const [askLoc, setAskLoc] = useState(false)
  const pending = useRef<string | null>(null)
  const sugg = useMemo(() => suggest(q.split(' ').pop() ?? ''), [q])

  const go = (text: string, p = place) => {
    if (!text.trim()) return
    if (p === 'near' && consent !== 'granted' && !/\bin\s+[a-z]/i.test(text)) { pending.current = text; setAskLoc(true); return }
    const params = new URLSearchParams({ q: text.trim(), r: String(radius) })
    if (p !== 'near') params.set('place', p)
    nav(`/app/creator/search?${params}`)
  }
  const submit = (e: FormEvent) => { e.preventDefault(); go(q) }
  const pickSuggestion = (s: string) => { const words = q.split(' '); words[words.length - 1] = s.toLowerCase(); setQ(words.join(' ') + ' '); setFocus(false) }

  const openRoles = projects.filter(p => p.status !== 'Archived').flatMap(p => p.roles.filter(r => roleStatus(r, invites) === 'open').map(r => ({ p, r })))
  const nearby = visible.length

  return (
    <div className="col gap-20">
      <section className="cr-hero">
        <div className="row between wrap" style={{ alignItems: 'flex-start' }}>
          <div>
            <div className="eyebrow">SkillIQ · {MARKET.city}</div>
            <h1 className="mt-4">Who do you need, {CREATOR.name.split(' ')[0]}?</h1>
            <p>Describe the skill, service or space in plain words. SkillIQ searches every approved public source near you and shows one ranked list, with a link to where each provider takes enquiries.</p>
          </div>
          <Badge tone="role" lg icon={<MapPin />}>{nearby} providers indexed nearby</Badge>
        </div>
        <form className="cr-searchbox" onSubmit={submit} role="search">
          <div className="input-wrap" style={{ position: 'relative' }}>
            <Search />
            <input className="input" value={q} placeholder="Try “music composer near me”" aria-label="Describe who or what you need"
              onChange={e => { setQ(e.target.value); setHi(0) }} onFocus={() => setFocus(true)} onBlur={() => window.setTimeout(() => setFocus(false), 150)}
              onKeyDown={e => {
                if (!sugg.length || !focus) return
                if (e.key === 'ArrowDown') { e.preventDefault(); setHi(h => Math.min(sugg.length - 1, h + 1)) }
                if (e.key === 'ArrowUp') { e.preventDefault(); setHi(h => Math.max(0, h - 1)) }
                if (e.key === 'Tab') { e.preventDefault(); pickSuggestion(sugg[hi]) }
              }} />
          </div>
          <label className="cr-loc" title="Location comes from your device with consent, or a place you type (FR-S3)">
            {place === 'near' ? <LocateFixed /> : <MapPin />}
            <select value={place} onChange={e => { setPlace(e.target.value); if (e.target.value === 'near' && consent === 'unknown') setAskLoc(true) }} aria-label="Place">
              <option value="near">Near me</option>
              {AREAS.map(a => <option key={a.name} value={a.name}>{a.name}</option>)}
            </select>
          </label>
          <label className="cr-loc" title="Radius">
            <select value={radius} onChange={e => setRadius(Number(e.target.value))} aria-label="Radius">
              {[2, 5, 10, 15, 25].map(r => <option key={r} value={r}>Within {r} km</option>)}
            </select>
          </label>
          <button className="btn btn-primary btn-lg" type="submit" style={{ height: 44 }}>Search<ArrowRight /></button>
          {focus && sugg.length > 0 && (
            <div className="cr-suggest" role="listbox" aria-label="Skill suggestions">
              <div className="xs muted strong" style={{ padding: '4px 10px' }}>FROM THE SKILL TAXONOMY · Tab to complete</div>
              {sugg.map((s, i) => (
                <button key={s} type="button" className={i === hi ? 'on' : ''} onMouseDown={e => { e.preventDefault(); pickSuggestion(s) }}>
                  <span>{s}</span><span className="xs muted">{CATEGORIES.find(c => c.skills.some(x => x.name === s))?.name}</span>
                </button>
              ))}
            </div>
          )}
        </form>
        <div className="cr-examples">
          <span className="xs muted strong">TRY</span>
          {EXAMPLES.map(e => <button key={e} className="chip" onClick={() => { setQ(e); go(e) }}>{e}</button>)}
        </div>
        <div className="row wrap mt-16" style={{ gap: 18 }}>
          <div style={{ minWidth: 240, flex: '0 1 320px' }}>
            <UsageMeter label={`Searches this month · ${bal.plan} plan`} used={bal.used} limit={bal.limit} hint={<>{bal.collectionsLeft} fresh collections left. <Link to="/app/creator/billing" style={{ color: 'var(--role)', fontWeight: 600 }}>Plan & billing</Link></>} />
          </div>
          <div className="row wrap xs muted" style={{ gap: 14 }}>
            <span className="row" style={{ gap: 5 }}><Link2 width={14} />Source and verified date on every result</span>
            <span className="row" style={{ gap: 5 }}><ShieldCheck width={14} />Link out, never copy</span>
            <span className="row" style={{ gap: 5 }}><UserRound width={14} />Providers claim, correct or remove in one step</span>
          </div>
        </div>
      </section>

      <div className="grid g-main">
        <div className="col gap-16">
          <div className="row between"><h2 className="section-title">Browse by category</h2><span className="xs muted">Launch categories · {CATEGORIES.reduce((n, c) => n + c.skills.length, 0)} skills</span></div>
          <div className="grid g-3">
            {CATEGORIES.map(c => {
              const Icon = CAT_ICON[c.id]
              const count = visible.filter(l => l.skills.some(s => c.skills.some(x => x.name === s))).length
              return (
                <div key={c.id} className="cr-cat">
                  <div className="cr-cat-head"><span className="cr-cat-ico" style={{ background: c.color }}><Icon /></span><span className="grow">{c.name}</span><span className="xs muted">{count}</span></div>
                  <div className="row wrap gap-4">
                    {c.skills.map(s => <button key={s.name} className="chip" style={{ height: 28, fontSize: 12 }} onClick={() => go(s.name.toLowerCase(), place === 'near' && consent !== 'granted' ? 'Indiranagar' : place)}>{s.name}</button>)}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="col gap-16">
          <Card title={<span className="row"><Sparkles width={16} color="var(--role)" />Open roles in your projects</span>}>
            {openRoles.length === 0 ? <p className="small muted">Every role is filled or invited.</p> : (
              <div className="list">
                {openRoles.slice(0, 4).map(({ p, r }) => (
                  <div key={r.id} className="list-item">
                    <div className="grow">
                      <div className="small strong">{r.skill}</div>
                      <div className="xs muted">{p.title}</div>
                    </div>
                    <button className="btn btn-sm btn-soft" onClick={() => nav(`/app/creator/search?${new URLSearchParams({ q: r.skill.toLowerCase(), role: r.id, project: p.id, place: 'Indiranagar' })}`)}>Find<ArrowRight /></button>
                  </div>
                ))}
              </div>
            )}
          </Card>
          <Card title={<span className="row"><BellRing width={16} color="var(--role)" />Saved searches</span>} actions={<Link to="/app/creator/saved" className="btn btn-ghost btn-sm">All</Link>}>
            <div className="list">
              {savedSearches.slice(0, 3).map(s => (
                <div key={s.id} className="list-item">
                  <div className="grow">
                    <div className="small strong">“{s.query}”</div>
                    <div className="xs muted">{s.place} · {s.radiusKm} km · alerts {s.alert.toLowerCase()}</div>
                  </div>
                  {s.newCount > 0 && <Badge tone="role">{s.newCount} new</Badge>}
                  <button className="btn btn-sm" onClick={() => nav(`/app/creator/search?${new URLSearchParams({ q: s.query, r: String(s.radiusKm), ...(s.place.startsWith('Near') ? {} : { place: s.place }) })}`)}>Rerun</button>
                </div>
              ))}
            </div>
          </Card>
          <Card title={<span className="row"><History width={16} color="var(--muted-2)" />Recent</span>}>
            <div className="row wrap gap-4">
              {RECENT.map(r => <button key={r} className="chip" onClick={() => go(r, 'Indiranagar')}><Clock3 />{r}</button>)}
            </div>
          </Card>
        </div>
      </div>

      <Modal open={askLoc} onClose={() => setAskLoc(false)} title="Use your location?" subtitle="SkillIQ uses it only to measure distance for this search."
        footer={<>
          <button className="btn" onClick={() => {
            setConsent('denied'); setPlace('Indiranagar'); setAskLoc(false)
            if (pending.current) { go(pending.current, 'Indiranagar'); pending.current = null }
          }}>Don’t allow, I’ll type a place</button>
          <button className="btn btn-primary" onClick={() => {
            setConsent('granted'); setPlace('near'); setAskLoc(false)
            if (pending.current) { const t = pending.current; pending.current = null; const params = new URLSearchParams({ q: t.trim(), r: String(radius) }); nav(`/app/creator/search?${params}`) }
          }}><LocateFixed />Allow while using SkillIQ</button>
        </>}>
        <p className="small muted">Your device location is not stored on your profile or shown to providers. If you decline, search still works with a typed city or area.</p>
      </Modal>
    </div>
  )
}
