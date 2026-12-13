import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Check, CircleCheck, CircleX, Globe, Lock, Plus, ShieldCheck, Sparkles, TriangleAlert, Users, WandSparkles, X,
} from 'lucide-react'
import { AIExplain, Badge, Callout, Card, LogoTile, PageHeader, ReleaseTag, Segmented, Toggle, VerifiedEmployer } from '../../components/ui'
import { PRIYA, PRIYA_SKILLS } from '../../data/persona'
import type { Job, JobType, Release, WorkMode } from '../../data/types'
import { useStore } from '../../store'
import { useOrg } from './state'
import LoaderIcon from './LoaderIcon'

/* ------------------------------------------------------------------ AI draft simulation */

const SKILL_LIB = ['Java', 'Spring Boot', 'Kafka', 'AWS', 'PostgreSQL', 'React', 'TypeScript', 'JavaScript', 'Python', 'Spark', 'Airflow', 'SQL', 'Figma',
  'Kubernetes', 'Docker', 'Node.js', 'Go', 'Salesforce', 'Hindi', 'English', 'Excel', 'dbt', 'Testing', 'CSS', 'CRM tools', 'Communication']
const CITIES = ['Pune', 'Bengaluru', 'Hyderabad', 'Delhi NCR', 'Remote']

interface Draft {
  title: string; dept: string; city: string; mode: WorkMode; type: JobType; experience: string; seats: number
  skills: string[]; description: string; family: Job['family']
}

function guessRole(b: string) {
  const s = b.toLowerCase()
  if (s.includes('data engineer')) return { title: (s.includes('senior') ? 'Senior ' : '') + 'Data Engineer', dept: 'Data Platform', family: 'Data' as const, skills: ['Python', 'Spark', 'Airflow', 'SQL'] }
  if (s.includes('frontend') || s.includes('front-end')) return { title: 'Frontend Engineer', dept: 'Engineering', family: 'Technology' as const, skills: ['React', 'TypeScript', 'CSS', 'Testing'] }
  if (s.includes('customer success')) return { title: 'Customer Success Manager', dept: 'Customer Operations', family: 'Customer operations' as const, skills: ['Communication', 'CRM tools', 'English', 'Hindi'] }
  if (s.includes('designer')) return { title: 'Product Designer', dept: 'Design', family: 'Design' as const, skills: ['Figma', 'Communication'] }
  if (s.includes('sales')) return { title: 'Sales Development Representative', dept: 'Sales', family: 'Sales' as const, skills: ['Communication', 'Salesforce', 'English'] }
  if (s.includes('backend') || s.includes('java')) return { title: 'Backend Engineer', dept: 'Engineering', family: 'Technology' as const, skills: ['Java', 'Spring Boot', 'PostgreSQL'] }
  const words = b.replace(/[^A-Za-z ]/g, ' ').split(/\s+/).filter(Boolean).slice(0, 4)
  return { title: words.map(w => w[0].toUpperCase() + w.slice(1)).join(' ') || 'New role', dept: 'Engineering', family: 'Technology' as const, skills: ['Communication'] }
}

