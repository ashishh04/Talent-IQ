import { CSSProperties, FormEvent, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, BadgeCheck, Bookmark, Building2, Check, CircleCheck, Clapperboard, Compass, EyeOff, FolderKanban, HardDrive, Layers,
  Link as LinkIcon, LocateFixed, MailPlus, MapPin, Megaphone, Mic, Music, Palette, PenLine, Search, Send, ShieldCheck, Sparkles, Trash, UserCheck, Users,
} from 'lucide-react'
import Logo, { PORTAL_NAME } from '../../components/Logo'
import ProductBar from '../../components/ProductBar'
import CityMap from '../../components/CityMap'
import { ReleaseTag, VerifyBadge } from '../../components/ui'
import { CATEGORIES, distKm, HOME, LISTINGS, PLANS, suggest } from '../../data/skilliq'
import '../landing/landing.css'
import './skilliq.css'

const EXAMPLES = ['music composer near me', 'podcast studio in Koramangala', 'food photographer within 5 km', 'video editor, remote is fine']
const HERO_IDS = ['l-kabir', 'l-tara', 'l-echo', 'l-bassline', 'l-zoya', 'l-frame', 'l-sana', 'l-ravi']
const CAT_ICON: Record<string, typeof Music> = { music: Music, video: Clapperboard, writing: PenLine, design: Palette, marketing: Megaphone, spaces: Mic }

const STEPS = [
  { icon: Search, t: 'Search in plain words', s: 'Type a need and a place. SkillIQ reads the skill, listing type, place and radius as chips you can edit.', r: 'P1' },
  { icon: Compass, t: 'Compare on a list and a map', s: 'People, businesses and spaces in one ranked list, in step with the map, each with its sources.', r: 'P1' },
  { icon: Bookmark, t: 'Shortlist', s: 'Save listings with private notes. Save the search and get an alert when new providers match.', r: 'P1' },
  { icon: MailPlus, t: 'Invite and team up', s: 'Create a project with roles, invite people to each role and see who accepted.', r: 'P1' },
  { icon: HardDrive, t: 'Shared space', s: 'Files, drafts and compositions with versions, comments and an ownership record.', r: 'P2' },
  { icon: Send, t: 'Publish with credits', s: 'Publish to your own channels, with every contributor credited.', r: 'P3' },
] as const

const PRINCIPLES = [
  { icon: Search, t: 'Search first', s: 'The first screen is a search box, not a feed.' },
  { icon: LocateFixed, t: 'Local by default', s: 'Every query has a place and a distance. Skills that need no presence can include remote results.' },
  { icon: LinkIcon, t: 'Link, do not copy', s: 'SkillIQ points to the provider’s own page for contact and detail.' },
  { icon: Layers, t: 'Provenance on every result', s: 'Each card shows where it was found and how recently it was verified.' },
  { icon: UserCheck, t: 'Providers stay in control', s: 'Claim, correct and remove are one step each.' },
]

