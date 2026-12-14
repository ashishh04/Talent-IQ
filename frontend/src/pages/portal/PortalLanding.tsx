import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, BadgeCheck, Briefcase, Building2, ClipboardCheck, Clapperboard, FolderKanban, GraduationCap, Handshake,
  IndianRupee, KeyRound, LayoutGrid, Link2, MapPin, Mic, Network, Scale, Search, ShieldCheck, Sparkles, Store, Trash, UserRound, Users,
} from 'lucide-react'
import Logo, { PORTAL_NAME } from '../../components/Logo'
import ProductBar from '../../components/ProductBar'
import { Avatar, ReleaseTag, VerifyBadge } from '../../components/ui'
import { PRODUCTS, ROLES } from '../../layout/roles'
import '../landing/landing.css'
import './portal.css'

const INTENTS = [
  { to: '/onboarding', icon: UserRound, color: '#4f46e5', t: 'Get hired', s: 'Build a verified profile in 2 minutes', p: 'Talent-IQ' },
  { to: '/app/org', icon: Building2, color: '#0e7490', t: 'Hire verified talent', s: 'Post a salary-transparent job', p: 'Talent-IQ' },
  { to: '/app/creator', icon: Search, color: '#db2777', t: 'Find collaborators nearby', s: 'Composers, editors, studios and more', p: 'SkillIQ' },
  { to: '/app/provider', icon: Store, color: '#7c3aed', t: 'Offer my skills', s: 'Claim your listing, get invited', p: 'SkillIQ' },
]

const LAYERS = [
  { icon: KeyRound, t: 'One account', d: 'Sign in once and move between hiring and creative work. Each workspace keeps its own data; nothing crosses role contexts without consent.' },
  { icon: Network, t: 'One skills taxonomy', d: 'The same skill names power job matching and collaborator search, so "Composer" on SkillIQ and "Music production" on a Talent Passport mean the same thing.' },
  { icon: BadgeCheck, t: 'Verified once, trusted everywhere', d: 'A skill verified on Talent-IQ shows on your SkillIQ listing with its level: assessed, institution-verified or employer-verified.' },
  { icon: ShieldCheck, t: 'One trust layer', d: 'Consent before contact, sources on every listing, removal within 72 hours, no AI-only decisions, and India’s DPDP Act built in.' },
  { icon: LayoutGrid, t: 'One operations console', d: 'A single admin team runs scam review, verification, data sources, removals and the audit log for both products.' },
]

const STORY = [
  { p: 'talent', who: 'Kabir', t: 'Verifies Music production on Talent-IQ', s: 'Adaptive assessment · Talent Passport' },
  { p: 'skill', who: 'Kabir', t: 'His SkillIQ listing shows the badge', s: 'Claimed listing · ranked higher' },
  { p: 'skill', who: 'Ishita', t: 'Searches “music composer near me”', s: 'List and map · source on every result' },
  { p: 'skill', who: 'Ishita', t: 'Invites him to Monsoon Food Trail', s: 'Composer role · personal note' },
  { p: 'skill', who: 'Kabir', t: 'Accepts and joins the team', s: 'Discussion, tasks and links' },
  { p: 'talent', who: 'Kabir', t: 'Project credit lands on his Passport', s: 'Work evidence for future employers', r: 'P3' as const },
]

const PROMISES = [
  { icon: IndianRupee, t: 'Candidates never pay', d: 'No fees to apply, ever. Jobs that ask for money are blocked.', br: 'TALENT-IQ · BR-01' },
  { icon: Scale, t: 'Salary on every job', d: 'Every posting shows a range, and the top is never more than twice the bottom.', br: 'TALENT-IQ · BR-02' },
  { icon: Link2, t: 'Every listing shows its source', d: 'Where and when it was found, with a link to the provider’s own page.', br: 'SKILLIQ · CR-6' },
  { icon: Trash, t: 'Removal in 72 hours', d: 'Anyone can ask for a listing to be removed, without an account. It never comes back.', br: 'SKILLIQ · BR-6.1' },
]