function draftFrom(brief: string): Draft {
  const role = guessRole(brief)
  const s = brief.toLowerCase()
  const city = s.includes('bengaluru') || s.includes('bangalore') ? 'Bengaluru' : s.includes('hyderabad') ? 'Hyderabad'
    : s.includes('delhi') || s.includes('gurugram') || s.includes('noida') ? 'Delhi NCR' : s.includes('remote') ? 'Remote' : 'Pune'
  const found = SKILL_LIB.filter(k => new RegExp(`\\b${k.replace('.', '\\.')}\\b`, 'i').test(brief))
  const skills = Array.from(new Set([...found, ...role.skills])).slice(0, 6)
  const m = brief.match(/(\d+)\s*[–-]\s*(\d+)\s*(?:years|yrs)/i)
  const experience = m ? `${m[1]}–${m[2]} years` : s.includes('senior') ? '5–8 years' : '2–4 years'
  const short = brief.trim().split(/\s+/).length <= 6
  const about = short ? `Kestrel Software is hiring a ${role.title} to join the ${role.dept} team in ${city}.` : brief.trim()
  const description = [
    'About the role',
    about,
    '',
    'What you will do',
    `• Design, build and run ${role.family === 'Technology' || role.family === 'Data' ? 'production services' : 'customer programmes'} used by 3,000 Kestrel customers`,
    `• Work with product, design and the ${role.dept} team on quarterly goals`,
    '• Review work with peers and mentor newer team members',
    '',
    'What you need',
    ...skills.slice(0, 4).map(k => `• Working experience with ${k}`),
    `• ${experience} of relevant experience`,
    '',
    'What we offer',
    '• Hybrid work: 3 days a week in our Baner, Pune office',
    '• Learning budget of ₹50,000 a year and health cover for your family',
  ].join('\n')
  return {
    title: short && !brief.toLowerCase().includes(role.title.toLowerCase()) ? brief.trim().replace(/\b\w/g, c => c.toUpperCase()) : role.title,
    dept: role.dept, city, mode: city === 'Remote' ? 'Remote' : 'Hybrid', type: 'Full-time', experience, seats: 1, skills, description, family: role.family,
  }
}

/* ------------------------------------------------------------------ bias wording */

const BIAS = [
  { re: /\brock\s?stars?\b/gi, to: 'skilled engineer', why: 'Coded “bro culture” language discourages many qualified applicants.' },
  { re: /\bninjas?\b/gi, to: 'expert', why: 'Jargon that signals an exclusive culture.' },
  { re: /\byoung and dynamic\b/gi, to: 'collaborative', why: 'Implies an age preference, which can be discriminatory.' },
  { re: /\bdigital natives?\b/gi, to: 'comfortable with modern tools', why: 'Implies an age preference.' },
  { re: /\bhe will\b/gi, to: 'you will', why: 'Gendered pronoun; address the candidate directly.' },
  { re: /\b(he|him|his)\b(?! will)/g, to: 'they', why: 'Gendered pronoun; use neutral wording.' },
  { re: /\bmanpower\b/gi, to: 'team', why: 'Gendered term.' },
  { re: /\bnative english\b/gi, to: 'fluent English', why: 'Excludes fluent non-native speakers.' },
  { re: /\bhit the ground running\b/gi, to: 'get productive quickly with support', why: 'Discourages career returners and early-career applicants.' },
  { re: /\b(male|female) candidates? only\b/gi, to: 'all candidates', why: 'Gender restriction is not allowed in job ads.' },
]

function findBias(text: string) {
  const out: { term: string; to: string; why: string; re: RegExp }[] = []
  for (const b of BIAS) {
    const m = text.match(new RegExp(b.re.source, b.re.flags))
    if (m && !out.some(o => o.to === b.to)) out.push({ term: m[0], to: b.to, why: b.why, re: b.re })
  }
  return out
}

/* ------------------------------------------------------------------ market data */

function marketBand(title: string, exp: string) {
  const t = title.toLowerCase()
  const yrs = parseInt(exp) || 2
  if (t.includes('data')) return { p25: 20, p50: 26, p75: 32 }
  if (t.includes('backend') || t.includes('platform')) return yrs >= 3 ? { p25: 15, p50: 19, p75: 23 } : { p25: 8, p50: 11, p75: 14 }
  if (t.includes('frontend')) return yrs >= 2 ? { p25: 11, p50: 15, p75: 19 } : { p25: 7.5, p50: 10, p75: 13 }
  if (t.includes('design')) return { p25: 12, p50: 17, p75: 22 }
  if (t.includes('customer')) return { p25: 7, p50: 10, p75: 13 }
  if (t.includes('sales')) return { p25: 4, p50: 5.5, p75: 7.5 }
  return { p25: 8, p50: 12, p75: 16 }
}

