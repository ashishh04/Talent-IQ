import { CSSProperties, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, Check, CircleCheck, Compass, LoaderCircle, LocateFixed, Mail, Search, ShieldCheck, Store,
} from 'lucide-react'
import CityMap from '../../components/CityMap'
import Logo from '../../components/Logo'
import ProductBar from '../../components/ProductBar'
import { Segmented, Toggle } from '../../components/ui'
import { AREAS, CATEGORIES, areaByName } from '../../data/skilliq'
import type { Precision } from '../../data/skilliq'
import { useStore } from '../../store'
import '../onboarding/onboarding.css'
import './forms.css'

/** SkillIQ sign-up and onboarding (FR-A1 to FR-A4). Can be skipped and resumed. */

type Step = 'account' | 'personas' | 'skills' | 'location' | 'done'
const ORDER: Step[] = ['account', 'personas', 'skills', 'location', 'done']
const KEY = 'skilliq-onboarding'

const PERSONAS: { name: string; side: 'Seeker' | 'Provider' | 'Both'; eg: string }[] = [
  { name: 'Influencer or content creator', side: 'Seeker', eg: 'Find specialist skills nearby for a piece of content' },
  { name: 'Podcaster', side: 'Seeker', eg: 'Find a studio and production help' },
  { name: 'Blogger or creative writer', side: 'Both', eg: 'Find an editor or illustrator; offer writing' },
  { name: 'Musician or composer', side: 'Both', eg: 'Be found for paid work; find vocalists or video makers' },
  { name: 'Marketing agent or agency', side: 'Seeker', eg: 'Assemble creators and crew for a campaign' },
  { name: 'Studio or service business', side: 'Provider', eg: 'Be found by local creators and fill bookings' },
]

interface Saved { step: Step; personas: string[]; offered: string[]; sought: string[]; area: string; precision: Precision; searchable: boolean }

const BRAND = {
  '--role': '#db2777', '--role-soft': '#fdf2f8', '--brand': '#db2777', '--brand-50': '#fdf2f8', '--brand-100': '#fce7f3', '--brand-200': '#fbcfe8', '--brand-700': '#9d174d',
} as CSSProperties

function load(): Saved | null {
  try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) as Saved : null } catch { return null }
}

