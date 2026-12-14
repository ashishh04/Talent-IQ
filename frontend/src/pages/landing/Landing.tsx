import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Accessibility, ArrowRight, BadgeCheck, Bot, Briefcase, Building2, Check, CircleCheck, CircleDot, EyeOff, Fingerprint,
  GraduationCap, Handshake, IdCard, IndianRupee, Languages, Lock, MessageCircle, Mic, Network, Scale, ShieldAlert,
  ShieldCheck, Smartphone, Sparkles, Timer, TrendingUp, UserRound, Users, Wallet, Zap,
} from 'lucide-react'
import Logo from '../../components/Logo'
import { MatchRing, ReleaseTag, Segmented, VerifyBadge } from '../../components/ui'
import { ROLES } from '../../layout/roles'
import type { RoleKey as AnyRole } from '../../data/types'
import { PORTAL_NAME } from '../../components/Logo'
import ProductBar from '../../components/ProductBar'
import './landing.css'

/** The Talent-IQ product page shows Talent-IQ roles plus the shared admin console. */
type RoleKey = Exclude<AnyRole, 'creator' | 'provider'>
const ROLE_ORDER: RoleKey[] = ['candidate', 'org', 'partner', 'edu', 'admin']

const ROLE_ICON: Record<RoleKey, typeof UserRound> = { candidate: UserRound, org: Building2, partner: Handshake, edu: GraduationCap, admin: ShieldCheck }

const ROLE_COPY: Record<RoleKey, { who: string; feats: string[] }> = {
  candidate: {
    who: 'Students to senior professionals, including blue- and grey-collar workers, career switchers and returners.',
    feats: ['Zero-form profile from a resume, LinkedIn PDF or a 3-minute voice chat', 'Talent Passport with verified skills and credentials', 'Explainable Match Score with reasons, gaps and a path to close them', 'Response Guarantee: every application answered within 14 days', 'Scam shield that flags any request for money'],
  },
  org: {
    who: 'Startups, SMEs, enterprises and high-volume employers.',
    feats: ['AI job builder with bias checks and mandatory salary range', 'Ranked, verified shortlist within the hour, with blind mode', 'Hiring Room with structured scorecards and AI feedback summaries', 'Offer-to-Join Shield predicts dropouts and lines up backups', 'Two-way ATS and HRIS sync, open API'],
  },
  partner: {
    who: 'Recruitment agencies, freelance recruiters, and assessment, verification and upskilling vendors.',
    feats: ['Mandate marketplace with fee terms visible before you accept', 'Duplicate check in under 2 seconds; first consented submission owns the candidate', 'Escrow funded at offer, paid within 7 days of release', 'Keep 85% of every fee', 'Partner Score that wins you better mandates'],
  },
  edu: {
    who: 'Universities, colleges, polytechnics, ITIs, bootcamps and training institutes.',
    feats: ['Roster import and placement drives without spreadsheets', 'Eligibility rules applied automatically', 'Readiness heatmap by program and skill', 'Verifiable credentials that stay with alumni for life', 'One-click NAAC, NIRF and NBA placement reports'],
  },
  admin: {
    who: 'Talent-IQ operations, trust and safety, finance and compliance.',
    feats: ['Verification queues with SLA tracking', 'Scam scoring holds risky jobs before anyone sees them', 'AI governance: fairness metrics, drift alerts, kill switch', 'Escrow ledger that balances to zero daily', 'Immutable audit log of every admin action'],
  },
}

const DIFFS = [
  { icon: IdCard, name: 'Talent Passport', d: 'A portable profile where every skill, credential and job shows who verified it: institution, employer, assessment or DigiLocker.', moat: true },
  { icon: Mic, name: 'Zero-form onboarding', d: 'Build a profile from a resume, a LinkedIn export or a 3-minute voice chat in 12 Indian languages, on web, app or WhatsApp.' },
  { icon: Sparkles, name: 'Explainable Match Score', d: 'A 0–100 score with the top 3 reasons and top 3 gaps, plus courses that close the gap.' },
  { icon: Timer, name: 'Response Guarantee', d: 'Every application gets a status within 14 days or closes with a reason. Every job shows the employer\'s Responsiveness Score.', moat: true },
  { icon: Zap, name: 'Priority Apply', d: 'Three priority applications a week signal real intent and rank higher, replacing mass one-click applying.' },
  { icon: EyeOff, name: 'Open-to-Offers', d: 'Publish an anonymous availability card. Employers pitch with salary; your identity stays hidden until you accept.' },
  { icon: Users, name: 'Hiring Room', d: 'One workspace per job for recruiter, hiring manager, interviewers and partner, with structured scorecards.' },
  { icon: Handshake, name: 'Partner Exchange', d: 'Agencies pick mandates and submit with duplicate protection. Fees sit in escrow until the candidate joins.', moat: true },
  { icon: GraduationCap, name: 'Campus-to-Career', d: 'Institutions run drives, see readiness analytics and issue credentials that follow alumni for life.' },
  { icon: ShieldAlert, name: 'Offer-to-Join Shield', d: 'Predicts joining risk after an offer, runs pre-boarding engagement, and suggests backups when risk rises.' },
  { icon: IndianRupee, name: 'Salary Truth', d: 'Every job shows a salary range. Candidates see market pay bands for their skills and city.' },
  { icon: Bot, name: 'Career Copilot', d: 'AI mock interviews with feedback, resume tailoring per job, and career-path simulation.' },
]

