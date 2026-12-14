import { CSSProperties, ReactNode, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, BadgeCheck, Camera, Check, CircleCheck, CircleDot, FileText, LoaderCircle, SquareUser, MessageCircle, Mic,
  ShieldCheck, Sparkles, Timer, TriangleAlert,
} from 'lucide-react'
import Logo from '../../components/Logo'
import { MatchRing, ReleaseTag, VerifyBadge } from '../../components/ui'
import { companyById } from '../../data/jobs'
import { lpaRange } from '../../data/format'
import { LANGUAGES, useStore } from '../../store'
import './onboarding.css'

type Step = 'lang' | 'otp' | 'method' | 'parse' | 'review' | 'matches'
type Method = 'resume' | 'photo' | 'linkedin' | 'voice' | 'whatsapp'
const ORDER: Step[] = ['lang', 'otp', 'method', 'parse', 'review', 'matches']

const GREETING: Record<string, string> = {
  en: 'Welcome. Let\'s find you the right job.',
  hi: 'स्वागत है। चलिए आपके लिए सही नौकरी ढूँढते हैं।',
  bn: 'স্বাগতম। চলুন আপনার জন্য সঠিক চাকরি খুঁজি।',
  mr: 'स्वागत आहे. चला तुमच्यासाठी योग्य नोकरी शोधूया.',
  te: 'స్వాగతం. మీకు సరైన ఉద్యోగం వెతుకుదాం.',
  ta: 'வரவேற்கிறோம். உங்களுக்கான சரியான வேலையைத் தேடுவோம்.',
}

const VOICE = [
  { ai: true, t: 'नमस्ते Priya! What are you studying, and when do you graduate?' },
  { ai: false, t: 'B.Tech in Computer Science at Sahyadri Institute, Nashik. I graduate in July 2027.' },
  { ai: true, t: 'Great. What have you built or worked on that you are proud of?' },
  { ai: false, t: 'I interned at Orbitly Fintech for three months on the refunds screen, in React. And we reached the Smart India Hackathon finals.' },
  { ai: true, t: 'Which cities and salary are you looking for?' },
  { ai: false, t: 'Pune or Bengaluru, hybrid is fine. Around 8 to 12 lakhs.' },
]

const PARSE_STEPS = [
  'Reading your document',
  'Extracting education, experience and projects',
  'Mapping 14 skills to the Talent-IQ skills ontology',
  'Fetching your marksheet from DigiLocker',
  'Ranking 1,240 live jobs by fit',
]