export default function Onboard() {
  const nav = useNavigate()
  const { toast } = useStore()
  const [resume, setResume] = useState<Saved | null>(() => { const s = load(); return s && s.step !== 'done' && s.step !== 'account' ? s : null })
  const [step, setStep] = useState<Step>('account')
  const [method, setMethod] = useState<'google' | 'apple' | 'email' | null>(null)
  const [email, setEmail] = useState('')
  const [emailState, setEmailState] = useState<'idle' | 'sending' | 'verified'>('idle')
  const [adult, setAdult] = useState(false)
  const [personas, setPersonas] = useState<string[]>([])
  const [offered, setOffered] = useState<string[]>([])
  const [sought, setSought] = useState<string[]>([])
  const [filter, setFilter] = useState('')
  const [area, setArea] = useState('Indiranagar')
  const [precision, setPrecision] = useState<Precision>('area')
  const [locating, setLocating] = useState(false)
  const [consented, setConsented] = useState(false)
  const [searchable, setSearchable] = useState(true)

  const idx = ORDER.indexOf(step)
  const isProvider = offered.length > 0 && personas.some(p => PERSONAS.find(x => x.name === p)?.side !== 'Seeker')
  const isBusiness = personas.includes('Studio or service business')
  const signedIn = method === 'google' || method === 'apple' || emailState === 'verified'

  useEffect(() => {
    if (emailState !== 'sending') return
    const t = setTimeout(() => setEmailState('verified'), 1300)
    return () => clearTimeout(t)
  }, [emailState])

  useEffect(() => {
    if (step === 'account') return
    const s: Saved = { step, personas, offered, sought, area, precision, searchable }
    try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* storage may be blocked */ }
  }, [step, personas, offered, sought, area, precision, searchable])

  const skip = () => {
    toast('Saved. You can finish setting up any time from SkillIQ.')
    nav('/app/creator')
  }
  const doResume = (s: Saved) => {
    setPersonas(s.personas); setOffered(s.offered); setSought(s.sought); setArea(s.area); setPrecision(s.precision); setSearchable(s.searchable)
    setMethod('google'); setAdult(true); setStep(s.step); setResume(null)
  }
  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter(x => x !== v) : [...list, v])
  const a = areaByName(area) ?? AREAS[5]
  const center = precision === 'city' ? { x: 52, y: 38 } : { x: a.x, y: a.y }
  const q = filter.trim().toLowerCase()

  return (
    <div style={BRAND}>
      <ProductBar />
      <div className="ob sf-ob">
        <header className="ob-top">
          <Link to="/skilliq" className="row gap-8 bold"><Logo size={26} product="skill" />SkillIQ</Link>
          <div className="ob-steps" aria-label={`Step ${idx + 1} of ${ORDER.length}`}>
            {ORDER.map((s, i) => <span key={s} className={i < idx ? 'done' : i === idx ? 'now' : ''} />)}
          </div>
          {step !== 'done' && step !== 'account' ? <button className="btn btn-ghost btn-sm" onClick={skip}>Skip for now</button> : <span style={{ width: 90 }} />}
        </header>

        <main className="ob-main sf-main">
          {resume && step === 'account' && (
            <div className="sf-banner mb-16">
              <div className="grow"><div className="strong small">Pick up where you left off?</div><div className="xs muted">You stopped at the {resume.step} step.</div></div>
              <button className="btn btn-sm btn-primary" onClick={() => doResume(resume)}>Resume</button>
              <button className="btn btn-sm" onClick={() => { try { localStorage.removeItem(KEY) } catch { /* storage may be blocked */ } setResume(null) }}>Start over</button>
            </div>
          )}

          <div className="ob-card rise" key={step}>
            {idx > 0 && step !== 'done' && <button className="btn btn-ghost btn-sm ob-back" onClick={() => setStep(ORDER[idx - 1])}><ArrowLeft />Back</button>}

            {step === 'account' && (
              <>
                <h1 className="ob-h">Find the people, skills and spaces you need nearby</h1>
                <p className="muted">One IQ account works on SkillIQ and Talent-IQ. Create yours in a minute.</p>
                <div className="col mt-24" style={{ gap: 8 }}>
                  <button className={'sf-auth' + (method === 'google' ? ' on' : '')} onClick={() => setMethod('google')}><span className="sf-g">G</span>Continue with Google{method === 'google' && <Check className="ck" />}</button>
                  <button className={'sf-auth' + (method === 'apple' ? ' on' : '')} onClick={() => setMethod('apple')}><span className="sf-g dark"></span>Continue with Apple{method === 'apple' && <Check className="ck" />}</button>
                  <button className={'sf-auth' + (method === 'email' ? ' on' : '')} onClick={() => setMethod('email')}><Mail width={18} />Continue with email{method === 'email' && <Check className="ck" />}</button>
                </div>
                {method === 'email' && (
                  <div className="mt-12">
                    <label className="label" htmlFor="sf-email">Email</label>
                    <div className="row">
                      <input id="sf-email" className="input" type="email" placeholder="you@example.com" value={email} onChange={e => { setEmail(e.target.value); setEmailState('idle') }} />
                      <button className="btn" disabled={!/^\S+@\S+\.\S+$/.test(email) || emailState !== 'idle'} onClick={() => setEmailState('sending')}>
                        {emailState === 'sending' ? <LoaderCircle className="spin" /> : null}Send link
                      </button>
                    </div>
                    <div className="xs mt-8 row gap-4" style={{ color: emailState === 'verified' ? 'var(--ok)' : 'var(--muted-2)' }}>
                      {emailState === 'verified' ? <><CircleCheck width={13} />Email verified</> : 'We verify your email before you can send invitations.'}
                    </div>
                  </div>
                )}
                <label className="sf-check mt-16">
                  <input type="checkbox" checked={adult} onChange={e => setAdult(e.target.checked)} />
                  <span><b>I am 18 or older.</b> <span className="muted">SkillIQ has no accounts or listings for anyone under 18.</span></span>
                </label>
                {signedIn && !adult && <div className="field-err">Please confirm your age to continue.</div>}
                <button className="btn btn-primary btn-lg btn-block mt-16" disabled={!signedIn || !adult} onClick={() => setStep('personas')}>Continue <ArrowRight /></button>
                <p className="xs muted center mt-12">By continuing you agree to the terms of use and the privacy notice.</p>
              </>
            )}

            {step === 'personas' && (
              <>
                <h1 className="ob-h">What describes you?</h1>
                <p className="muted">Choose one or more. Many people both look for help and offer a skill.</p>
                <div className="sf-personas mt-16">
                  {PERSONAS.map(p => {
                    const on = personas.includes(p.name)
                    return (
                      <button key={p.name} className={'sf-persona' + (on ? ' on' : '')} onClick={() => toggle(personas, setPersonas, p.name)} aria-pressed={on}>
                        <span className="row between"><span className="strong small">{p.name}</span>{on ? <CircleCheck width={16} /> : <span className="sf-dot" />}</span>
                        <span className="xs muted">{p.eg}</span>
                        <span className={'sf-side ' + p.side.toLowerCase()}>{p.side === 'Both' ? 'Seeker and provider' : p.side}</span>
                      </button>
                    )
                  })}
                </div>
                <button className="btn btn-primary btn-lg btn-block mt-16" disabled={!personas.length} onClick={() => setStep('skills')}>Continue <ArrowRight /></button>
              </>
            )}

            {step === 'skills' && (
              <>
                <h1 className="ob-h">Your skills</h1>
                <p className="muted">Pick from the SkillIQ taxonomy. You can change these later.</p>
                <div className="input-wrap mt-16">
                  <Search />
                  <input className="input" placeholder="Filter skills, for example “compos” or “studio”" value={filter} onChange={e => setFilter(e.target.value)} aria-label="Filter skills" />
                </div>
                {([['Skills I am looking for', sought, setSought], ['Skills I offer', offered, setOffered]] as const).map(([title, list, set]) => (
                  <div key={title} className="mt-16">
                    <div className="row between"><span className="label" style={{ margin: 0 }}>{title}</span><span className="xs muted">{list.length} chosen</span></div>
                    <div className="sf-cats">
                      {CATEGORIES.map(c => {
                        const skills = c.skills.filter(s => !q || s.name.toLowerCase().includes(q) || s.synonyms.some(x => x.includes(q)))
                        if (!skills.length) return null
                        return (
                          <div key={c.id} className="sf-cat">
                            <span className="xs strong" style={{ color: c.color }}>{c.name}</span>
                            <div className="row wrap" style={{ gap: 6 }}>
                              {skills.map(s => (
                                <button key={s.name} className={'chip' + (list.includes(s.name) ? ' on' : '')} style={{ height: 28 }} onClick={() => toggle(list as string[], set as (v: string[]) => void, s.name)}>
                                  {list.includes(s.name) && <Check width={12} />}{s.name}
                                </button>
                              ))}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
                <button className="btn btn-primary btn-lg btn-block mt-16" disabled={!offered.length && !sought.length} onClick={() => setStep('location')}>Continue <ArrowRight /></button>
              </>
            )}

            {step === 'location' && (
              <>
                <h1 className="ob-h">Where are you based?</h1>
                <p className="muted">Every search has a place and a distance. Bengaluru is the first launch city.</p>
                <button className={'sf-auth mt-16' + (consented ? ' on' : '')} disabled={locating} onClick={() => {
                  setLocating(true)
                  setTimeout(() => { setLocating(false); setConsented(true); setArea('Indiranagar'); setPrecision('area') }, 1100)
                }}>
                  {locating ? <LoaderCircle className="spin" width={18} /> : <LocateFixed width={18} />}
                  {consented ? 'Using your location: Indiranagar' : 'Use my current location'}
                  {consented && <Check className="ck" />}
                </button>
                <div className="xs muted mt-4">Only asked with your consent. You can type a place instead.</div>
                <div className="grid g-2 mt-16" style={{ gap: 12 }}>
                  <div>
                    <label className="label" htmlFor="sf-area">Area</label>
                    <select id="sf-area" className="select" value={area} disabled={precision === 'city'} onChange={e => { setArea(e.target.value); setConsented(false) }}>
                      {AREAS.map(x => <option key={x.name}>{x.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Show my location as</label>
                    <Segmented value={precision} onChange={setPrecision}
                      options={[{ value: 'area' as Precision, label: 'Area' }, { value: 'city' as Precision, label: 'City' }, ...(isBusiness ? [{ value: 'exact' as Precision, label: 'Exact' }] : [])]} />
                  </div>
                </div>
                <div className="xs muted mt-8">{isBusiness ? 'Exact pins are only for business premises such as a studio.' : 'People are shown as an approximate area. Home addresses are never stored.'}</div>
                <div className="mt-12"><CityMap listings={[]} center={center} radiusKm={10} /></div>
                <div className="row between mt-16">
                  <div><div className="small strong">Let creators find my profile</div><div className="xs muted">Appear in searches for the skills you offer</div></div>
                  <Toggle on={searchable} onChange={setSearchable} label="Searchable profile" />
                </div>
                <button className="btn btn-primary btn-lg btn-block mt-16" onClick={() => { setStep('done'); try { localStorage.removeItem(KEY) } catch { /* storage may be blocked */ } }}>Finish <ArrowRight /></button>
              </>
            )}

            {step === 'done' && (
              <>
                <span className="sf-done"><CircleCheck /></span>
                <h1 className="ob-h mt-12">You are set up</h1>
                <div className="sf-summary mt-16">
                  <div><span className="xs muted">You are</span><div className="small strong">{personas.join(', ')}</div></div>
                  {sought.length > 0 && <div><span className="xs muted">Looking for</span><div className="small strong">{sought.join(', ')}</div></div>}
                  {offered.length > 0 && <div><span className="xs muted">Offering</span><div className="small strong">{offered.join(', ')}</div></div>}
                  <div><span className="xs muted">Based in</span><div className="small strong">{precision === 'city' ? 'Bengaluru' : `${area}, Bengaluru`} · {searchable ? 'searchable' : 'not searchable'}</div></div>
                </div>
                <div className="col mt-16" style={{ gap: 8 }}>
                  {isProvider && (
                    <button className="btn btn-primary btn-lg btn-block" onClick={() => nav('/app/provider/claim')}><Store />Claim or create my listing</button>
                  )}
                  <button className={'btn btn-lg btn-block' + (isProvider ? '' : ' btn-primary')} onClick={() => nav('/app/creator')}><Compass />Start searching</button>
                </div>
                <div className="callout callout-info mt-16"><ShieldCheck /><div>Already listed? SkillIQ may have found you on a public page. Claim it to correct it, or remove it in one step.</div></div>
              </>
            )}
          </div>
          <p className="xs muted center mt-16">Free to start · demo data only · <Link to="/remove" style={{ textDecoration: 'underline' }}>Remove a listing</Link></p>
        </main>
      </div>
    </div>
  )
}