const JOURNEY = [
  { n: 1, who: 'Organization', c: 'var(--c-org)', t: 'Job request', d: 'AI drafts the JD with a salary range' },
  { n: 2, who: 'Talent-IQ', c: 'var(--navy)', t: 'Verify job', d: 'Scam and pay checks before publishing' },
  { n: 3, who: 'Talent-IQ', c: 'var(--navy)', t: 'Match & route', d: 'To candidates, partners and campuses' },
  { n: 4, who: 'All roles', c: 'var(--c-user)', t: 'Apply or submit', d: 'One tap, with consent. Guarantee clock starts' },
  { n: 5, who: 'Talent-IQ', c: 'var(--navy)', t: 'Rank & explain', d: 'De-duplicate and explain every score' },
  { n: 6, who: 'Organization', c: 'var(--c-org)', t: 'Hiring Room', d: 'Screen, interview, self-serve slots' },
  { n: 7, who: 'Organization', c: 'var(--c-org)', t: 'Offer', d: 'Approve, e-sign, accept in-app' },
  { n: 8, who: 'Partner', c: 'var(--c-partner)', t: 'Background check', d: 'Ordered inside the offer flow' },
  { n: 9, who: 'Organization', c: 'var(--c-org)', t: 'Confirm joining', d: 'Or HRIS sync confirms it' },
  { n: 10, who: 'Talent-IQ', c: 'var(--navy)', t: 'Close the loop', d: 'Pay partner, attest the Passport' },
]

type PriceTab = 'org' | 'partner' | 'edu' | 'candidate'