function priyaFit(d: Draft): Pick<Job, 'match' | 'reasons' | 'gaps'> {
  const verified = PRIYA_SKILLS.filter(s => s.level !== 'self').map(s => s.name.toLowerCase())
  const declared = PRIYA_SKILLS.filter(s => s.level === 'self').map(s => s.name.toLowerCase())
  const sk = d.skills.map(s => s.toLowerCase())
  const v = sk.filter(s => verified.includes(s))
  const se = sk.filter(s => declared.includes(s))
  const yrs = parseInt(d.experience) || 0
  const inCity = PRIYA.preferredCities.includes(d.city) || d.city === 'Remote'
  const match = Math.max(30, Math.min(95, 48 + v.length * 12 + se.length * 5 + (inCity ? 6 : 0) - (yrs >= 3 ? 22 : yrs >= 2 ? 8 : 0)))
  const reasons = [
    ...v.map(s => `${d.skills[sk.indexOf(s)]} is verified on your Passport`),
    ...(inCity ? [`${d.city} is in your preferred locations`] : []),
    'Verified employer with 94% responsiveness',
  ].slice(0, 3)
  for (const extra of ['Hybrid work policy fits your preference', 'Salary range shown upfront', 'Structured mentoring for new joiners']) if (reasons.length < 3) reasons.push(extra)
  const gaps = [
    ...sk.filter(s => !verified.includes(s) && !declared.includes(s)).map(s => `${d.skills[sk.indexOf(s)]} not on your Passport`),
    ...se.map(s => `${d.skills[sk.indexOf(s)]} is self-declared`),
    ...(yrs >= 2 ? [`Asks for ${d.experience} of experience`] : []),
  ].slice(0, 3)
  while (gaps.length < 3) gaps.push(['Notice: joins after July 2027 graduation', 'No portfolio project for this role', 'Interview includes a take-home task'][gaps.length])
  return { match, reasons, gaps }
}

/* ------------------------------------------------------------------ component */

const CHANNELS: { key: string; label: string; sub: string; release?: Release; locked?: boolean }[] = [
  { key: 'tiq', label: 'Talent-IQ job feed', sub: 'Ranked for matching candidates', locked: true },
  { key: 'widget', label: 'Career-site widget', sub: 'kestrelsoftware.in/careers' },
  { key: 'google', label: 'Google for Jobs', sub: 'JobPosting structured data' },
  { key: 'partner', label: 'Partner Exchange', sub: 'Publish as a mandate to agencies', release: 'R2' },
  { key: 'campus', label: 'Campus network', sub: '6 partner institutions', release: 'R2' },
]

const STEPS = ['Reading your brief', 'Matching skills to the skills ontology (ESCO, NCO)', 'Writing a structured job description', 'Checking wording for bias', 'Estimating candidate supply']

const EXAMPLES = [
  'Backend engineer for our payments team in Pune, 2–4 years, Java and Kafka. We are a young and dynamic team looking for a rockstar who can hit the ground running; he will own our ledger service.',
  'Senior Data Engineer, Pune, Spark and Airflow',
  'Customer success manager in Pune for SaaS onboarding, Hindi and English',
]