export default function PortalLanding() {
  const nav = useNavigate()
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', on)
    return () => window.removeEventListener('scroll', on)
  }, [])
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <div className="ld pt">
      <ProductBar />
      <header className={'ld-nav' + (scrolled ? ' scrolled' : '')}>
        <div className="ld-wrap">
          <Link to="/" className="ld-brand"><Logo size={30} product="platform" /> {PORTAL_NAME}</Link>
          <nav className="ld-links">
            <a href="#products" onClick={e => { e.preventDefault(); go('products') }}>Products</a>
            <a href="#connect" onClick={e => { e.preventDefault(); go('connect') }}>How they connect</a>
            <a href="#workspaces" onClick={e => { e.preventDefault(); go('workspaces') }}>Workspaces</a>
            <a href="#trust" onClick={e => { e.preventDefault(); go('trust') }}>Trust</a>
            <a href="#roadmap" onClick={e => { e.preventDefault(); go('roadmap') }}>Roadmap</a>
          </nav>
          <div className="grow" />
          <Link to="/portal" className="btn btn-ghost"><LayoutGrid />All workspaces</Link>
          <a href="#start" className="btn btn-primary pt-navy" onClick={e => { e.preventDefault(); go('start') }}>Get started</a>
        </div>
      </header>

      {/* ------------------------------------------------ hero */}
      <section className="ld-hero pt-hero">
        <div className="ld-wrap">
          <div>
            <span className="ld-pill pt-pill"><b>New</b> One account · two products · one skills graph</span>
            <h1 className="ld-h1">Prove your skills once. <em className="pt-t">Get hired</em> or <em className="pt-s">build your crew</em>.</h1>
            <p className="ld-sub">{PORTAL_NAME} brings <b>Talent-IQ</b>, verified hiring for India, and <b>SkillIQ</b>, which helps creators find people, skills and spaces nearby, onto one account and one skills graph.</p>
            <div id="start" className="pt-intents">
              <div className="pt-intents-h">What brings you here?</div>
              <div className="pt-intent-grid">
                {INTENTS.map(i => (
                  <button key={i.t} className="pt-intent" onClick={() => nav(i.to)} style={{ ['--c' as string]: i.color }}>
                    <span className="ic"><i.icon width={18} /></span>
                    <span className="grow">
                      <span className="t">{i.t}</span>
                      <span className="s">{i.s}</span>
                    </span>
                    <span className="p">{i.p}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <GraphVisual />
        </div>
      </section>

      {/* ------------------------------------------------ products */}
      <section className="ld-sec alt" id="products">
        <div className="ld-wrap">
          <div className="ld-eyebrow pt-eb">Two products</div>
          <h2 className="ld-h2">Hiring and creative collaboration run on the same question: who has this skill, and can I trust it?</h2>
          <div className="pt-products">
            <div className="pt-prod talent">
              <div className="row gap-12"><Logo size={40} product="talent" /><div><div className="pt-prod-name">Talent-IQ</div><div className="muted small">Verified hiring for India</div></div></div>
              <p className="pt-prod-lead">Skills-first hiring where every profile is verified, every match is explained and every application gets an answer.</p>
              <ul className="pt-list">
                <li><BadgeCheck />Talent Passport with four verification levels</li>
                <li><Sparkles />Match scores with three reasons and three gaps</li>
                <li><ClipboardCheck />14-day Response Guarantee on every application</li>
                <li><IndianRupee />Salary range on every job; candidates never pay</li>
                <li><GraduationCap />Campus drives, partner agencies and 13 languages</li>
              </ul>
              <div className="pt-roles">{PRODUCTS[0].roles.map(k => <span key={k} className="chip" style={{ color: ROLES[k].color }}><i style={{ background: ROLES[k].color }} />{ROLES[k].label}</span>)}</div>
              <div className="row gap-8 mt-24" style={{ flexWrap: 'wrap' }}>
                <Link to="/talent" className="btn btn-primary">Explore Talent-IQ <ArrowRight /></Link>
                <Link to="/app/candidate" className="btn">Open candidate workspace</Link>
              </div>
            </div>
            <div className="pt-prod skill">
              <div className="row gap-12"><Logo size={40} product="skill" /><div><div className="pt-prod-name">SkillIQ</div><div className="muted small">Find collaborators nearby</div></div></div>
              <p className="pt-prod-lead">Search for a skill, service or space near you, see every public listing in one ranked result, and turn a shortlist into a team.</p>
              <ul className="pt-list">
                <li><Search />Plain-words search on a list and a map</li>
                <li><Link2 />Source and verified date on every result</li>
                <li><Users />Projects, roles, invitations, discussion and tasks</li>
                <li><Store />Providers claim, correct or remove their listing</li>
                <li><Clapperboard />Shared space and publishing in later phases <ReleaseTag r="P2" /> <ReleaseTag r="P3" /></li>
              </ul>
              <div className="pt-roles">{PRODUCTS[1].roles.map(k => <span key={k} className="chip" style={{ color: ROLES[k].color }}><i style={{ background: ROLES[k].color }} />{ROLES[k].label}</span>)}</div>
              <div className="row gap-8 mt-24" style={{ flexWrap: 'wrap' }}>
                <Link to="/skilliq" className="btn btn-primary pt-pink">Explore SkillIQ <ArrowRight /></Link>
                <Link to="/app/creator/search?q=music%20composer%20near%20me" className="btn">Try “music composer near me”</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ how they connect */}
      <section className="ld-sec" id="connect">
        <div className="ld-wrap">
          <div className="ld-eyebrow pt-eb">How they connect</div>
          <h2 className="ld-h2">One skills graph underneath both products.</h2>
          <p className="ld-lead">Each product stays focused on its own job. What they share is the hard part: identity, a common skill language, verification and trust.</p>
          <div className="pt-layers">
            {LAYERS.map(l => (
              <div key={l.t} className="pt-layer">
                <span className="ic"><l.icon width={20} /></span>
                <h4>{l.t}</h4>
                <p>{l.d}</p>
              </div>
            ))}
          </div>

          <div className="pt-story card">
            <div className="row between" style={{ flexWrap: 'wrap', gap: 8 }}>
              <div>
                <div className="strong">One story across both products</div>
                <div className="small muted">Kabir is a composer. Ishita is a food and travel creator. Both use one {PORTAL_NAME} account.</div>
              </div>
              <div className="row gap-8 xs">
                <span className="pt-key talent">Talent-IQ</span><span className="pt-key skill">SkillIQ</span>
              </div>
            </div>
            <ol className="pt-steps">
              {STORY.map((s, i) => (
                <li key={i} className={s.p}>
                  <span className="n">{i + 1}</span>
                  <div className="who"><Avatar name={s.who === 'Kabir' ? 'Kabir Menon' : 'Ishita Rao'} color={s.who === 'Kabir' ? '#7c3aed' : '#db2777'} size={22} />{s.who}</div>
                  <div className="t">{s.t} {s.r && <ReleaseTag r={s.r} />}</div>
                  <div className="s">{s.s}</div>
                </li>
              ))}
            </ol>
            <div className="row gap-8 mt-16" style={{ flexWrap: 'wrap' }}>
              <Link to="/app/creator/search?q=music%20composer%20near%20me" className="btn btn-sm">Play it as Ishita <ArrowRight /></Link>
              <Link to="/app/provider/invitations" className="btn btn-sm">Play it as Kabir <ArrowRight /></Link>
              <Link to="/portal#flows" className="btn btn-sm btn-ghost">More guided flows</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ workspaces */}
      <section className="ld-sec alt" id="workspaces">
        <div className="ld-wrap">
          <div className="ld-eyebrow pt-eb">Seven workspaces</div>
          <h2 className="ld-h2">One place for everyone on either side of the work.</h2>
          {PRODUCTS.map(p => (
            <div key={p.key} className="pt-ws-group">
              <div className="pt-ws-head"><Logo size={20} product={p.key} /><b>{p.name}</b><span className="muted">· {p.tagline}</span></div>
              <div className="pt-ws">
                {p.roles.map(k => {
                  const r = ROLES[k]
                  return (
                    <Link key={k} to={r.base} className="pt-ws-card" style={{ ['--c' as string]: r.color }}>
                      <div className="row gap-8">
                        <Avatar name={r.persona.replace('Dr. ', '')} color={r.color} size={34} />
                        <div className="grow" style={{ minWidth: 0 }}>
                          <div className="strong">{r.label}</div>
                          <div className="xs muted truncate">{r.persona} · {r.org}</div>
                        </div>
                        {r.release !== 'MVP' && r.release !== 'P1' && <ReleaseTag r={r.release} />}
                      </div>
                      <p className="small muted">{r.promise}</p>
                      <span className="open">Open workspace <ArrowRight width={14} /></span>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------ trust */}
      <section className="ld-sec" id="trust">
        <div className="ld-wrap">
          <div className="ld-band pt-band">
            <div className="ld-eyebrow" style={{ color: '#f9a8d4' }}>Promises that hold across both products</div>
            <h2 className="ld-h2">Trust is designed in, not added later.</h2>
            <div className="ld-promises">
              {PROMISES.map(p => (
                <div key={p.t} className="ld-promise">
                  <p.icon className="ic" width={22} />
                  <h4>{p.t}</h4>
                  <p>{p.d}</p>
                  <div className="br">{p.br}</div>
                </div>
              ))}
            </div>
            <div className="pt-band-foot">
              <span><ShieldCheck width={15} />Humans make every rejection decision</span>
              <span><MapPin width={15} />Approved public sources and official APIs only</span>
              <span><UserRound width={15} />No accounts or listings for anyone under 18</span>
              <Link to="/remove" className="pt-band-link">Request removal of a listing <ArrowRight width={14} /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ roadmap */}
      <section className="ld-sec alt" id="roadmap">
        <div className="ld-wrap">
          <div className="ld-eyebrow pt-eb">Roadmap</div>
          <h2 className="ld-h2">Two lanes, one platform.</h2>
          <div className="pt-lanes">
            <div className="pt-lane talent">
              <div className="pt-lane-h"><Logo size={18} product="talent" />Talent-IQ</div>
              <div className="pt-lane-row">
                <div><ReleaseTag r="MVP" /><b>Aug 2027</b><span>Candidates, organizations, admin, 6 languages</span></div>
                <div><ReleaseTag r="R2" /><b>Jan 2028</b><span>Partners, campuses, Career Copilot, 13 languages</span></div>
                <div><ReleaseTag r="R3" /><b>Jul 2028</b><span>Open-to-Offers, salary intelligence, more cities</span></div>
              </div>
            </div>
            <div className="pt-lane skill">
              <div className="pt-lane-h"><Logo size={18} product="skill" />SkillIQ</div>
              <div className="pt-lane-row">
                <div><ReleaseTag r="P1" /><b>Discover and team up</b><span>Alpha, beta, then general availability in launch markets</span></div>
                <div><ReleaseTag r="P2" /><b>Shared space</b><span>Files, versions, comments, ownership record</span></div>
                <div><ReleaseTag r="P3" /><b>Publish</b><span>Channels, scheduling, credits and performance</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ CTA */}
      <section className="ld-cta pt-cta">
        <div className="ld-wrap">
          <h2 className="ld-h2" style={{ margin: '0 auto 12px' }}>Start where you are.</h2>
          <p className="ld-lead" style={{ margin: '0 auto' }}>Pick a workspace. You can switch any time from the menu in the corner, with the same account.</p>
          <div className="row gap-8 mt-24" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/onboarding" className="btn btn-primary btn-lg"><Briefcase />Get hired</Link>
            <Link to="/app/creator" className="btn btn-lg pt-pink-o"><Mic />Find collaborators</Link>
            <Link to="/portal" className="btn btn-lg"><LayoutGrid />See all workspaces</Link>
          </div>
        </div>
      </section>

      <footer className="ld-foot pt-foot">
        <div className="ld-wrap row between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div className="row gap-8"><Logo size={22} product="platform" /><span className="strong">{PORTAL_NAME}</span><span className="muted">· Product vision prototype from the Talent-IQ and SkillIQ requirement documents. All people, companies and listings are fictional.</span></div>
          <div className="row gap-16 small">
            <Link to="/talent">Talent-IQ</Link>
            <Link to="/skilliq">SkillIQ</Link>
            <Link to="/portal">All workspaces</Link>
            <Link to="/remove">Request listing removal</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

/* ------------------------------------------------------------------ hero visual: one profile, two products */

const LEFT = [
  { icon: Briefcase, label: 'Jobs', x: 92, y: 88 },
  { icon: Building2, label: 'Employers', x: 48, y: 236 },
  { icon: GraduationCap, label: 'Campus drives', x: 92, y: 384 },
]
const RIGHT = [
  { icon: FolderKanban, label: 'Projects', x: 428, y: 88 },
  { icon: Mic, label: 'Studios', x: 472, y: 236 },
  { icon: Handshake, label: 'Creators', x: 428, y: 384 },
]

function GraphVisual() {
  const C = { x: 260, y: 236 }
  const edge = (x: number, y: number) => `M${C.x} ${C.y} Q${(C.x + x) / 2} ${y < C.y ? y + 30 : y > C.y ? y - 30 : C.y - 40} ${x} ${y}`
  return (
    <div className="pt-graph" aria-label="One profile connects to Talent-IQ and SkillIQ">
      <svg viewBox="0 0 520 470">
        <text x="92" y="30" textAnchor="middle" className="pt-g-title" fill="#4f46e5">TALENT-IQ</text>
        <text x="428" y="30" textAnchor="middle" className="pt-g-title" fill="#db2777">SKILLIQ</text>
        {LEFT.map(n => <path key={n.label} d={edge(n.x, n.y)} className="pt-edge" stroke="#818cf8" />)}
        {RIGHT.map(n => <path key={n.label} d={edge(n.x, n.y)} className="pt-edge" stroke="#f472b6" />)}
        {[...LEFT.map(n => ({ ...n, c: '#4f46e5', bg: '#eef2ff' })), ...RIGHT.map(n => ({ ...n, c: '#db2777', bg: '#fdf2f8' }))].map(n => (
          <g key={n.label}>
            <circle cx={n.x} cy={n.y} r="31" fill={n.bg} stroke={n.c} strokeOpacity=".35" />
            <n.icon x={n.x - 11} y={n.y - 11} width={22} height={22} color={n.c} />
            <text x={n.x} y={n.y + 50} textAnchor="middle" className="pt-g-label">{n.label}</text>
          </g>
        ))}
      </svg>
      <div className="pt-core">
        <div className="row gap-8">
          <Avatar name="Kabir Menon" color="#7c3aed" size={34} />
          <div>
            <div className="strong small">Kabir Menon</div>
            <div className="xs muted">One {PORTAL_NAME} profile</div>
          </div>
        </div>
        <div className="pt-core-skills">
          <div><span>Music production</span><VerifyBadge level="assessed" compact /></div>
          <div><span>Composer</span><VerifyBadge level="employer" compact /></div>
          <div><span>Sound design</span><VerifyBadge level="self" compact /></div>
        </div>
      </div>
      <div className="pt-tag l">Matched to 4 jobs</div>
      <div className="pt-tag r">Invited to 2 projects</div>
    </div>
  )
}