/** SkillIQ product page: find people, skills and spaces nearby, then build the team (SkillIQ BRD and PRD). */
export default function SkillLanding() {
  const nav = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)
  const [sel, setSel] = useState('l-kabir')

  useEffect(() => {
    window.scrollTo(0, 0)
    const f = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', f)
    return () => window.removeEventListener('scroll', f)
  }, [])

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  const search = (text: string) => nav(`/app/creator/search?q=${encodeURIComponent(text.trim() || 'music composer near me')}`)
  const submit = (e: FormEvent) => { e.preventDefault(); search(q) }
  const hints = focus ? suggest(q) : []

  const heroListings = LISTINGS.filter(l => HERO_IDS.includes(l.id))
  const card = LISTINGS.find(l => l.id === sel) ?? LISTINGS[0]
  const perCat = (id: string) => LISTINGS.filter(l => CATEGORIES.find(c => c.id === id)?.skills.some(s => l.skills.includes(s.name))).length

  return (
    <div className="ld sl">
      <ProductBar />
      <header className={'ld-nav' + (scrolled ? ' scrolled' : '')}>
        <div className="ld-wrap">
          <Link to="/skilliq" className="ld-brand"><Logo size={30} product="skill" /> SkillIQ</Link>
          <nav className="ld-links">
            <a href="#how" onClick={e => { e.preventDefault(); go('how') }}>How it works</a>
            <a href="#categories" onClick={e => { e.preventDefault(); go('categories') }}>Categories</a>
            <a href="#providers" onClick={e => { e.preventDefault(); go('providers') }}>For providers</a>
            <a href="#trust" onClick={e => { e.preventDefault(); go('trust') }}>Trust</a>
            <a href="#pricing" onClick={e => { e.preventDefault(); go('pricing') }}>Pricing</a>
            <a href="#roadmap" onClick={e => { e.preventDefault(); go('roadmap') }}>Roadmap</a>
          </nav>
          <div className="grow" />
          <Link to="/app/provider/claim" className="btn btn-ghost">I offer a skill</Link>
          <Link to="/skilliq/start" className="btn btn-primary">Get started</Link>
        </div>
      </header>

      {/* ------------------------------------------------ hero */}
      <section className="ld-hero">
        <div className="ld-wrap">
          <div>
            <span className="ld-pill"><b>Phase 1</b> Now in alpha in Bengaluru</span>
            <h1 className="ld-h1">Find the <em>people, skills and spaces</em> you need nearby. Then build the team.</h1>
            <p className="ld-sub">
              A composer for your reel, a studio for your podcast, an editor for your blog. SkillIQ searches public listings across
              the web in one go, shows who is near you and how to reach them, and turns your shortlist into a project team.
            </p>

            <form className="sl-search" onSubmit={submit} role="search">
              <Search className="sl-search-ic" />
              <input value={q} onChange={e => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)}
                placeholder="music composer near me" aria-label="What do you need, and where?" />
              <span className="sl-near"><MapPin width={14} />{HOME.label}</span>
              <button className="btn btn-primary" type="submit">Search</button>
              {hints.length > 0 && (
                <div className="sl-hints" role="listbox">
                  {hints.map(h => (
                    <button key={h} type="button" role="option" aria-selected="false" onMouseDown={() => search(`${h} near me`)}>
                      <Search width={14} />{h} <span className="muted">near me</span>
                    </button>
                  ))}
                </div>
              )}
            </form>
            <div className="sl-examples">
              <span className="small muted">Try</span>
              {EXAMPLES.map(x => <button key={x} className="chip" onClick={() => search(x)}>{x}</button>)}
            </div>
            <div className="row wrap gap-12 mt-24">
              <Link to="/app/creator" className="btn btn-primary btn-lg">Start searching <ArrowRight /></Link>
              <Link to="/app/provider/claim" className="btn btn-lg">I offer a skill</Link>
            </div>
          </div>

          <div className="sl-visual" aria-label="Product preview">
            <CityMap listings={heroListings} selected={sel} onSelect={setSel} radiusKm={10} className="sl-map" />
            <div className="ld-float sl-result">
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <div>
                  <div className="bold" style={{ fontSize: 15.5 }}>{card.name}</div>
                  <div className="small muted">{card.skills[0]} · {card.area} · {distKm(card, HOME)} km</div>
                </div>
                {card.claimed
                  ? <span className="badge badge-ok"><BadgeCheck />Claimed</span>
                  : <span className="badge badge-outline">Not claimed</span>}
              </div>
              <p className="small mt-8" style={{ color: 'var(--ink-2)' }}>{card.summary}</p>
              <div className="row wrap gap-4 mt-8">
                {card.sources.map(s => <span key={s.url} className="badge"><Layers />{s.url.split('/')[0]}</span>)}
                <span className={'badge ' + (card.verifiedDays > 30 ? 'badge-warn' : 'badge-info')}>Verified {card.verifiedDays} days ago</span>
                {card.talentVerified && <VerifyBadge level={card.talentVerified.level} source={`Talent-IQ · ${card.talentVerified.skill}`} />}
              </div>
              <div className="row gap-8 mt-12">
                <button className="btn btn-sm" onClick={() => nav('/app/creator/search?q=' + encodeURIComponent(`${card.skills[0]} near me`))}><Bookmark />Shortlist</button>
                <button className="btn btn-sm btn-primary" onClick={() => nav('/app/creator/projects')}><MailPlus />Invite to a project</button>
                <span className="xs muted grow right">{card.contactRoute.label} ↗</span>
              </div>
            </div>
            <div className="ld-float sl-team">
              <div className="row gap-8 mb-8"><FolderKanban width={16} color="#db2777" /><span className="bold small">Monsoon Food Trail</span></div>
              {[['Video editor', 'filled'], ['Cinematographer', 'filled'], ['Composer', 'invited'], ['Podcast studio', 'open']].map(([r, st]) => (
                <div key={r} className="row between small" style={{ padding: '3px 0' }}>
                  <span>{r}</span><span className={'sl-st ' + st}>{st}</span>
                </div>
              ))}
              <div className="xs muted mt-4">2 of 6 roles filled</div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ kpis */}
      <div className="ld-wrap">
        <div className="ld-kpis">
          <div><div className="v">&lt; 5 min</div><div className="l">from first search to a saved shortlist</div></div>
          <div><div className="v">1 search</div><div className="l">across maps, directories, portfolios and platform APIs</div></div>
          <div><div className="v">100%</div><div className="l">of results show their source and verified date</div></div>
          <div><div className="v">72 h</div><div className="l">to remove any listing, no account needed</div></div>
        </div>
      </div>

      {/* ------------------------------------------------ problem */}
      <section className="ld-sec">
        <div className="ld-wrap">
          <div className="ld-eyebrow">The problem</div>
          <h2 className="ld-h2">A creator rarely has every skill a piece of work needs.</h2>
          <p className="ld-lead">An influencer needs a composer, a podcaster needs a studio, a blogger needs an editor. Today that means searching several sites by hand, mostly for strangers.</p>
          <div className="ld-problem">
            {[
              { v: '6+', t: 'Talent is scattered', s: 'Social platforms, marketplaces, directories, maps and personal sites. No single search covers them.', fix: 'One ranked result from approved sources' },
              { v: '0 km', t: 'Search ignores distance', s: 'Most sources search by keyword or follower count, not by skill near you.', fix: 'Every query has a place and a radius' },
              { v: '?', t: 'Who is reachable?', s: 'You cannot tell who is active, takes outside work, or how to contact them without opening every profile.', fix: 'Verified date and a contact route on every card' },
              { v: '2×', t: 'Spaces live elsewhere', s: 'Studios and podcast rooms are listed apart from people, so a team takes two searches.', fix: 'People, businesses and spaces in one list' },
            ].map(p => (
              <div key={p.t}>
                <div className="v">{p.v}</div>
                <div className="t">{p.t}</div>
                <div className="s">{p.s}</div>
                <div className="fix"><CircleCheck />{p.fix}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ how it works */}
      <section className="ld-sec alt" id="how">
        <div className="ld-wrap">
          <div className="ld-eyebrow">How it works</div>
          <h2 className="ld-h2">From a plain-words search to a working team, in one place.</h2>
          <p className="ld-lead">Phase 1 covers discovery, contact, projects and teams. Shared storage and publishing follow once search works.</p>
          <div className="sl-steps">
            {STEPS.map((s, i) => {
              const Icon = s.icon
              return (
                <div key={s.t} className={'sl-step' + (s.r !== 'P1' ? ' later' : '')}>
                  <div className="row between">
                    <span className="sl-step-n">{i + 1}</span>
                    <ReleaseTag r={s.r} />
                  </div>
                  <div className="sl-step-ic"><Icon /></div>
                  <h4>{s.t}</h4>
                  <p>{s.s}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ categories */}
      <section className="ld-sec" id="categories">
        <div className="ld-wrap">
          <div className="ld-eyebrow">Launch categories</div>
          <h2 className="ld-h2">Six categories of people, businesses and spaces.</h2>
          <p className="ld-lead">A three-level taxonomy, from category to skill to speciality, with the everyday words people actually type.</p>
          <div className="sl-cats">
            {CATEGORIES.map(c => {
              const Icon = CAT_ICON[c.id] ?? Sparkles
              return (
                <button key={c.id} className="sl-cat" onClick={() => search(`${c.skills[0].name.toLowerCase()} near me`)} style={{ '--c': c.color } as CSSProperties}>
                  <span className="sl-cat-ic"><Icon /></span>
                  <div className="grow">
                    <h4>{c.name}</h4>
                    <div className="row wrap gap-4 mt-8">{c.skills.map(s => <span key={s.name} className="sl-skill">{s.name}</span>)}</div>
                    <div className="xs muted mt-8">{perCat(c.id)} sample listings · search {c.skills[0].name.toLowerCase()} <ArrowRight width={12} style={{ verticalAlign: -2 }} /></div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ principles */}
      <section className="ld-sec alt">
        <div className="ld-wrap">
          <div className="ld-eyebrow">Product principles</div>
          <h2 className="ld-h2">Built to be useful and fair to the people it lists.</h2>
          <div className="sl-principles">
            {PRINCIPLES.map(p => {
              const Icon = p.icon
              return (
                <div key={p.t} className="ld-diff">
                  <div className="ic"><Icon /></div>
                  <h4>{p.t}</h4>
                  <p>{p.s}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ providers */}
      <section className="ld-sec" id="providers">
        <div className="ld-wrap sl-split">
          <div>
            <div className="ld-eyebrow">For providers</div>
            <h2 className="ld-h2">Already listed? Claim it, correct it or remove it.</h2>
            <p className="ld-lead">Musicians, editors, studios and agencies are found by local creators through their own pages. Claiming your listing is free and puts you in control.</p>
            <div className="col mt-24" style={{ gap: 12 }}>
              {[
                { icon: BadgeCheck, t: 'Claim', s: 'Prove you control one of the listing’s sources: sign in with that service, place a code on your page, or use an email at your business domain.' },
                { icon: PenLine, t: 'Correct', s: 'Edit skills, summary, availability, location precision and which sources show. Your edits override anything collected.' },
                { icon: EyeOff, t: 'Hide or remove', s: 'One step either way. A removed listing goes on a suppression list, so later collection never brings it back.' },
              ].map(x => {
                const Icon = x.icon
                return (
                  <div key={x.t} className="sl-ctl">
                    <span className="sl-ctl-ic"><Icon /></span>
                    <div><div className="strong">{x.t}</div><div className="small muted">{x.s}</div></div>
                  </div>
                )
              })}
            </div>
            <div className="row wrap gap-12 mt-24">
              <Link to="/app/provider/claim" className="btn btn-primary btn-lg">Claim my listing <ArrowRight /></Link>
              <Link to="/remove" className="btn btn-lg"><Trash />Remove a listing</Link>
            </div>
          </div>
          <div className="sl-profile">
            <div className="row between" style={{ alignItems: 'flex-start' }}>
              <div className="row gap-12">
                <span className="sl-av">KM</span>
                <div>
                  <div className="bold" style={{ fontSize: 16 }}>Kabir Menon</div>
                  <div className="small muted">Composer and sound designer · Indiranagar</div>
                </div>
              </div>
              <span className="badge badge-ok"><BadgeCheck />Claimed</span>
            </div>
            <div className="row wrap gap-4 mt-12">
              <span className="badge badge-role">Short-form video scoring</span>
              <span className="badge">Area only, never a street pin</span>
              <VerifyBadge level="assessed" source="Talent-IQ · Music production" />
            </div>
            <div className="grid g-3 mt-16" style={{ gap: 10 }}>
              <div className="sl-mini"><div className="v">312</div><div className="l">search appearances this month</div></div>
              <div className="sl-mini"><div className="v">2</div><div className="l">invitations waiting</div></div>
              <div className="sl-mini"><div className="v">4.9</div><div className="l">rating from co-members</div></div>
            </div>
            <div className="sl-srcs mt-16">
              <div className="xs muted strong mb-8">VISIBLE SOURCES</div>
              {['music.example/artist/kabir-menon', 'kabirmenon.example'].map(s => (
                <div key={s} className="row between small" style={{ padding: '4px 0' }}><span className="sl-mono">{s}</span><span className="sl-toggle on" /></div>
              ))}
            </div>
            <div className="xs muted mt-12">Contact goes through his portfolio contact form. SkillIQ never stores private phone numbers or emails.</div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ trust */}
      <section className="ld-sec alt" id="trust">
        <div className="ld-wrap">
          <div className="ld-band sl-band">
            <div className="ld-eyebrow" style={{ color: '#f9a8d4' }}>Trust and data</div>
            <h2 className="ld-h2">It lists real people, so lawful sourcing comes first.</h2>
            <p className="ld-lead" style={{ color: '#94a3b8', position: 'relative', zIndex: 1 }}>
              Every source is approved before a single page is collected, and anyone can have a listing removed.
            </p>
            <div className="ld-promises">
              {[
                { icon: ShieldCheck, t: 'Approved public sources only', s: 'Official APIs and licensed data first. No logins, no access-control bypass, no sites whose terms forbid it.', br: 'CR-1 · CR-2 · CR-3' },
                { icon: EyeOff, t: 'No private contact details', s: 'Private phones, private emails and home addresses are dropped at ingestion. People show by area, not street.', br: 'CR-4 · CR-5' },
                { icon: Trash, t: 'Remove without an account', s: 'Hidden the moment you ask, deleted within 72 hours, and never recreated by later collection.', br: 'CR-6 · CR-7' },
                { icon: Users, t: 'Adults only, no spam', s: 'No listing or account for anyone under 18. Invitations name the sender, carry an opt-out and are rate-limited.', br: 'CR-8 · CR-10' },
              ].map(p => {
                const Icon = p.icon
                return (
                  <div key={p.t} className="ld-promise">
                    <div className="ic"><Icon /></div>
                    <h4>{p.t}</h4>
                    <p>{p.s}</p>
                    <div className="br">{p.br}</div>
                  </div>
                )
              })}
            </div>
            <div className="row wrap gap-12 mt-24" style={{ position: 'relative', zIndex: 1 }}>
              <Link to="/remove" className="btn btn-lg"><Trash />Request removal of a listing</Link>
              <span className="small" style={{ color: '#94a3b8' }}>AI reads and classifies public text. It never invents a listing, a location or a contact detail.</span>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ portal */}
      <section className="ld-sec">
        <div className="ld-wrap">
          <div className="sl-portal">
            <div className="row gap-8"><Logo size={34} product="platform" /><span className="ld-eyebrow" style={{ color: 'var(--navy)' }}>Part of {PORTAL_NAME}</span></div>
            <h2 className="ld-h2" style={{ marginTop: 14 }}>One account for hiring and for creating.</h2>
            <p className="ld-lead">SkillIQ and Talent-IQ share one account and one skills graph. A skill you verify in your Talent-IQ Passport shows on your SkillIQ listing, and a company hiring on Talent-IQ can find short-term creative help on SkillIQ without a new sign-up.</p>
            <div className="sl-portal-grid">
              <Link to="/talent" className="sl-prod">
                <Logo size={28} product="talent" />
                <div><div className="strong">Talent-IQ</div><div className="small muted">Verified hiring: Talent Passport, explained matches, every application answered</div></div>
                <ArrowRight className="arr" />
              </Link>
              <div className="sl-prod here">
                <Logo size={28} product="skill" />
                <div><div className="strong">SkillIQ <span className="xs muted">· you are here</span></div><div className="small muted">Find collaborators, studios and services nearby, then team up</div></div>
              </div>
              <Link to="/" className="sl-prod">
                <Building2 className="ico" />
                <div><div className="strong">{PORTAL_NAME} home</div><div className="small muted">Both products, one place, every workspace</div></div>
                <ArrowRight className="arr" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ pricing */}
      <section className="ld-sec alt" id="pricing">
        <div className="ld-wrap">
          <div className="ld-eyebrow">Pricing</div>
          <h2 className="ld-h2">Start free. Pay when search becomes part of how you work.</h2>
          <p className="ld-lead">Indicative prices. Final prices are set after a pricing test in beta.</p>
          <div className="ld-prices">
            {PLANS.map(p => (
              <div key={p.key} className={'ld-price' + (p.key === 'Creator' ? ' hl' : '')}>
                <span className="bold">{p.key}</span>
                <div className="p">{p.price.replace('/mo', '')}</div>
                <div className="small muted">{p.key === 'Free' ? 'for any creator' : `per month · ${p.for.toLowerCase()}`}</div>
                <ul>{p.features.map(f => <li key={f}><Check />{f}</li>)}</ul>
              </div>
            ))}
            <div className="ld-price">
              <span className="bold">Provider</span>
              <div className="p">Free</div>
              <div className="small muted">to claim and control your listing</div>
              <ul>{['Claimed profile and edits', 'Search-appearance count', 'Invitations and messages', 'Verified or featured listing later (Phase 2)'].map(f => <li key={f}><Check />{f}</li>)}</ul>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ roadmap */}
      <section className="ld-sec" id="roadmap">
        <div className="ld-wrap">
          <div className="ld-eyebrow">Roadmap</div>
          <h2 className="ld-h2">Search has to work before anything else ships.</h2>
          <div className="ld-road">
            {[
              { w: 'Alpha · internal', t: 'Discover', items: ['One market, two categories', 'Search, listing detail and map', 'Shortlists and the removal form'], g: 'Gate', gd: 'Search success and listing quality met on test queries' },
              { w: 'Beta · invited', t: 'Team up', items: ['Projects, roles and invitations', 'Claimed profiles and messaging', 'Tasks and the free plan'], g: 'Gate', gd: 'Contact rate and invitation acceptance measured for 4 weeks' },
              { w: 'General availability', t: 'Phase 1 live', items: ['Paid plans and billing', 'Organisation seats', 'Saved-search alerts and ratings'], g: 'Gate', gd: 'All eight Phase 1 acceptance criteria met' },
              { w: 'Next', t: 'Phases 2 and 3', items: ['Shared space: files, versions, ownership', 'Publish to your channels', 'Credits for every contributor'], g: 'Gate', gd: 'Confirmed against Phase 1 usage' },
            ].map(p => (
              <div key={p.t} className="ld-phase">
                <div className="when">{p.w}</div>
                <h4>{p.t}</h4>
                <ul>{p.items.map(i => <li key={i}>{i}</li>)}</ul>
                <div className="gate"><b>{p.g}</b> · {p.gd}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ cta */}
      <section className="ld-cta">
        <div className="ld-wrap">
          <h2 className="ld-h2" style={{ margin: '0 auto 14px' }}>Find your first collaborator in five minutes.</h2>
          <p className="ld-lead" style={{ margin: '0 auto' }}>Search as a creator, or claim the listing people already find you by.</p>
          <div className="row wrap gap-12 mt-24" style={{ justifyContent: 'center' }}>
            <Link to="/app/creator" className="btn btn-primary btn-lg">Start searching <ArrowRight /></Link>
            <Link to="/skilliq/start" className="btn btn-lg">Get started</Link>
            <Link to="/app/provider/claim" className="btn btn-lg">I offer a skill</Link>
          </div>
        </div>
      </section>

      <footer className="ld-foot">
        <div className="ld-wrap row between wrap gap-12">
          <div className="row gap-8"><Logo size={22} product="skill" /><span className="strong">SkillIQ</span><span>· Part of {PORTAL_NAME} · product prototype based on the SkillIQ BRD and PRD</span></div>
          <div className="row wrap gap-16">
            <Link to="/remove" className="strong">Request removal of a listing</Link>
            <span>All people, businesses, sources and links shown are fictional demo data.</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