export default function JobBuilder() {
  const nav = useNavigate()
  const { publishJob, unpublishJob, toast } = useStore()
  const { setDrafts } = useOrg()
  const started = useRef(Date.now())
  const [phase, setPhase] = useState<'brief' | 'drafting' | 'edit' | 'live'>('brief')
  const [brief, setBrief] = useState(EXAMPLES[0])
  const [step, setStep] = useState(0)
  const [d, setD] = useState<Draft | null>(null)
  const [min, setMin] = useState('')
  const [max, setMax] = useState('')
  const [newSkill, setNewSkill] = useState('')
  const [channels, setChannels] = useState<Record<string, boolean>>({ tiq: true, widget: true, google: true, partner: false, campus: false })
  const [status, setStatus] = useState<Record<string, 'pending' | 'live' | 'indexing'>>({})
  const [jobId, setJobId] = useState('')
  const [liveIn, setLiveIn] = useState(0)
  const [touched, setTouched] = useState(false)

  const startDraft = () => {
    if (!brief.trim()) return
    setPhase('drafting'); setStep(0)
  }
  useEffect(() => {
    if (phase !== 'drafting') return
    if (step >= STEPS.length) { setD(draftFrom(brief)); setPhase('edit'); return }
    const t = setTimeout(() => setStep(s => s + 1), 320)
    return () => clearTimeout(t)
  }, [phase, step, brief])

  const lo = parseFloat(min), hi = parseFloat(max)
  const salaryErr = !min || !max ? 'Salary range is mandatory: candidates see it on every job (BR-02).'
    : !(lo > 0) || !(hi > 0) ? 'Enter both amounts in lakhs per annum.'
    : hi < lo ? 'The maximum must be at least the minimum.'
    : hi > lo * 2 ? `The maximum may not exceed 2× the minimum (₹${+(lo * 2).toFixed(1)} LPA).` : ''
  const flags = useMemo(() => d ? findBias(d.title + '\n' + d.description) : [], [d])
  const band = d ? marketBand(d.title, d.experience) : null

  const supply = useMemo(() => {
    if (!d) return null
    const cityF: Record<string, number> = { Pune: 0.8, Bengaluru: 1.4, Hyderabad: 1, 'Delhi NCR': 1.1, Remote: 2.2 }
    const skillF = 1 / (1 + 0.16 * Math.max(0, d.skills.length - 3))
    let salF = 1
    if (!salaryErr && band) { const mid = (lo + hi) / 2; salF = mid < band.p25 ? 0.55 : mid < band.p50 ? 0.85 : mid > band.p75 ? 1.15 : 1 }
    const total = Math.round(1700 * (cityF[d.city] ?? 1) * skillF * salF / 10) * 10
    return { total, verified: Math.round(total * 0.186), open: Math.round(total * 0.034), salF }
  }, [d, salaryErr, lo, hi, band])

  const upd = (p: Partial<Draft>) => setD(x => x ? { ...x, ...p } : x)
  const fixFlag = (f: { re: RegExp; to: string }) => {
    if (!d) return
    upd({ description: d.description.replace(new RegExp(f.re.source, f.re.flags), f.to), title: d.title.replace(new RegExp(f.re.source, f.re.flags), f.to) })
  }
  const fixAll = () => {
    if (!d) return
    let t = d.title, s = d.description
    for (const b of BIAS) { t = t.replace(new RegExp(b.re.source, b.re.flags), b.to); s = s.replace(new RegExp(b.re.source, b.re.flags), b.to) }
    upd({ title: t, description: s })
  }

  const publish = () => {
    setTouched(true)
    if (!d || salaryErr || !d.title.trim()) return
    const id = jobId || 'j-kes-' + Date.now().toString(36)
    const job: Job = {
      id, title: d.title.trim(), companyId: 'kestrel', city: d.city, workMode: d.mode, type: d.type, salaryMin: lo, salaryMax: hi,
      experience: d.experience, skills: d.skills, postedDaysAgo: 0, applicants: 0, family: d.family,
      summary: d.description.split('\n').find(l => l && l !== 'About the role') ?? '',
      ...priyaFit(d),
    }
    publishJob(job)
    setJobId(id)
    setDrafts(x => x.filter(y => y !== id))
    setLiveIn(Math.round((Date.now() - started.current) / 1000))
    const on = Object.keys(channels).filter(k => channels[k])
    setStatus(Object.fromEntries(on.map(k => [k, 'pending'])))
    on.forEach((k, i) => setTimeout(() => setStatus(s => ({ ...s, [k]: k === 'google' ? 'indexing' : 'live' })), 500 + i * 350))
    if (on.includes('google')) setTimeout(() => setStatus(s => ({ ...s, google: 'live' })), 2600)
    setPhase('live')
    toast(`“${job.title}” is live on ${on.length} channels`, () => {
      unpublishJob(id)
      setDrafts(x => [...x, id])
      setPhase('edit')
      toast('Moved back to draft')
    })
  }

  const mmss = (s: number) => `${Math.floor(s / 60)} min ${s % 60} s`

  /* -------------------------------- brief */
  if (phase === 'brief' || phase === 'drafting') {
    return (
      <>
        <Link to="/app/org/jobs" className="btn btn-ghost btn-sm mb-12"><ArrowLeft />Jobs</Link>
        <PageHeader eyebrow="AI job builder · ORG-03" title="Describe the role in a title or two lines"
          subtitle="The draft is ready in about 30 seconds. You review it, add the salary range, and publish. Target: live in under 10 minutes." />
        <div className="grid g-main">
          <Card>
            <label className="label" htmlFor="brief">Job title or brief</label>
            <textarea id="brief" className="textarea" rows={4} value={brief} onChange={e => setBrief(e.target.value)} disabled={phase === 'drafting'}
              placeholder="e.g. Backend engineer for payments, Pune, 3–5 years, Java and Kafka" />
            <div className="row wrap gap-4 mt-12">
              <span className="xs muted">Try:</span>
              {EXAMPLES.map(e => <button key={e} className="chip" disabled={phase === 'drafting'} onClick={() => setBrief(e)} style={{ maxWidth: 280 }}><span className="truncate">{e}</span></button>)}
            </div>
            <div className="row between mt-16">
              <span className="xs muted">Nothing is published until you choose to.</span>
              <button className="btn btn-primary" onClick={startDraft} disabled={phase === 'drafting' || !brief.trim()}>
                {phase === 'drafting' ? <><LoaderIcon />Drafting…</> : <><WandSparkles />Draft with AI</>}
              </button>
            </div>
          </Card>
          <Card title="What happens next">
            {phase === 'drafting' ? (
              <div className="col gap-4">
                {STEPS.map((s, i) => (
                  <div key={s} className={'org-draftstep' + (i < step ? ' done' : '')}>
                    {i < step ? <CircleCheck /> : i === step ? <LoaderIcon /> : <span style={{ width: 16 }} />}{s}
                  </div>
                ))}
              </div>
            ) : (
              <ol className="small muted" style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <li>AI drafts the title, skills and description from your words.</li>
                <li>Biased wording is flagged with a neutral alternative.</li>
                <li>You add a salary range. Publishing is blocked without one.</li>
                <li>You see how many candidates match before you post.</li>
                <li>One click publishes to every channel you choose.</li>
              </ol>
            )}
          </Card>
        </div>
      </>
    )
  }

  if (!d || !band || !supply) return null

  /* -------------------------------- live */
  if (phase === 'live') {
    return (
      <>
        <Link to="/app/org/jobs" className="btn btn-ghost btn-sm mb-12"><ArrowLeft />Jobs</Link>
        <div className="card card-pad mb-16" style={{ borderColor: 'var(--ok-line)', background: 'linear-gradient(180deg, #f0fdf4, #fff)' }}>
          <div className="row gap-16">
            <span className="logo-tile" style={{ width: 48, height: 48, background: 'var(--ok)' }}><Check width={24} height={24} /></span>
            <div className="grow">
              <h1 style={{ fontSize: 22 }}>{d.title} is live</h1>
              <p className="muted mt-4">Published in {mmss(liveIn)} from your first keystroke, inside the 10-minute target. Matching candidates are being notified now, outside quiet hours.</p>
            </div>
            <div className="row">
              <button className="btn" onClick={() => nav('/app/candidate/jobs')}>See it as a candidate</button>
              <button className="btn btn-primary" onClick={() => nav(`/app/org/shortlist?job=${jobId}`)}><Users />Open shortlist</button>
            </div>
          </div>
        </div>
        <div className="grid g-2">
          <Card title="Distribution · ORG-05">
            <div className="list">
              {CHANNELS.filter(c => channels[c.key]).map(c => {
                const s = status[c.key]
                return (
                  <div key={c.key} className="list-item">
                    <Globe width={18} height={18} color="var(--role)" />
                    <div className="grow"><div className="small strong">{c.label}</div><div className="xs muted">{c.sub}</div></div>
                    {s === 'live' ? <Badge tone="ok" icon={<CircleCheck />}>Live</Badge> : s === 'indexing' ? <Badge tone="info"><LoaderIcon size={12} />Indexing</Badge> : <Badge><LoaderIcon size={12} />Publishing</Badge>}
                  </div>
                )
              })}
            </div>
          </Card>
          <Card title="First 24 hours, estimated">
            <div className="grid g-3">
              <div><div className="xs muted">Matching candidates</div><div className="bold num" style={{ fontSize: 22 }}>{supply.total.toLocaleString('en-IN')}</div></div>
              <div><div className="xs muted">With verified skills</div><div className="bold num" style={{ fontSize: 22 }}>{supply.verified.toLocaleString('en-IN')}</div></div>
              <div><div className="xs muted">Shortlist ready</div><div className="bold" style={{ fontSize: 22 }}>≤ 1 h</div></div>
            </div>
            <div className="mt-16"><AIExplain>The first AI-ranked shortlist appears within the hour because {supply.verified} matching candidates already hold a verified skill for this role.</AIExplain></div>
          </Card>
        </div>
      </>
    )
  }

  /* -------------------------------- edit */
  const checks = [
    { ok: !!d.title.trim(), t: 'Job title', s: d.title.trim() ? 'Set' : 'Add a title' },
    { ok: !salaryErr, t: 'Salary range', s: salaryErr ? 'Required before publishing' : `₹${lo}–${hi} LPA · within 2× rule` },
    { ok: flags.length === 0, warn: true, t: 'Inclusive wording', s: flags.length ? `${flags.length} phrase${flags.length > 1 ? 's' : ''} flagged · not blocking` : 'No biased wording found' },
    { ok: true, t: 'Verified employer', s: 'GST and work domain confirmed' },
    { ok: true, t: 'Trust check', s: 'No fee requests or contact off-platform' },
  ]
  const canPublish = !salaryErr && !!d.title.trim()
  const pos = (v: number) => `${Math.max(0, Math.min(100, ((v - band.p25 * 0.6) / (band.p75 * 1.4 - band.p25 * 0.6)) * 100))}%`

  return (
    <>
      <button className="btn btn-ghost btn-sm mb-12" onClick={() => setPhase('brief')}><ArrowLeft />Edit brief</button>
      <PageHeader eyebrow={<span className="row gap-4"><Sparkles width={13} height={13} />AI draft ready in 1.6 s · review and publish</span>} title={d.title || 'Untitled job'}
        subtitle="Everything below is editable. Nothing here is invented: the draft uses only your brief and Kestrel’s company profile." />

      <div className="grid g-main" style={{ gridTemplateColumns: 'minmax(0, 1fr) 360px' }}>
        <div className="col gap-16">
          <Card title="Basics">
            <div className="grid g-2">
              <div><label className="label" htmlFor="t">Job title</label><input id="t" className={'input' + (touched && !d.title.trim() ? ' input-err' : '')} value={d.title} onChange={e => upd({ title: e.target.value })} /></div>
              <div><label className="label" htmlFor="dept">Department</label><input id="dept" className="input" value={d.dept} onChange={e => upd({ dept: e.target.value })} /></div>
              <div><label className="label" htmlFor="city">Location</label>
                <select id="city" className="select" value={d.city} onChange={e => upd({ city: e.target.value, mode: e.target.value === 'Remote' ? 'Remote' : d.mode })}>
                  {CITIES.map(c => <option key={c}>{c}</option>)}
                </select></div>
              <div><span className="label">Work mode</span>
                <Segmented<WorkMode> value={d.mode} onChange={v => upd({ mode: v })} options={[{ value: 'On-site', label: 'On-site' }, { value: 'Hybrid', label: 'Hybrid' }, { value: 'Remote', label: 'Remote' }]} /></div>
              <div><label className="label" htmlFor="type">Employment type</label>
                <select id="type" className="select" value={d.type} onChange={e => upd({ type: e.target.value as JobType })}>
                  {(['Full-time', 'Part-time', 'Contract', 'Internship', 'Apprenticeship'] as JobType[]).map(c => <option key={c}>{c}</option>)}
                </select></div>
              <div className="row gap-12">
                <div className="grow"><label className="label" htmlFor="exp">Experience</label><input id="exp" className="input" value={d.experience} onChange={e => upd({ experience: e.target.value })} /></div>
                <div style={{ width: 90 }}><label className="label" htmlFor="seats">Seats</label><input id="seats" type="number" min={1} className="input" value={d.seats} onChange={e => upd({ seats: Math.max(1, +e.target.value) })} /></div>
              </div>
            </div>
          </Card>

          <Card title={<span className="row gap-4">Salary range <Badge tone="bad">Required</Badge></span>}>
            <div className="grid g-2">
              <div>
                <label className="label" htmlFor="min">Minimum (₹ LPA)</label>
                <input id="min" className={'input' + (touched && salaryErr ? ' input-err' : '')} inputMode="decimal" placeholder={`e.g. ${band.p25}`} value={min} onChange={e => setMin(e.target.value)} />
              </div>
              <div>
                <label className="label" htmlFor="max">Maximum (₹ LPA)</label>
                <input id="max" className={'input' + (touched && salaryErr ? ' input-err' : '')} inputMode="decimal" placeholder={`e.g. ${band.p75}`} value={max} onChange={e => setMax(e.target.value)} />
              </div>
            </div>
            {salaryErr ? <div className="field-err">{salaryErr}</div> : <div className="field-hint">Shown on the job card in INR, per year. Candidates filter by it.</div>}
            <div className="org-band" aria-label="Market pay band">
              <div className="track" />
              <div className="iqr" style={{ left: pos(band.p25), width: `calc(${pos(band.p75)} - ${pos(band.p25)})` }} />
              <div className="med" style={{ left: pos(band.p50) }} />
              {!salaryErr && <div className="mark" style={{ left: pos(lo) }}><span>₹{lo}</span></div>}
              {!salaryErr && <div className="mark" style={{ left: pos(hi) }}><span>₹{hi}</span></div>}
            </div>
            <div className="row between xs muted">
              <span>Market band for {d.title.split(' ').slice(-2).join(' ')} in {d.city}, {d.experience}: ₹{band.p25}–{band.p75} LPA (median ₹{band.p50})</span>
              <span>Based on 386 offers</span>
            </div>
            {!salaryErr && (lo + hi) / 2 < band.p25 && <div className="mt-12"><Callout tone="warn">The midpoint is below the market’s 25th percentile. Expect about 45% fewer interested candidates.</Callout></div>}
          </Card>

          <Card title="Skills" actions={<span className="xs muted">Mapped to the skills ontology</span>}>
            <div className="row wrap gap-4">
              {d.skills.map(s => (
                <span key={s} className="org-skill">{s}<button aria-label={`Remove ${s}`} onClick={() => upd({ skills: d.skills.filter(x => x !== s) })}><X /></button></span>
              ))}
              <form className="row gap-4" onSubmit={e => { e.preventDefault(); const v = newSkill.trim(); if (v && !d.skills.includes(v)) upd({ skills: [...d.skills, v] }); setNewSkill('') }}>
                <input className="input" style={{ height: 30, width: 150 }} placeholder="Add a skill" value={newSkill} onChange={e => setNewSkill(e.target.value)} list="org-skill-lib" aria-label="Add a skill" />
                <datalist id="org-skill-lib">{SKILL_LIB.map(s => <option key={s} value={s} />)}</datalist>
                <button className="btn btn-sm btn-icon" aria-label="Add skill"><Plus /></button>
              </form>
            </div>
            <div className="mt-12"><AIExplain>Each extra required skill narrows supply by about 14%; mark only must-haves here and list the rest in the description.</AIExplain></div>
          </Card>

          <Card title="Description" actions={flags.length > 0 && <button className="btn btn-soft btn-sm" onClick={fixAll}>Fix all {flags.length}</button>}>
            <textarea className="textarea" rows={16} value={d.description} onChange={e => upd({ description: e.target.value })} aria-label="Job description" style={{ fontSize: 13.5 }} />
            {flags.length > 0 && (
              <div className="col mt-12">
                {flags.map(f => (
                  <div key={f.term} className="org-flagline">
                    <TriangleAlert />
                    <div className="grow">
                      <b>“{f.term}”</b> <span className="muted">· {f.why}</span>
                    </div>
                    <button className="btn btn-sm" onClick={() => fixFlag(f)}>Use “{f.to}”</button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="col gap-16" style={{ position: 'sticky', top: 76, alignSelf: 'start' }}>
          <Card title="Before you post">
            <div className="row gap-12">
              <span className="logo-tile" style={{ width: 40, height: 40, background: 'var(--role-soft)', color: 'var(--role)' }}><Users width={20} height={20} /></span>
              <div>
                <div className="bold num" style={{ fontSize: 24, lineHeight: 1.1 }}>{supply.total.toLocaleString('en-IN')}</div>
                <div className="xs muted">candidates match today</div>
              </div>
            </div>
            <div className="grid g-2 mt-12" style={{ gap: 8 }}>
              <div className="card" style={{ padding: 10 }}><div className="xs muted">Verified skills</div><div className="strong num">{supply.verified.toLocaleString('en-IN')}</div></div>
              <div className="card" style={{ padding: 10 }}><div className="xs muted">Open-to-Offers</div><div className="strong num">{supply.open}</div></div>
            </div>
            <div className="mt-12"><AIExplain>{salaryErr ? 'Add a salary range to refine this: pay below the market median shrinks the interested pool.' : supply.salF < 1 ? 'Your range sits below the market median, so fewer candidates are likely to engage.' : 'Your range is at or above the market median, so most matching candidates should engage.'}</AIExplain></div>
          </Card>

          <Card title="Pre-publish checks">
            <div className="col" style={{ gap: 10 }}>
              {checks.map(c => (
                <div key={c.t} className="row-top gap-12">
                  {c.ok ? <CircleCheck width={17} height={17} color="var(--ok)" /> : c.warn ? <TriangleAlert width={17} height={17} color="var(--warn)" /> : <CircleX width={17} height={17} color="var(--bad)" />}
                  <div><div className="small strong">{c.t}</div><div className="xs muted">{c.s}</div></div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Distribute to">
            <div className="col" style={{ gap: 10 }}>
              {CHANNELS.map(c => (
                <div key={c.key} className="row gap-12">
                  <div className="grow">
                    <div className="small strong row gap-4">{c.label}{c.release && <ReleaseTag r={c.release} />}</div>
                    <div className="xs muted">{c.sub}</div>
                  </div>
                  {c.locked ? <Lock width={15} height={15} color="var(--faint)" aria-label="Always on" /> : <Toggle on={channels[c.key]} onChange={v => setChannels(s => ({ ...s, [c.key]: v }))} label={c.label} />}
                </div>
              ))}
            </div>
          </Card>

          <div className="card card-pad">
            <div className="xs muted mb-8">Candidate preview</div>
            <div className="row gap-12">
              <LogoTile name="Kestrel Software" color="#0e7490" size={36} />
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="strong truncate">{d.title || 'Untitled job'}</div>
                <div className="xs muted">Kestrel Software · {d.city} · {d.mode}</div>
              </div>
            </div>
            <div className="row wrap gap-4 mt-8">
              <VerifiedEmployer small />
              <Badge tone={salaryErr ? 'bad' : 'brand'}>{salaryErr ? 'Salary missing' : `₹${lo}–${hi} LPA`}</Badge>
              <Badge tone="info" icon={<ShieldCheck />}>Replies 94%</Badge>
            </div>
          </div>

          <button className="btn btn-primary btn-lg btn-block" onClick={publish} disabled={!canPublish} aria-describedby="pubhint">Publish job</button>
          {!canPublish && <p id="pubhint" className="xs muted center" style={{ marginTop: -8 }}>Publishing unlocks once the title and a valid salary range are set.</p>}
        </div>
      </div>
    </>
  )
}