export default function Onboarding() {
  const nav = useNavigate()
  const { lang, setLang, jobs } = useStore()
  const [step, setStep] = useState<Step>('lang')
  const [phone, setPhone] = useState('98765 43242')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [method, setMethod] = useState<Method>('resume')
  const [parseIdx, setParseIdx] = useState(0)
  const [voiceIdx, setVoiceIdx] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const started = useRef(Date.now())

  useEffect(() => {
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - started.current) / 1000)), 1000)
    return () => clearInterval(t)
  }, [])

  // OTP auto-fill (Android SMS retriever style)
  useEffect(() => {
    if (!otpSent) return
    const t = setTimeout(() => setOtp('482916'), 1200)
    return () => clearTimeout(t)
  }, [otpSent])

  // Parsing / voice simulation
  useEffect(() => {
    if (step !== 'parse') return
    if (method === 'voice' || method === 'whatsapp') {
      if (voiceIdx < VOICE.length) {
        const t = setTimeout(() => setVoiceIdx(i => i + 1), voiceIdx === 0 ? 500 : 1100)
        return () => clearTimeout(t)
      }
    }
    const ready = method === 'voice' || method === 'whatsapp' ? voiceIdx >= VOICE.length : true
    if (!ready) return
    if (parseIdx < PARSE_STEPS.length) {
      const t = setTimeout(() => setParseIdx(i => i + 1), 650)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setStep('review'), 600)
    return () => clearTimeout(t)
  }, [step, method, parseIdx, voiceIdx])

  const idx = ORDER.indexOf(step)
  const back = () => idx > 0 && step !== 'parse' && setStep(ORDER[idx - 1 === 3 ? 2 : idx - 1])
  const mm = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`
  const top = [...jobs].sort((a, b) => b.match - a.match).slice(0, 10)

  return (
    <div className="ob" style={{ '--role': '#4f46e5', '--role-soft': '#eef2ff' } as CSSProperties}>
      <header className="ob-top">
        <Link to="/talent" className="row gap-8 bold"><Logo size={26} />Talent-IQ</Link>
        <div className="ob-steps" aria-label={`Step ${idx + 1} of ${ORDER.length}`}>
          {ORDER.map((s, i) => <span key={s} className={i < idx ? 'done' : i === idx ? 'now' : ''} />)}
        </div>
        <div className={'ob-timer' + (elapsed > 120 ? ' over' : '')} title="BRD target: first explained match in under 2 minutes">
          <Timer />{mm}<span className="muted"> / 2:00</span>
        </div>
      </header>

      <main className="ob-main">
        <div className="ob-card rise" key={step}>
          {idx > 0 && step !== 'parse' && step !== 'matches' && (
            <button className="btn btn-ghost btn-sm ob-back" onClick={back}><ArrowLeft />Back</button>
          )}

          {step === 'lang' && (
            <>
              <h1 className="ob-h">{GREETING[lang] ?? GREETING.en}</h1>
              <p className="muted">Choose your language. You can switch any time, on any screen.</p>
              <div className="ob-langs">
                {LANGUAGES.filter(l => l.release === 'MVP').map(l => (
                  <button key={l.code} className={'ob-lang' + (lang === l.code ? ' on' : '')} onClick={() => setLang(l.code)}>
                    <span className="n">{l.native}</span><span className="xs muted">{l.label}</span>
                    {lang === l.code && <Check className="ck" />}
                  </button>
                ))}
              </div>
              <p className="xs muted mt-12">Gujarati, Urdu, Kannada, Odia, Malayalam, Punjabi and Assamese arrive in <ReleaseTag r="R2" />.</p>
              <button className="btn btn-primary btn-lg btn-block mt-24" onClick={() => setStep('otp')}>Continue <ArrowRight /></button>
            </>
          )}

          {step === 'otp' && (
            <>
              <h1 className="ob-h">Your mobile number</h1>
              <p className="muted">No password needed. We'll text you a one-time code.</p>
              <label className="label mt-24" htmlFor="ph">Mobile number</label>
              <div className="row">
                <span className="input" style={{ width: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600 }}>+91</span>
                <input id="ph" className="input" value={phone} onChange={e => setPhone(e.target.value)} inputMode="tel" />
              </div>
              {!otpSent ? (
                <button className="btn btn-primary btn-lg btn-block mt-16" onClick={() => setOtpSent(true)}>Send code</button>
              ) : (
                <>
                  <label className="label mt-16">6-digit code</label>
                  <div className="ob-otp">
                    {Array.from({ length: 6 }).map((_, i) => <span key={i} className={otp[i] ? 'f' : ''}>{otp[i] ?? ''}</span>)}
                  </div>
                  <div className="xs muted mt-8 row gap-4">
                    {otp ? <><CircleCheck width={13} color="#15803d" /> Code filled automatically from SMS</> : <><LoaderCircle width={13} className="spin" /> Waiting for SMS…</>}
                  </div>
                  <button className="btn btn-primary btn-lg btn-block mt-16" disabled={otp.length < 6} onClick={() => setStep('method')}>Verify</button>
                </>
              )}
              <div className="row gap-8 mt-16" style={{ justifyContent: 'center' }}>
                <span className="xs muted">or continue with</span>
                <button className="btn btn-sm" onClick={() => setStep('method')}>Google</button>
                <button className="btn btn-sm" onClick={() => setStep('method')}>Apple</button>
                <button className="btn btn-sm" onClick={() => setStep('method')}>Email</button>
              </div>
            </>
          )}

          {step === 'method' && (
            <>
              <h1 className="ob-h">How should we build your profile?</h1>
              <p className="muted">No forms. AI drafts it, you confirm it on one screen.</p>
              <div className="ob-methods">
                {([
                  { k: 'resume', i: FileText, t: 'Upload a resume', d: 'PDF or DOC' },
                  { k: 'photo', i: Camera, t: 'Photo of your resume', d: 'Paper works too' },
                  { k: 'linkedin', i: SquareUser, t: 'LinkedIn PDF export', d: 'Save as PDF from your profile' },
                  { k: 'voice', i: Mic, t: 'Talk for 3 minutes', d: 'In your language, works at 100 kbps' },
                  { k: 'whatsapp', i: MessageCircle, t: 'Chat on WhatsApp', d: 'Same assistant, in your chats' },
                ] as const).map(m => (
                  <button key={m.k} className={'ob-method' + (method === m.k ? ' on' : '')} onClick={() => setMethod(m.k)}>
                    <span className="ic"><m.i /></span>
                    <span className="grow"><span className="bold" style={{ display: 'block' }}>{m.t}</span><span className="xs muted">{m.d}</span></span>
                    <span className={'radio' + (method === m.k ? ' on' : '')} />
                  </button>
                ))}
              </div>
              {(method === 'resume' || method === 'photo' || method === 'linkedin') && (
                <div className="ob-drop mt-16">
                  <FileText width={20} />
                  <div className="grow"><div className="strong small">Priya_Sharma_Resume_2026.pdf</div><div className="xs muted">212 KB · ready to read</div></div>
                  <CircleCheck width={18} color="#15803d" />
                </div>
              )}
              <button className="btn btn-primary btn-lg btn-block mt-16" onClick={() => { setParseIdx(0); setVoiceIdx(0); setStep('parse') }}>
                {method === 'voice' ? 'Start talking' : method === 'whatsapp' ? 'Open WhatsApp chat' : 'Build my profile'} <ArrowRight />
              </button>
            </>
          )}

          {step === 'parse' && (
            <>
              {(method === 'voice' || method === 'whatsapp') ? (
                <>
                  <div className="row gap-8 mb-8">
                    {method === 'voice' ? <span className="ob-mic"><Mic /></span> : <span className="ob-mic" style={{ background: '#16a34a' }}><MessageCircle /></span>}
                    <div><div className="bold">{method === 'voice' ? 'Listening…' : 'WhatsApp · Talent-IQ Assistant'}</div><div className="xs muted">Hindi and English mixed is fine</div></div>
                  </div>
                  <div className="ob-convo">
                    {VOICE.slice(0, voiceIdx).map((v, i) => <div key={i} className={'bubble ' + (v.ai ? 'ai' : 'me')}>{v.t}</div>)}
                    {voiceIdx < VOICE.length && <div className="bubble ai"><span className="typing"><i /><i /><i /></span></div>}
                  </div>
                </>
              ) : (
                <>
                  <h1 className="ob-h">Building your profile</h1>
                  <p className="muted">Nobody retypes what a document already says.</p>
                </>
              )}
              {(method !== 'voice' && method !== 'whatsapp' || voiceIdx >= VOICE.length) && (
                <div className="col mt-16" style={{ gap: 10 }}>
                  {PARSE_STEPS.map((s, i) => (
                    <div key={s} className="row gap-12 small" style={{ opacity: i <= parseIdx ? 1 : .35 }}>
                      {i < parseIdx ? <CircleCheck width={18} color="#15803d" /> : i === parseIdx ? <LoaderCircle width={18} className="spin" color="#4f46e5" /> : <CircleDot width={18} color="#cbd5e1" />}
                      <span className={i < parseIdx ? '' : 'muted'}>{s}</span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {step === 'review' && (
            <>
              <div className="row between">
                <h1 className="ob-h" style={{ margin: 0 }}>Check your profile</h1>
                <span className="badge badge-ok"><Sparkles />21 of 24 fields filled</span>
              </div>
              <p className="muted mt-8">Fix anything wrong. Fields marked amber need a quick look.</p>
              <div className="ob-review mt-16">
                <Field k="Name" v="Priya Sharma" />
                <Field k="Education" v="B.Tech Computer Science, Sahyadri Institute of Technology · 2027" badge={<VerifyBadge level="institution" compact />} />
                <Field k="CGPA" v="8.7 (Semester 7)" badge={<VerifyBadge level="institution" compact />} />
                <Field k="Experience" v="Frontend Engineering Intern, Orbitly Fintech · 3 months" />
                <Field k="Skills" v="React, JavaScript, Python, Data Structures, REST APIs, TypeScript, SQL, Node.js" />
                <Field k="Preferred cities" v="Pune, Bengaluru" />
                <Field k="Expected salary" v="₹8–12 LPA" warn="Read from voice note — please confirm" />
                <Field k="Notice / availability" v="Joins after July 2027" warn="Low confidence" />
              </div>
              <div className="callout callout-info mt-16"><ShieldCheck /><div>Your profile is hidden from your current employer's domains by default. You choose what each employer sees.</div></div>
              <button className="btn btn-primary btn-lg btn-block mt-16" onClick={() => setStep('matches')}>Looks right — show my matches <ArrowRight /></button>
            </>
          )}

          {step === 'matches' && (
            <>
              <div className="row between wrap gap-8">
                <h1 className="ob-h" style={{ margin: 0 }}>10 matches, explained</h1>
                <span className={'badge ' + (elapsed <= 120 ? 'badge-ok' : 'badge-warn')}><Timer />Ready in {mm}</span>
              </div>
              <p className="muted mt-8">Each score shows why you fit and what's missing. Salary is on every job.</p>
              <div className="col mt-16" style={{ gap: 10 }}>
                {top.slice(0, 3).map(j => {
                  const c = companyById(j.companyId)
                  return (
                    <div key={j.id} className="ob-match">
                      <MatchRing score={j.match} size={50} />
                      <div className="grow" style={{ minWidth: 0 }}>
                        <div className="bold truncate">{j.title}</div>
                        <div className="xs muted">{c.name} · {j.city} · {lpaRange(j.salaryMin, j.salaryMax)}</div>
                        <div className="xs mt-4 row gap-4" style={{ color: '#15803d' }}><CircleCheck width={12} />{j.reasons[0]}</div>
                        <div className="xs row gap-4" style={{ color: '#b45309' }}><TriangleAlert width={12} />{j.gaps[0]}</div>
                      </div>
                    </div>
                  )
                })}
                <div className="xs muted center">+ 7 more in your feed</div>
              </div>
              <div className="ob-offer mt-16">
                <BadgeCheck width={20} color="#4f46e5" />
                <div className="grow"><div className="strong small">Verify SQL in 15 minutes</div><div className="xs muted">It appears in 4 of your top 10 matches and is self-declared today.</div></div>
                <button className="btn btn-sm btn-soft" onClick={() => nav('/app/candidate/passport')}>Start</button>
              </div>
              <button className="btn btn-primary btn-lg btn-block mt-16" onClick={() => nav('/app/candidate')}>Go to my home <ArrowRight /></button>
            </>
          )}
        </div>
        <p className="xs muted center mt-16">Candidates never pay to apply or to be seen. Demo data only.</p>
      </main>
    </div>
  )
}

function Field({ k, v, warn, badge }: { k: string; v: string; warn?: string; badge?: ReactNode }) {
  const [val, setVal] = useState(v)
  return (
    <div className={'ob-field' + (warn ? ' warn' : '')}>
      <div className="row between"><span className="xs muted strong">{k}</span>{badge}</div>
      <input className="ob-in" value={val} onChange={e => setVal(e.target.value)} aria-label={k} />
      {warn && <div className="xs" style={{ color: '#b45309' }}>{warn}</div>}
    </div>
  )
}