export default function Landing() {
  const [scrolled, setScrolled] = useState(false)
  const [role, setRole] = useState<RoleKey>('candidate')
  const [priceTab, setPriceTab] = useState<PriceTab>('org')
  const nav = useNavigate()

  useEffect(() => {
    window.scrollTo(0, 0)
    const f = () => setScrolled(window.scrollY > 8)
    window.addEventListener('scroll', f)
    return () => window.removeEventListener('scroll', f)
  }, [])

  const R = ROLES[role]
  const RIcon = ROLE_ICON[role]
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })

  return (
    <div className="ld">
      <ProductBar />
      {/* ------------------------------------------------ nav */}
      <header className={'ld-nav' + (scrolled ? ' scrolled' : '')}>
        <div className="ld-wrap">
          <Link to="/talent" className="ld-brand"><Logo size={30} /> Talent-IQ</Link>
          <nav className="ld-links">
            <a href="#roles" onClick={e => { e.preventDefault(); go('roles') }}>Who it's for</a>
            <a href="#features" onClick={e => { e.preventDefault(); go('features') }}>Features</a>
            <a href="#trust" onClick={e => { e.preventDefault(); go('trust') }}>Trust</a>
            <a href="#pricing" onClick={e => { e.preventDefault(); go('pricing') }}>Pricing</a>
            <a href="#roadmap" onClick={e => { e.preventDefault(); go('roadmap') }}>Roadmap</a>
          </nav>
          <div className="grow" />
          <Link to="/app/org" className="btn btn-ghost">I'm hiring</Link>
          <Link to="/onboarding" className="btn btn-primary">Get started</Link>
        </div>
      </header>

      {/* ------------------------------------------------ hero */}
      <section className="ld-hero">
        <div className="ld-wrap">
          <div>
            <span className="ld-pill"><b>New</b> Skills-first, verified hiring for India</span>
            <h1 className="ld-h1">Hiring where every claim is <em>verified</em> and every application is <em>answered</em>.</h1>
            <p className="ld-sub">
              Talent-IQ connects candidates, employers, agencies and campuses on one talent graph. Verified skills replace
              self-claimed resumes, AI explains every match, and candidates never pay to be seen.
            </p>
            <div className="row wrap gap-12 mt-24">
              <Link to="/onboarding" className="btn btn-primary btn-lg">Build my profile in 2 minutes <ArrowRight /></Link>
              <Link to="/app/org/jobs/new" className="btn btn-lg">Post a verified job</Link>
            </div>
            <div className="ld-roles-mini">
              <span className="small muted" style={{ marginRight: 4 }}>Explore the product as</span>
              {ROLE_ORDER.map(k => (
                <Link key={k} to={ROLES[k].base} style={{ color: ROLES[k].color }}>
                  <i style={{ background: ROLES[k].color }} />{ROLES[k].label}
                </Link>
              ))}
            </div>
          </div>

          <div className="ld-visual" aria-label="Product preview">
            <div className="ld-float ld-jobcard">
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <div className="row gap-12">
                  <span className="logo-tile" style={{ width: 44, height: 44, background: '#0e7490', fontSize: 16, borderRadius: 12 }}>KS</span>
                  <div>
                    <div className="bold" style={{ fontSize: 16 }}>Associate Frontend Engineer</div>
                    <div className="small muted">Kestrel Software · Pune · Hybrid</div>
                  </div>
                </div>
                <MatchRing score={91} size={62} stroke={6} />
              </div>
              <div className="row wrap gap-4 mt-12">
                <span className="badge badge-ok"><ShieldCheck />Verified employer</span>
                <span className="badge badge-brand"><IndianRupee />₹8–12 LPA</span>
                <span className="badge"><Timer />Responds to 94% within 7 days</span>
              </div>
              <div className="grid g-2 mt-16" style={{ gap: 14 }}>
                <div className="col" style={{ gap: 6 }}>
                  <div className="xs bold" style={{ color: 'var(--ok)', letterSpacing: '.06em' }}>WHY YOU MATCH</div>
                  {['React Assessed at Advanced', 'Internship Employer-verified', 'Pune is your preferred city'].map(t => (
                    <div key={t} className="ld-check"><CircleCheck color="#15803d" />{t}</div>
                  ))}
                </div>
                <div className="col" style={{ gap: 6 }}>
                  <div className="xs bold" style={{ color: 'var(--warn)', letterSpacing: '.06em' }}>GAPS TO CLOSE</div>
                  {['TypeScript not verified', 'No testing project yet', 'Joins after July 2027'].map(t => (
                    <div key={t} className="ld-check"><CircleDot color="#b45309" />{t}</div>
                  ))}
                </div>
              </div>
              <div className="row gap-8 mt-16">
                <button className="btn btn-primary grow" onClick={() => nav('/app/candidate/jobs')}>Apply in one tap</button>
                <button className="btn" onClick={() => nav('/app/candidate/jobs')}><Zap />Priority</button>
              </div>
            </div>

            <div className="ld-float ld-passport">
              <div className="row between mb-8">
                <div className="row gap-8"><IdCard width={16} color="#4f46e5" /><span className="bold small">Talent Passport</span></div>
                <span className="xs muted">Priya S.</span>
              </div>
              <div className="col" style={{ gap: 7 }}>
                <div className="row between small"><span>React</span><VerifyBadge level="assessed" /></div>
                <div className="row between small"><span>Data Structures</span><VerifyBadge level="institution" /></div>
                <div className="row between small"><span>REST APIs</span><VerifyBadge level="employer" /></div>
              </div>
            </div>

            <div className="ld-float ld-rg">
              <div className="row gap-8 mb-8"><Timer width={16} color="#4f46e5" /><span className="bold small">Response Guarantee</span></div>
              <div className="small"><b>Orbitly Fintech</b> shortlisted you</div>
              <div className="xs muted mt-4">Day 3 of 14 · every application is answered</div>
              <div className="bar thin mt-8"><span style={{ width: '21%' }} /></div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ kpis */}
      <div className="ld-wrap">
        <div className="ld-kpis">
          <div><div className="v">≤ 2 min</div><div className="l">from sign-up to first explained match</div></div>
          <div><div className="v">≤ 48 h</div><div className="l">from job live to verified shortlist</div></div>
          <div><div className="v">100%</div><div className="l">of applications answered within 14 days</div></div>
          <div><div className="v">₹0</div><div className="l">for candidates to apply or be seen, always</div></div>
        </div>
      </div>

      {/* ------------------------------------------------ problem */}
      <section className="ld-sec">
        <div className="ld-wrap">
          <div className="ld-eyebrow">The problem</div>
          <h2 className="ld-h2">Hiring signals in India can't be trusted, and nobody is accountable.</h2>
          <p className="ld-lead">Resumes are self-claimed, jobs can be fake, applications vanish, and accepted offers don't turn into joiners. Both sides lose time and money.</p>
          <div className="ld-problem">
            {[
              { v: '93%', t: 'met suspicious or fake job offers', s: 'Half can\'t tell a real recruiter from a scammer.', fix: 'Every employer verified before posting', src: 'C3' },
              { v: '61%', t: 'were ghosted after an interview', s: 'Up to 1 in 5 postings on one ATS were ghost jobs.', fix: 'Response Guarantee within 14 days', src: 'C1' },
              { v: '2×', t: 'applicants per job since 2022', s: 'Recruiters blame mass AI-written applications.', fix: 'Verified skills and Priority Apply', src: 'C8' },
              { v: '50%', t: 'accepted an offer, then joined elsewhere', s: 'Searches restart weeks after they should have closed.', fix: 'Offer-to-Join Shield with backups', src: 'C10' },
            ].map(p => (
              <div key={p.v}>
                <div className="v">{p.v}</div>
                <div className="t">{p.t}</div>
                <div className="s">{p.s}</div>
                <div className="fix"><ArrowRight />{p.fix}</div>
                <div className="ld-src">Source {p.src}, BRD Appendix A</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ bets */}
      <section className="ld-sec alt">
        <div className="ld-wrap">
          <div className="ld-eyebrow">The answer</div>
          <h2 className="ld-h2">Three bets that make hiring trustworthy and fast.</h2>
          <div className="ld-bets">
            <div className="ld-bet">
              <div className="ic"><BadgeCheck /></div>
              <div className="n">01</div>
              <h3>Proof over profile</h3>
              <p>Every candidate carries a Talent Passport. Institutions, past employers and assessment partners attest each skill, credential and job.</p>
            </div>
            <div className="ld-bet">
              <div className="ic"><Timer /></div>
              <div className="n">02</div>
              <h3>Respect for time on both sides</h3>
              <p>Zero-form onboarding by resume, voice or WhatsApp. Explainable matching. Mandatory salary ranges. An answer on every application.</p>
            </div>
            <div className="ld-bet">
              <div className="ic"><Network /></div>
              <div className="n">03</div>
              <h3>One graph, five roles</h3>
              <p>A college credential, an agency submission and an interview scorecard all improve the next match, because every role writes to the same graph.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ roles */}
      <section className="ld-sec" id="roles">
        <div className="ld-wrap">
          <div className="ld-eyebrow">Who it's for</div>
          <h2 className="ld-h2">One platform. Five workspaces. Value in the first session.</h2>
          <p className="ld-lead">Each role reaches a useful result before it is asked for effort. One person can hold several roles and switch between them without mixing data.</p>
          <div className="ld-roles">
            <div className="ld-roletabs" role="tablist">
              {ROLE_ORDER.map(k => {
                const Icon = ROLE_ICON[k]
                return (
                  <button key={k} role="tab" aria-selected={role === k} className={role === k ? 'on' : ''} onClick={() => setRole(k)}>
                    <span className="sw" style={{ background: ROLES[k].color }}><Icon /></span>
                    <span className="grow">
                      <span className="bold" style={{ display: 'block' }}>{ROLES[k].label}</span>
                      <span className="xs muted">{ROLES[k].persona} · {ROLES[k].personaTitle}</span>
                    </span>
                    {ROLES[k].release !== 'MVP' && <ReleaseTag r={ROLES[k].release} />}
                  </button>
                )
              })}
            </div>
            <div className="ld-rolepanel rise" key={role}>
              <div className="row gap-12">
                <span className="logo-tile" style={{ width: 48, height: 48, background: R.color, borderRadius: 14 }}><RIcon width={22} height={22} /></span>
                <div>
                  <h3 style={{ fontSize: 22 }}>{R.label}</h3>
                  <div className="muted small">{ROLE_COPY[role].who}</div>
                </div>
              </div>
              <div className="callout mt-16" style={{ background: R.soft, borderColor: 'transparent', color: R.color }}>
                <Zap /><div><b>First-session promise:</b> {R.promise}.</div>
              </div>
              <div className="mt-12">
                {ROLE_COPY[role].feats.map(f => <div key={f} className="ld-feat"><Check color={R.color} />{f}</div>)}
              </div>
              <div className="row wrap gap-12 mt-16">
                <Link to={R.base} className="btn btn-lg" style={{ background: R.color, color: '#fff', borderColor: R.color }}>
                  Open the {R.label.toLowerCase()} workspace <ArrowRight />
                </Link>
                <span className="small muted">Demo persona: {R.persona}, {R.org}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ ecosystem */}
      <section className="ld-sec alt">
        <div className="ld-wrap">
          <div className="ld-eyebrow">The talent graph</div>
          <h2 className="ld-h2">Every role gives to the core, and gets more back.</h2>
          <p className="ld-lead">The shared core is what turns five tools into a network effect. Click a role to open its workspace.</p>
          <Ecosystem onPick={k => nav(ROLES[k].base)} />
        </div>
      </section>

      {/* ------------------------------------------------ differentiators */}
      <section className="ld-sec" id="features">
        <div className="ld-wrap">
          <div className="ld-eyebrow">What sets us apart</div>
          <h2 className="ld-h2">Twelve signature features, on one graph.</h2>
          <p className="ld-lead">Competitors ship some of these. None ships them together, and the highlighted ones are hard to copy because they conflict with how incumbents earn.</p>
          <div className="ld-diffs">
            {DIFFS.map(d => (
              <div key={d.name} className={'ld-diff' + (d.moat ? ' moat' : '')}>
                <div className="row between" style={{ alignItems: 'flex-start' }}>
                  <div className="ic"><d.icon /></div>
                  {d.moat && <span className="badge badge-brand">Hard to copy</span>}
                </div>
                <h4>{d.name}</h4>
                <p>{d.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ journey */}
      <section className="ld-sec alt">
        <div className="ld-wrap">
          <div className="ld-eyebrow">End-to-end</div>
          <h2 className="ld-h2">A hire in ten steps. Nobody re-keys anything.</h2>
          <p className="ld-lead">Context travels with every hand-off between roles. The Response Guarantee clock starts at step 4: every application reaches a status by day 14.</p>
          <div className="ld-journey">
            {JOURNEY.map(s => (
              <div key={s.n} className="ld-step">
                <div className="dot" style={{ background: s.c }}>{s.n}</div>
                <div className="who" style={{ color: s.c }}>{s.who}</div>
                <h5>{s.t}</h5>
                <p>{s.d}</p>
              </div>
            ))}
          </div>

          <div className="ld-compare">
            <div className="r h"><div>Pune SaaS company, 5 backend hires</div><div>Today</div><div>With Talent-IQ</div></div>
            {[
              ['Post', 'Board pack bought; salary often hidden', 'Job live in 10 minutes from an AI draft; ₹16–22 LPA range is mandatory'],
              ['Screen', '~800 applications, many AI-written; three weeks to a shortlist', 'Verified, ranked shortlist in 48 hours; mass applications flagged with a reason'],
              ['Agencies', 'Two agencies submit the same person; fee dispute', 'Duplicate check in ≤ 2 s; first consented submission owns the candidate'],
              ['Offers', 'At a 50% renege rate, the search restarts for the fifth seat', 'Offer-to-Join Shield flags risk and shows three backups'],
              ['Rejected', '700+ applicants never hear back', 'One-click closure with reasons lifts the employer\'s ranking'],
            ].map(([k, a, b]) => (
              <div key={k} className="r"><div className="k">{k}</div><div className="old">{a}</div><div className="new">{b}</div></div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ promises */}
      <section className="ld-sec" id="trust">
        <div className="ld-wrap">
          <div className="ld-band">
            <div className="ld-eyebrow" style={{ color: '#a5b4fc' }}>Our promises</div>
            <h2 className="ld-h2">Rules that define the brand. Changing them needs leadership sign-off.</h2>
            <div className="ld-promises">
              <div className="ld-promise"><Wallet className="ic" /><h4>Candidates never pay</h4><p>Not to apply, not to be seen. Anyone who asks a candidate for money is suspended immediately.</p><div className="br">BUSINESS RULE BR-01</div></div>
              <div className="ld-promise"><IndianRupee className="ic" /><h4>Salary on every job</h4><p>Minimum, maximum, currency and period. The top of the range can't exceed twice the bottom.</p><div className="br">BUSINESS RULE BR-02</div></div>
              <div className="ld-promise"><Timer className="ic" /><h4>Answered in 14 days</h4><p>Every application gets a status or a reasoned closure. Employers' Responsiveness Scores are public.</p><div className="br">BUSINESS RULE BR-03</div></div>
              <div className="ld-promise"><Scale className="ic" /><h4>AI recommends, people decide</h4><p>No one is rejected by AI alone. Ask for an explanation and a human review any time.</p><div className="br">BUSINESS RULE BR-11</div></div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ built for india */}
      <section className="ld-sec alt" style={{ paddingTop: 72 }}>
        <div className="ld-wrap">
          <div className="ld-eyebrow">Built for real India</div>
          <h2 className="ld-h2">Vernacular, voice-first, and light enough for any phone.</h2>
          <div className="ld-langs">
            {['English', 'हिन्दी', 'বাংলা', 'मराठी', 'తెలుగు', 'தமிழ்', 'ગુજરાતી', 'اردو', 'ಕನ್ನಡ', 'ଓଡ଼ିଆ', 'മലയാളം', 'ਪੰਜਾਬੀ', 'অসমীয়া'].map(l => <span key={l}>{l}</span>)}
          </div>
          <div className="ld-india">
            <div><span className="ic"><MessageCircle /></span><div><h4>WhatsApp and voice</h4><p>Every top-10 task works by voice and on WhatsApp, in every live language.</p></div></div>
            <div><span className="ic"><Smartphone /></span><div><h4>Real devices</h4><p>Works on 2 GB phones and 100 kbps links. Android app under 25 MB.</p></div></div>
            <div><span className="ic"><Fingerprint /></span><div><h4>DigiLocker and APAAR</h4><p>Import and verify academic and identity documents from national rails.</p></div></div>
            <div><span className="ic"><Lock /></span><div><h4>DPDP-compliant from day one</h4><p>Consent before contact, data download and deletion, India data residency.</p></div></div>
            <div><span className="ic"><Accessibility /></span><div><h4>Accessible to everyone</h4><p>WCAG 2.2 AA on every candidate screen; TalkBack and VoiceOver tested.</p></div></div>
            <div><span className="ic"><Languages /></span><div><h4>Automatic translation</h4><p>Recruiters and candidates message in their own language.</p></div></div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ pricing */}
      <section className="ld-sec" id="pricing">
        <div className="ld-wrap">
          <div className="ld-eyebrow">Pricing</div>
          <h2 className="ld-h2">Organizations and partners pay for outcomes. Candidates never pay to be seen.</h2>
          <p className="ld-lead">Published prices, no auctions. Charges apply only to completed hires or services delivered. Prices are hypotheses to validate in discovery.</p>
          <div className="mt-24">
            <Segmented<PriceTab> value={priceTab} onChange={setPriceTab} options={[
              { value: 'org', label: <><Building2 />Organizations</> },
              { value: 'partner', label: <><Handshake />Partners</> },
              { value: 'edu', label: <><GraduationCap />Campuses</> },
              { value: 'candidate', label: <><UserRound />Candidates</> },
            ]} />
          </div>
          {priceTab === 'org' && (
            <div className="ld-prices rise">
              {[
                { n: 'Free', p: '₹0', s: 'forever', f: ['2 active jobs', 'AI shortlist of top 10', 'Response Guarantee tools', '1 seat'] },
                { n: 'Starter', p: '₹2,999', s: 'per month', f: ['5 active jobs', '2 seats', 'AI screening chat', 'Interview scheduling'] },
                { n: 'Growth', p: '₹14,999', s: 'per month', f: ['25 active jobs', '5 seats', 'Hiring Room and analytics', 'Assessment credits, campus hiring'], hl: true },
                { n: 'Enterprise', p: 'Custom', s: 'annual contract', f: ['Unlimited jobs', 'SSO, ATS and HRIS sync, API', 'AI-governance reports', 'Dedicated success manager'] },
              ].map(t => (
                <div key={t.n} className={'ld-price' + (t.hl ? ' hl' : '')}>
                  <div className="row between"><span className="bold">{t.n}</span>{t.hl && <span className="badge badge-brand">Most popular</span>}</div>
                  <div className="p">{t.p}</div><div className="small muted">{t.s}</div>
                  <ul>{t.f.map(f => <li key={f}><Check />{f}</li>)}</ul>
                </div>
              ))}
            </div>
          )}
          {priceTab === 'org' && (
            <div className="callout callout-info mt-16"><TrendingUp /><div><b>Or pay only per hire:</b> 4% of first-year CTC for professional roles, ₹2,500 flat for volume roles, charged after 30 days in the job. That is half the usual 8.33% agency fee.</div></div>
          )}
          {priceTab === 'partner' && (
            <div className="ld-prices rise" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <div className="ld-price hl"><span className="bold">Talent partners</span><div className="p">Keep 85%</div><div className="small muted">of every agency fee; platform keeps 15%</div>
                <ul>{['Mandates with fee terms locked upfront', 'Escrow funded at offer acceptance', 'Paid within 7 days of release', 'Ownership protection for 90 days'].map(f => <li key={f}><Check />{f}</li>)}</ul></div>
              <div className="ld-price"><span className="bold">Service partners</span><div className="p">10–20%</div><div className="small muted">commission per order</div>
                <ul>{['Background checks and assessments ordered in-flow', 'Results attach to the candidate record', 'SLA tracking and API access', 'No listing fee'].map(f => <li key={f}><Check />{f}</li>)}</ul></div>
            </div>
          )}
          {priceTab === 'edu' && (
            <div className="ld-prices rise" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <div className="ld-price"><span className="bold">Core</span><div className="p">Free</div><div className="small muted">for every verified institution</div>
                <ul>{['Roster import and student linking', 'Placement drives and eligibility rules', 'Verifiable credentials', 'Employer reach'].map(f => <li key={f}><Check />{f}</li>)}</ul></div>
              <div className="ld-price hl"><span className="bold">Premium</span><div className="p">₹50k–₹2L</div><div className="small muted">per year, by student count</div>
                <ul>{['Advanced readiness analytics', 'NAAC, NIRF and NBA exports', 'Pooled multi-campus drives', 'Curriculum gap insights'].map(f => <li key={f}><Check />{f}</li>)}</ul></div>
            </div>
          )}
          {priceTab === 'candidate' && (
            <div className="ld-prices rise" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
              <div className="ld-price hl"><span className="bold">Everything that gets you hired</span><div className="p">₹0</div><div className="small muted">forever</div>
                <ul>{['Talent Passport and skill verification', 'Explained matches and one-tap apply', 'Response Guarantee on every application', 'Salary ranges on every job'].map(f => <li key={f}><Check />{f}</li>)}</ul></div>
              <div className="ld-price"><span className="bold">Pro (optional)</span><div className="p">₹149</div><div className="small muted">per month, or ₹999 per year</div>
                <ul>{['Unlimited AI mock interviews', 'Extra coaching sessions', 'Never visibility or ranking', 'Cancel any time'].map(f => <li key={f}><Check />{f}</li>)}</ul></div>
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------------------------ roadmap */}
      <section className="ld-sec alt" id="roadmap">
        <div className="ld-wrap">
          <div className="ld-eyebrow">Roadmap</div>
          <h2 className="ld-h2">Three releases in 18 months, each behind a launch gate.</h2>
          <div className="ld-road">
            {[
              { w: 'Jan–Feb 2027', t: 'Discovery', items: ['30 employer and 20 candidate interviews', 'Clickable prototype', 'Pricing test'], g: 'G0', gd: 'SUS ≥ 80; 10+ letters of intent' },
              { w: 'GA Aug 2027', t: 'MVP', items: ['Candidate, Organization, Admin', 'Talent Passport, Explainable Match', 'Response Guarantee, Hiring Room', 'WhatsApp, 6 languages'], g: 'G1', gd: 'First match ≤ 2 min; ghosting < 10% in beta' },
              { w: 'GA Jan 2028', t: 'R2', items: ['Partner Exchange with escrow', 'Education: drives and credentials', 'Open-to-Offers, Career Copilot', 'ATS and HRIS sync, 12 languages'], g: 'G2', gd: '100 partners and 50 institutions live' },
              { w: 'GA Jul 2028', t: 'R3', items: ['Shift and gig work', 'Community recruiters', 'Verified employer reviews', 'First market outside India'], g: 'G3', gd: 'ISO 27001; fraud rate < 0.1%' },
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
          <h2 className="ld-h2" style={{ margin: '0 auto 14px' }}>See it from every side of the table.</h2>
          <p className="ld-lead" style={{ margin: '0 auto' }}>Start as a candidate and get matches in two minutes, or step into any of the five workspaces.</p>
          <div className="row wrap gap-12 mt-24" style={{ justifyContent: 'center' }}>
            <Link to="/onboarding" className="btn btn-primary btn-lg">Build my profile <ArrowRight /></Link>
            <Link to="/app/org" className="btn btn-lg"><Briefcase />Hire with Talent-IQ</Link>
          </div>
        </div>
      </section>

      <footer className="ld-foot">
        <div className="ld-wrap row between wrap gap-12">
          <div className="row gap-8"><Logo size={22} /><span className="strong">Talent-IQ</span><span>· Part of {PORTAL_NAME} · product vision prototype based on the Talent-IQ BRD v1.0</span></div>
          <div>All companies and people shown are fictional demo data.</div>
        </div>
      </footer>
    </div>
  )
}

/* ------------------------------------------------------------------ ecosystem diagram */

function Ecosystem({ onPick }: { onPick: (k: RoleKey) => void }) {
  const box = (k: RoleKey, x: number, y: number, sub: string) => {
    const r = ROLES[k]
    return (
      <g className="rb" onClick={() => onPick(k)} role="link" tabIndex={0} aria-label={`Open ${r.label} workspace`}
        onKeyDown={e => { if (e.key === 'Enter') onPick(k) }}>
        <rect className="box" x={x} y={y} width="190" height="74" rx="14" fill="#fff" stroke={r.color} strokeWidth="1.6" />
        <rect x={x} y={y} width="8" height="74" rx="4" fill={r.color} />
        <text x={x + 24} y={y + 31} fontSize="17" fontWeight="700" fill={r.color}>{r.label === 'Candidate' ? 'User' : r.label}</text>
        <text x={x + 24} y={y + 53} fontSize="12" fill="#334155">{sub}</text>
      </g>
    )
  }
  const label = (x: number, y: number, lines: [string, string][], anchor: 'start' | 'end' = 'start') => (
    <>
      {lines.map(([k, v], i) => (
        <text key={i} x={x} y={y + i * 17} fontSize="12.5" fill="#475569" textAnchor={anchor}>
          <tspan fontWeight="700" fill="#0f172a">{k}</tspan> {v}
        </text>
      ))}
    </>
  )
  const pills: [number, number, string][] = [
    [318, 238, 'Talent Graph'], [458, 238, 'AI Match Engine'], [318, 270, 'Trust & Verification'],
    [458, 270, 'Messaging & Scheduling'], [318, 302, 'Payments & Escrow'], [458, 302, 'Analytics & Insights'],
  ]
  const line = { stroke: '#94a3b8', strokeWidth: 1.6, fill: 'none', markerStart: 'url(#eah)', markerEnd: 'url(#eah)' }
  return (
    <div className="ld-eco">
      <svg viewBox="0 0 900 570" role="img" aria-label="Talent-IQ ecosystem: five roles around one shared core" style={{ fontFamily: 'Inter, Segoe UI, sans-serif' }}>
        <defs>
          <marker id="eah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#94a3b8" />
          </marker>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4f46e5" stopOpacity=".18" />
            <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="450" cy="280" rx="260" ry="170" fill="url(#coreGlow)" />
        <rect x="300" y="190" width="300" height="180" rx="18" fill="#1e2a4a" />
        <text x="450" y="223" fontSize="18" fontWeight="700" fill="#fff" textAnchor="middle">Talent-IQ Core</text>
        {pills.map(([x, y, t]) => (
          <g key={t}>
            <rect x={x} y={y} width="126" height="24" rx="12" fill="#2f3d63" />
            <text x={x + 63} y={y + 16} fontSize="9.8" fill="#e2e8f0" textAnchor="middle">{t}</text>
          </g>
        ))}
        <text x="450" y="353" fontSize="10.5" fill="#94a3b8" textAnchor="middle">One data model shared by all five roles</text>

        <path d="M230,114 L300,190" {...line} />
        <path d="M670,114 L600,190" {...line} />
        <path d="M230,440 L300,370" {...line} />
        <path d="M670,440 L600,370" {...line} />
        <path d="M450,370 L450,470" {...line} />

        {box('candidate', 40, 40, 'Candidates · students')}
        {box('org', 670, 40, 'Recruiters · hiring teams')}
        {box('edu', 40, 440, 'Placement cells · faculty')}
        {box('partner', 670, 440, 'Agencies · vendors')}
        {box('admin', 355, 470, 'Ops · trust · finance')}

        {label(40, 148, [['gives:', 'profile, applications, consent'], ['gets:', 'matches, status, offers']])}
        {label(860, 148, [['gives:', 'jobs, decisions, feedback'], ['gets:', 'ranked shortlists, Hiring Room']], 'end')}
        {label(40, 400, [['gives:', 'credentials, drives'], ['gets:', 'employers, gap insights']])}
        {label(860, 400, [['gives:', 'candidates, services'], ['gets:', 'mandates, escrow payouts']], 'end')}
        {label(438, 418, [['does:', 'verify, moderate, audit'], ['', 'configure, reconcile']], 'end')}
      </svg>
    </div>
  )
}
