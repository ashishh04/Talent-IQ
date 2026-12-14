import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, BellRing, Bookmark, BookmarkCheck, CircleCheck, Info, List, LoaderCircle, Lock, Map as MapIcon, MapPin,
  Radar, RefreshCw, Search, SearchX, SlidersHorizontal, Sparkles, X,
} from 'lucide-react'
import { AIExplain, Badge, EmptyState, PageHeader } from '../../components/ui'
import CityMap from '../../components/CityMap'
import {
  ALL_SKILLS, AREAS, areaByName, CATEGORIES, categoryOf, distKm, HOME, parseNeed, rankScore, roleStatus, skillDef, SOURCES, suggest, THIN_THRESHOLD,
} from '../../data/skilliq'
import type { Listing, ListingType } from '../../data/skilliq'
import { useSkill } from '../../skillStore'
import { useStore } from '../../store'
import { ListingCard, RoleBadge, UpgradeModal, useListingActions, useSearchBalance } from './shared'

type Sort = 'best' | 'near' | 'fresh' | 'rating'

/** Results as a ranked list and a map, kept in step (FR-S5), with on-demand collection when stored results are thin (FR-S9). */
export default function Results() {
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const { visible, weights, job, collect, saveSearch, savedSearches, setAlert, projects, invites, recordSearch } = useSkill()
  const { toast } = useStore()
  const bal = useSearchBalance()

  const q = params.get('q') ?? ''
  const parsed = useMemo(() => parseNeed(q), [q])
  const skill = params.has('skill') ? (params.get('skill') || undefined) : parsed.skill
  const placeName = params.get('place') ?? (parsed.place === HOME.label ? 'near' : parsed.place)
  const area = placeName === 'near' ? undefined : areaByName(placeName)
  const center = area ? { x: area.x, y: area.y } : { x: HOME.x, y: HOME.y }
  const radiusKm = Number(params.get('r') ?? parsed.radiusKm)
  const type = (params.get('type') ?? '') as ListingType | ''
  const remote = params.has('remote') ? params.get('remote') === '1' : parsed.remote
  const roleId = params.get('role') ?? undefined
  const projectId = params.get('project') ?? undefined
  const project = projects.find(p => p.id === projectId)
  const role = project?.roles.find(r => r.id === roleId)

  const [text, setText] = useState(q)
  const [cat, setCat] = useState('')
  const [src, setSrc] = useState('')
  const [claimedOnly, setClaimedOnly] = useState(false)
  const [within, setWithin] = useState(0)
  const [sort, setSort] = useState<Sort>('best')
  const [why, setWhy] = useState(false)
  const [sel, setSel] = useState<string | undefined>()
  const [mapOpen, setMapOpen] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const [upgrade, setUpgrade] = useState<null | 'search' | 'collect'>(null)
  const [noCollections, setNoCollections] = useState(false)
  const cards = useRef<Record<string, HTMLDivElement | null>>({})
  const counted = useRef<string | null>(null)
  const searchOk = useRef(true)
  const autoCollected = useRef<string | null>(null)
  const wantAlert = useRef<string | null>(null)
  const actions = useListingActions({ projectId: project?.id, roleId: role?.id })

  useEffect(() => { setText(q) }, [q])

  // Count each distinct submitted query once against the plan (FR-S16).
  useEffect(() => {
    if (!q || counted.current === q) return
    counted.current = q
    const ok = recordSearch()
    searchOk.current = ok
    setBlocked(!ok)
    if (!ok) setUpgrade('search')
  }, [q]) // eslint-disable-line react-hooks/exhaustive-deps

  const base = useMemo(() => visible.filter(l => {
    if (skill && !l.skills.includes(skill)) return false
    if (type && l.type !== type) return false
    if (cat && !l.skills.some(s => categoryOf(s)?.id === cat)) return false
    if (src && !l.sources.some(s => s.sourceId === src)) return false
    if (claimedOnly && !l.claimed) return false
    if (within && l.verifiedDays > within) return false
    if (distKm(l, center) > radiusKm && !(remote && l.remoteOk)) return false
    return true
  }), [visible, skill, type, cat, src, claimedOnly, within, center.x, center.y, radiusKm, remote]) // eslint-disable-line react-hooks/exhaustive-deps

  const need = { skill, center, radiusKm }
  const results = useMemo(() => {
    const score = (l: Listing) => rankScore(l, need, weights)
    const stored = base.filter(l => !l.fresh)
    const fresh = base.filter(l => l.fresh)
    const cmp: Record<Sort, (a: Listing, b: Listing) => number> = {
      best: (a, b) => score(b) - score(a),
      near: (a, b) => distKm(a, center) - distKm(b, center),
      fresh: (a, b) => a.verifiedDays - b.verifiedDays,
      rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
    }
    return [...stored.sort(cmp[sort]), ...fresh]
  }, [base, sort, weights, skill, center.x, center.y, radiusKm]) // eslint-disable-line react-hooks/exhaustive-deps

  const storedCount = base.filter(l => !l.fresh).length
  const myJob = job && skill && job.skill === skill ? job : null
  const running = myJob && (myJob.state === 'queued' || myJob.state === 'running')

  const runCollect = () => {
    if (!skill) return
    const ok = collect(skill)
    if (!ok) { setNoCollections(true); setUpgrade('collect') }
  }

  // Nothing stored: start a fresh collection right away (PRD 3.1). One to two results: offer it.
  useEffect(() => {
    if (blocked || !searchOk.current || !skill || storedCount > 0 || myJob) return
    const key = `${q}|${skill}`
    if (autoCollected.current === key) return
    autoCollected.current = key
    const ok = collect(skill)
    if (!ok) setNoCollections(true)
  }, [skill, storedCount, blocked, q]) // eslint-disable-line react-hooks/exhaustive-deps

  // "Notify me": the store saves the search first, then the alert is switched on.
  useEffect(() => {
    if (!wantAlert.current) return
    const s = savedSearches.find(x => x.query === wantAlert.current)
    if (s && s.alert === 'Off') { setAlert(s.id, 'Weekly'); wantAlert.current = null }
  }, [savedSearches, setAlert])

  const set = (k: string, v: string | null) => {
    const next = new URLSearchParams(params)
    if (v === null) next.delete(k); else next.set(k, v)
    setParams(next, { replace: true })
  }
  const clearAll = () => {
    setCat(''); setSrc(''); setClaimedOnly(false); setWithin(0)
    const next = new URLSearchParams()
    for (const k of ['q', 'role', 'project']) { const v = params.get(k); if (v) next.set(k, v) }
    setParams(next, { replace: true })
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const next = new URLSearchParams({ q: text.trim() })
    if (roleId && projectId) { next.set('role', roleId); next.set('project', projectId) }
    setParams(next)
  }
  const select = (id: string, scroll?: boolean) => {
    setSel(id)
    if (scroll) cards.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  const placeLabel = placeName === 'near' ? 'near you' : `in ${placeName}`
  const saved = savedSearches.some(s => s.query.toLowerCase() === q.toLowerCase())
  const filtersOn = !!(cat || src || claimedOnly || within || params.has('skill') || params.has('type') || params.has('place') || params.has('r') || params.has('remote'))
  const selListing = results.find(l => l.id === sel)
  const sameCat = skill ? categoryOf(skill)?.skills.filter(s => s.name !== skill).slice(0, 3) ?? [] : []
  const unknownWords = !skill && parsed.rest ? suggest(parsed.rest.split(' ').filter(Boolean).pop() ?? '', 4) : []

  if (blocked) {
    return (
      <div className="col gap-16">
        <PageHeader title="Search limit reached" subtitle={`You have used all ${bal.limit} searches on the ${bal.plan} plan this month. The allowance resets on 1 January.`} />
        <EmptyState icon={<Lock />} title="Upgrade to keep searching" action={
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => setUpgrade('search')}><Sparkles />See plans</button>
            <button className="btn" onClick={() => { if (recordSearch()) { searchOk.current = true; setBlocked(false) } else setUpgrade('search') }}><RefreshCw />Run this search</button>
          </div>}>
          Your shortlists, projects and saved searches stay available. Upgrading takes effect immediately.
        </EmptyState>
        {upgrade && <UpgradeModal onClose={() => setUpgrade(null)} reason="Search allowance used up for this month (FR-S16)." />}
      </div>
    )
  }

  return (
    <div className="col gap-12">
      {role && project && (
        <div className="cr-rolebanner">
          <Link to={`/app/creator/projects/${project.id}`} className="btn btn-sm" style={{ background: 'rgba(255,255,255,.1)', color: '#fff', borderColor: 'transparent' }}><ArrowLeft />Project</Link>
          <span className="grow small">Filling <b>{role.skill}</b> for <b>{project.title}</b>. Skill and place came from the role. Invite people straight to it.</span>
          <RoleBadge s={roleStatus(role, invites)} />
        </div>
      )}

      <form onSubmit={submit} className="row" role="search">
        <div className="input-wrap grow"><Search /><input className="input" value={text} onChange={e => setText(e.target.value)} aria-label="Search in plain words" placeholder="Describe who or what you need" /></div>
        <button className="btn btn-primary" type="submit">Search</button>
      </form>

      <div className="cr-chips" aria-label="What SkillIQ understood">
        <span className="xs muted strong" style={{ marginRight: 2 }}>UNDERSTOOD AS</span>
        <label className={'cr-chip' + (skill ? ' on' : '')}>
          <span className="k">Skill</span>
          <select value={skill ?? ''} onChange={e => set('skill', e.target.value)} aria-label="Skill">
            <option value="">Any skill</option>
            {CATEGORIES.map(c => <optgroup key={c.id} label={c.name}>{c.skills.map(s => <option key={s.name} value={s.name}>{s.name}</option>)}</optgroup>)}
          </select>
        </label>
        <label className={'cr-chip' + (type ? ' on' : '')}>
          <span className="k">Type</span>
          <select value={type} onChange={e => set('type', e.target.value || null)} aria-label="Listing type">
            <option value="">Any</option><option>Person</option><option>Business</option><option>Space</option>
          </select>
        </label>
        <label className="cr-chip on">
          <MapPin />
          <select value={placeName} onChange={e => set('place', e.target.value)} aria-label="Place">
            <option value="near">Near me · Indiranagar</option>
            {AREAS.map(a => <option key={a.name} value={a.name}>{a.name}</option>)}
          </select>
        </label>
        <label className="cr-chip on">
          <span className="k">Within</span>
          <select value={radiusKm} onChange={e => set('r', e.target.value)} aria-label="Radius">
            {[2, 5, 10, 15, 25].map(r => <option key={r} value={r}>{r} km</option>)}
          </select>
        </label>
        {(!skill || skillDef(skill)?.remoteOk) && (
          <button type="button" className={'cr-chip' + (remote ? ' on' : '')} style={{ paddingRight: 10 }} onClick={() => set('remote', remote ? '0' : '1')} aria-pressed={remote}>
            {remote ? <CircleCheck /> : null}Remote is fine
          </button>
        )}
        <span className="grow" />
        <button type="button" className="btn btn-sm cr-maptoggle" onClick={() => setMapOpen(o => !o)}>{mapOpen ? <List /> : <MapIcon />}{mapOpen ? 'Hide map' : 'Show map'}</button>
      </div>

      <div className="cr-filters">
        <SlidersHorizontal width={15} color="var(--muted-2)" />
        <select className="select" value={cat} onChange={e => setCat(e.target.value)} aria-label="Category">
          <option value="">All categories</option>
          {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="select" value={src} onChange={e => setSrc(e.target.value)} aria-label="Source">
          <option value="">All sources</option>
          {SOURCES.filter(s => s.status === 'Approved').map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <select className="select" value={within} onChange={e => setWithin(Number(e.target.value))} aria-label="Verified within">
          <option value={0}>Verified any time</option><option value={7}>Verified in 7 days</option><option value={30}>Verified in 30 days</option>
        </select>
        <label className="check small"><input type="checkbox" checked={claimedOnly} onChange={e => setClaimedOnly(e.target.checked)} />Claimed only</label>
        <span className="grow" />
        {filtersOn && <button className="btn btn-ghost btn-sm" onClick={clearAll}><X />Clear all</button>}
      </div>

      <PageHeader
        title={<>{results.length} {skill ? `${skill.toLowerCase()} listing${results.length === 1 ? '' : 's'}` : `provider${results.length === 1 ? '' : 's'}`} {placeLabel}</>}
        subtitle={<>Within {radiusKm} km{remote ? ', plus remote-friendly providers further away' : ''}. People, businesses and spaces from {SOURCES.filter(s => s.status === 'Approved').length} approved sources, each linked to its source.</>}
        actions={<>
          <div style={{ position: 'relative' }}>
            <div className="row">
              <select className="select" style={{ height: 34, width: 'auto' }} value={sort} onChange={e => setSort(e.target.value as Sort)} aria-label="Sort">
                <option value="best">Best match</option><option value="near">Nearest</option><option value="fresh">Most recently verified</option><option value="rating">Highest rated</option>
              </select>
              <button className="btn btn-ghost btn-sm" onClick={() => setWhy(w => !w)} aria-expanded={why}><Info />Why this order?</button>
            </div>
            {why && (
              <div className="cr-pop">
                <div className="row between"><span className="strong small">How Best match ranks</span><button className="btn btn-ghost btn-icon btn-sm" onClick={() => setWhy(false)} aria-label="Close"><X /></button></div>
                {(Object.entries(weights) as [string, number][]).map(([k, v]) => (
                  <div key={k} className="cr-weight"><span className="muted" style={{ textTransform: 'capitalize' }}>{k === 'claimed' ? 'Claimed profile' : k}</span><div className="bar thin"><span style={{ width: `${v * 2.5}%` }} /></div><b>{v}</b></div>
                ))}
                <div className="xs muted mt-8">Weights are set by SkillIQ administrators. Featured listings are labelled and never change the order. Age, gender, religion and other sensitive traits are never inferred or used.</div>
              </div>
            )}
          </div>
          <button className="btn" onClick={() => { saveSearch(q, placeName === 'near' ? 'Near me · Indiranagar' : placeName, radiusKm); toast(saved ? 'Already saved' : <>Search saved. Rerun it any time from <b>Saved searches</b>.</>) }} disabled={!q}>
            {saved ? <BookmarkCheck color="var(--role)" /> : <Bookmark />}{saved ? 'Saved' : 'Save search'}
          </button>
        </>} />

      {!skill && q && (
        <AIExplain>
          {unknownWords.length ? <>I couldn’t match “{parsed.rest}” to one skill, so these are all providers {placeLabel}. Did you mean {unknownWords.map((s, i) => <span key={s}>{i > 0 && ', '}<button className="btn btn-ghost btn-sm" style={{ height: 22, padding: '0 4px', color: 'var(--role)' }} onClick={() => set('skill', s)}>{s}</button></span>)}?</>
            : <>No skill in your words, so these are all providers {placeLabel}. Pick a skill above to narrow it down.</>}
        </AIExplain>
      )}
      {skill && q && !params.has('skill') && (
        <AIExplain>I read “{q}” as <b>{skill}</b> ({skillDef(skill)?.type}) {placeLabel}, within {radiusKm} km. Change any chip above if that’s wrong.</AIExplain>
      )}

      {myJob && (
        <div className="cr-job" aria-live="polite">
          <div className="row between wrap">
            <span className="row strong small">
              {running ? <LoaderCircle className="spin" width={16} color="var(--role)" /> : <Radar width={16} color="var(--role)" />}
              {myJob.state === 'queued' ? 'Fresh collection queued' : myJob.state === 'running' ? `Collecting ${skill?.toLowerCase()} listings from approved sources…` : myJob.state === 'failed' ? 'Collection failed. Stored results are still shown.' : `Collection done: ${myJob.found} new listing${myJob.found === 1 ? '' : 's'} added`}
            </span>
            <span className="xs muted">{running ? 'You can leave this page; new results keep arriving.' : 'New results are marked “Just collected”.'}</span>
          </div>
          <div className="cr-job-src">
            {myJob.sources.map((s, i) => (
              <span key={s}>{running && i >= myJob.found ? <LoaderCircle className="spin" /> : <CircleCheck color="var(--ok)" />}{s}</span>
            ))}
          </div>
        </div>
      )}
      {!myJob && skill && storedCount > 0 && storedCount < THIN_THRESHOLD && (
        <div className="callout callout-info">
          <Radar />
          <div className="grow">Only {storedCount} stored result{storedCount === 1 ? '' : 's'} for {skill.toLowerCase()} {placeLabel}. A fresh collection checks approved sources again and adds anything new.</div>
          <button className="btn btn-sm btn-primary" onClick={runCollect}><RefreshCw />Collect more · {bal.collectionsLeft} left</button>
        </div>
      )}
      {noCollections && !myJob && (
        <div className="callout callout-warn"><Lock /><div className="grow">No fresh collections left on the {bal.plan} plan this month. Stored results are still shown.</div><button className="btn btn-sm" onClick={() => setUpgrade('collect')}>Upgrade</button></div>
      )}

      <div className="cr-split">
        <div className="col gap-12">
          {results.length === 0 && !running && (
            <EmptyState icon={<SearchX />} title={`No ${skill ? skill.toLowerCase() : 'provider'} ${placeLabel} yet`}>
              <span>Try one of these instead. You can also ask to be told when one appears.</span>
              <span className="row wrap mt-12" style={{ justifyContent: 'center', display: 'flex' }}>
                {radiusKm < 25 && <button className="btn btn-sm" onClick={() => set('r', '25')}><MapPin />Widen to 25 km</button>}
                {skill && skillDef(skill)?.remoteOk && !remote && <button className="btn btn-sm" onClick={() => set('remote', '1')}>Include remote-friendly</button>}
                {sameCat.map(s => <button key={s.name} className="btn btn-sm" onClick={() => set('skill', s.name)}>Try {s.name.toLowerCase()}</button>)}
                {filtersOn && <button className="btn btn-sm" onClick={clearAll}><X />Clear filters</button>}
                <button className="btn btn-sm btn-primary" onClick={() => { wantAlert.current = q; saveSearch(q, placeName === 'near' ? 'Near me · Indiranagar' : placeName, radiusKm); toast('Saved with a weekly alert. We’ll tell you when a match appears.') }}><BellRing />Notify me</button>
              </span>
            </EmptyState>
          )}
          {results.map(l => (
            <ListingCard key={l.id} l={l} center={center} selected={sel === l.id} onSelect={() => select(l.id)}
              cardRef={el => { cards.current[l.id] = el }}
              actions={<>
                {actions.buttons(l, { compact: true, inviteLabel: role ? `Invite to ${role.skill.toLowerCase()}` : 'Invite' })}
                <button className="btn btn-sm btn-ghost" onClick={() => nav(`/app/creator/listing/${l.id}`)}>Details<ArrowRight /></button>
              </>} />
          ))}
          {results.length > 0 && <div className="xs muted" style={{ textAlign: 'center', padding: 8 }}>Showing every match within {radiusKm} km. Stored results load in under 3 seconds; anything older than 30 days is marked.</div>}
        </div>

        <aside className={'cr-mapcol' + (mapOpen ? ' open' : '')} aria-label="Map of results">
          <CityMap listings={results} selected={sel} onSelect={id => select(id, true)} center={center} radiusKm={radiusKm} />
          {selListing ? (
            <div className="card card-pad" style={{ padding: 14 }}>
              <div className="row between"><span className="strong">{selListing.name}</span><Badge tone="outline">{selListing.type}</Badge></div>
              <div className="xs muted mt-4">{selListing.area}{selListing.precision !== 'exact' ? ' · shown as an area, not an address' : ''} · {distKm(selListing, center)} km</div>
              <div className="row mt-12"><Link to={`/app/creator/listing/${selListing.id}`} className="btn btn-sm btn-primary">Open details<ArrowRight /></Link></div>
            </div>
          ) : <div className="xs muted" style={{ textAlign: 'center' }}>Select a pin or a card. People appear as areas, never street addresses.</div>}
        </aside>
      </div>

      {actions.modals}
      {upgrade && <UpgradeModal onClose={() => setUpgrade(null)} reason={upgrade === 'collect' ? 'Fresh collections used up for this month.' : 'Search allowance used up for this month (FR-S16).'} />}
    </div>
  )
}
