import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft, ArrowRight, BadgeCheck, CircleCheck, Code, Copy, KeyRound, LoaderCircle, Mail, ShieldCheck, UserX,
} from 'lucide-react'
import { Badge, Callout, Card, PageHeader } from '../../components/ui'
import { sourceById } from '../../data/skilliq'
import { useStore } from '../../store'
import { usePv } from './state'
import { BASE, ListingPreview, ME, MY_ID, Req, useMe } from './shared'

type Step = 'confirm' | 'account' | 'prove' | 'done'
type Method = 'service' | 'code' | 'email'
const STEPS: { k: Step; t: string }[] = [
  { k: 'confirm', t: 'Is this you?' }, { k: 'account', t: 'Your account' }, { k: 'prove', t: 'Prove control' }, { k: 'done', t: 'Claimed' },
]
const VERIFY_CODE = 'skilliq-site-verification=KM7Q4X'
const FREE_MAIL = /@(gmail|yahoo|outlook|hotmail|proton|icloud|rediffmail)\./i

export default function Claim() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next')
  const { me, claimListing } = useMe()
  const { claimMethod, setClaimMethod } = usePv()
  const { toast } = useStore()

  const [step, setStep] = useState<Step>('confirm')
  const [adult, setAdult] = useState(false)
  const [terms, setTerms] = useState(false)
  const [method, setMethod] = useState<Method>('service')
  const [busy, setBusy] = useState(false)
  const [verifiedBy, setVerifiedBy] = useState<string | null>(null)
  const [codePlaced, setCodePlaced] = useState(false)
  const [codeMsg, setCodeMsg] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [emailErr, setEmailErr] = useState<string | null>(null)
  const [emailSent, setEmailSent] = useState(false)
  const [otp, setOtp] = useState('')

  const portfolio = me.sources.find(s => sourceById(s.sourceId).kind === 'Public page')
  const domain = portfolio ? portfolio.url.split('/')[0] : 'kabirmenon.example'
  const signIn = me.sources.filter(s => sourceById(s.sourceId).kind === 'Official API' || sourceById(s.sourceId).kind === 'Maps and places')

  useEffect(() => {
    if (!emailSent) return
    const t = setTimeout(() => setOtp('306514'), 1200)
    return () => clearTimeout(t)
  }, [emailSent])

  const run = (label: string, ms = 1400) => {
    setBusy(true)
    setTimeout(() => { setBusy(false); setVerifiedBy(label) }, ms)
  }

  const finish = () => {
    if (!verifiedBy || !adult) return
    claimListing(MY_ID)
    setClaimMethod(verifiedBy)
    setStep('done')
    toast('Listing claimed. Your edits now override collected data.')
  }

  if (me.claimed && step !== 'done') {
    return (
      <>
        <PageHeader eyebrow="SkillIQ · Provider" title="Your listing is claimed" subtitle="Only you can edit it. Your edits override anything SkillIQ collected." />
        <div className="grid g-main">
          <Card title="Claim details">
            <div className="col" style={{ gap: 10 }}>
              <div className="row"><CircleCheck width={18} color="var(--ok)" /><span className="small">Claimed by <b>{ME}</b></span></div>
              <div className="row"><KeyRound width={18} color="var(--muted-2)" /><span className="small">Proved by {claimMethod ?? 'signing in with the music platform'}</span></div>
              <div className="row"><ShieldCheck width={18} color="var(--muted-2)" /><span className="small">Creators see the Claimed badge and a “Provider-submitted” source</span></div>
            </div>
            <div className="row wrap mt-16">
              <button className="btn btn-primary" onClick={() => nav(`${BASE}/listing`)}>Edit my listing <ArrowRight /></button>
              <button className="btn" onClick={() => nav(`${BASE}/privacy`)}>Hide or remove it</button>
            </div>
          </Card>
          <Card title="How creators see you"><ListingPreview l={me} compact /></Card>
        </div>
      </>
    )
  }

  const idx = STEPS.findIndex(s => s.k === step)

  return (
    <>
      <PageHeader eyebrow="SkillIQ · Provider" title="Claim your listing"
        subtitle={<>SkillIQ built this listing from public pages. Claim it to correct it, choose which sources show, and join projects. <Req id="FR-C5" /></>} />

      <div className="pv-wizard mb-16" aria-label={`Step ${idx + 1} of ${STEPS.length}`}>
        {STEPS.map((s, i) => (
          <div key={s.k} className={'pv-wstep' + (i < idx ? ' done' : i === idx ? ' now' : '')}>
            <span className="n">{i < idx ? <CircleCheck width={14} /> : i + 1}</span>{s.t}
          </div>
        ))}
      </div>

      <div className="grid g-main">
        <Card>
          {step === 'confirm' && (
            <>
              <h3>Is this you?</h3>
              <p className="small muted mt-4">We found this listing on {me.sources.length} public source{me.sources.length > 1 ? 's' : ''}. Nothing private was collected.</p>
              <div className="mt-16"><ListingPreview l={me} /></div>
              <div className="pv-srcs mt-16">
                {me.sources.map(s => (
                  <div key={s.sourceId} className="pv-src">
                    <span className="strong small">{sourceById(s.sourceId).name}</span>
                    <span className="xs muted">{s.url} · found {s.found} · matched by {s.method.toLowerCase()}</span>
                  </div>
                ))}
              </div>
              <div className="row wrap mt-16">
                <button className="btn btn-primary" onClick={() => setStep('account')}>Yes, this is me <ArrowRight /></button>
                <Link className="btn" to={`/remove?listing=${MY_ID}`}><UserX />This is not me</Link>
              </div>
            </>
          )}

          {step === 'account' && (
            <>
              <h3>Your account</h3>
              <p className="small muted mt-4">Signed in as {ME} with one IQ account. The same account works on Talent-IQ.</p>
              <label className="pv-check mt-16">
                <input type="checkbox" checked={adult} onChange={e => setAdult(e.target.checked)} />
                <span><b>I am 18 or older.</b> <span className="muted">SkillIQ has no listings or accounts for anyone under 18.</span> <Req id="FR-A2" /></span>
              </label>
              <label className="pv-check mt-8">
                <input type="checkbox" checked={terms} onChange={e => setTerms(e.target.checked)} />
                <span>I agree to the provider terms and the privacy notice.</span>
              </label>
              {!adult && <div className="field-hint">You cannot continue without confirming your age.</div>}
              <div className="row wrap mt-16">
                <button className="btn" onClick={() => setStep('confirm')}><ArrowLeft />Back</button>
                <button className="btn btn-primary" disabled={!adult || !terms} onClick={() => setStep('prove')}>Continue <ArrowRight /></button>
              </div>
            </>
          )}

          {step === 'prove' && (
            <>
              <h3>Prove you control one source</h3>
              <p className="small muted mt-4">Pick one method. An unverified claim never gains control of the listing.</p>
              <div className="pv-methods mt-16">
                {([
                  { k: 'service', i: KeyRound, t: 'Sign in with the source', d: 'Use the account where your listing was found' },
                  { k: 'code', i: Code, t: 'Place a code on your page', d: `Add a short code to ${domain}` },
                  { k: 'email', i: Mail, t: 'Email at your domain', d: `An address ending in @${domain}` },
                ] as const).map(m => (
                  <button key={m.k} className={'pv-method' + (method === m.k ? ' on' : '')} onClick={() => { setMethod(m.k); setVerifiedBy(null) }} disabled={busy}>
                    <m.i width={18} /><span><span className="strong small" style={{ display: 'block' }}>{m.t}</span><span className="xs muted">{m.d}</span></span>
                  </button>
                ))}
              </div>

              <div className="pv-method-body mt-16">
                {method === 'service' && (
                  <div className="col" style={{ gap: 8 }}>
                    {signIn.map(s => (
                      <div key={s.sourceId} className="row between pv-src">
                        <span><span className="strong small" style={{ display: 'block' }}>{sourceById(s.sourceId).name}</span><span className="xs muted">{s.url}</span></span>
                        <button className="btn btn-sm" disabled={busy || !!verifiedBy} onClick={() => run(`signing in with ${sourceById(s.sourceId).name}`)}>
                          {busy ? <LoaderCircle className="spin" /> : <KeyRound />}Sign in
                        </button>
                      </div>
                    ))}
                    <div className="xs muted">SkillIQ only reads that the account matches this listing. It never posts for you.</div>
                  </div>
                )}

                {method === 'code' && (
                  <div className="col" style={{ gap: 10 }}>
                    <div className="small">Add this line to the home page of <b>{domain}</b>, as text or a meta tag:</div>
                    <div className="pv-code">
                      <code>{VERIFY_CODE}</code>
                      <button className="btn btn-ghost btn-sm" onClick={() => { navigator.clipboard?.writeText(VERIFY_CODE).catch(() => undefined); toast('Code copied') }}><Copy />Copy</button>
                    </div>
                    <label className="pv-check"><input type="checkbox" checked={codePlaced} onChange={e => { setCodePlaced(e.target.checked); setCodeMsg(null) }} /><span>I have added the code and published the page</span></label>
                    <div className="row">
                      <button className="btn btn-sm" disabled={busy || !!verifiedBy} onClick={() => {
                        if (!codePlaced) { setCodeMsg('We could not find the code on the page yet. Publish it, then check again.'); return }
                        setCodeMsg(null); run(`a code on ${domain}`, 1700)
                      }}>{busy ? <LoaderCircle className="spin" /> : <Code />}Check my page</button>
                    </div>
                    {codeMsg && <div className="field-err">{codeMsg}</div>}
                  </div>
                )}

                {method === 'email' && (
                  <div className="col" style={{ gap: 10 }}>
                    <label className="label" htmlFor="pv-mail" style={{ margin: 0 }}>Email at your domain</label>
                    <div className="row">
                      <input id="pv-mail" className={'input' + (emailErr ? ' input-err' : '')} placeholder={`hello@${domain}`} value={email}
                        onChange={e => { setEmail(e.target.value); setEmailErr(null) }} disabled={emailSent} />
                      <button className="btn" disabled={emailSent || !email} onClick={() => {
                        const v = email.trim().toLowerCase()
                        if (FREE_MAIL.test(v)) return setEmailErr('Free email addresses cannot prove control. Use an address at your own domain.')
                        if (!v.endsWith(`@${domain}`)) return setEmailErr(`Use an address ending in @${domain}, the domain on your listing.`)
                        setEmailSent(true)
                      }}>Send code</button>
                    </div>
                    {emailErr && <div className="field-err">{emailErr}</div>}
                    {emailSent && (
                      <>
                        <div className="xs muted row gap-4">{otp ? <><CircleCheck width={13} color="var(--ok)" />Code received</> : <><LoaderCircle width={13} className="spin" />Waiting for the email…</>}</div>
                        <div className="row">
                          <input className="input num" style={{ maxWidth: 160, letterSpacing: '.2em' }} value={otp} onChange={e => setOtp(e.target.value)} aria-label="6-digit code" />
                          <button className="btn btn-sm" disabled={otp.length < 6 || !!verifiedBy} onClick={() => setVerifiedBy(`an email at ${domain}`)}>Verify</button>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {verifiedBy
                ? <div className="mt-16"><Callout tone="ok">Verified by {verifiedBy}. You can claim the listing now.</Callout></div>
                : <div className="mt-16"><Callout tone="info" icon={<ShieldCheck />}>Not verified yet. Until you are, the listing stays as collected and nobody can edit it.</Callout></div>}

              <div className="row wrap mt-16">
                <button className="btn" onClick={() => setStep('account')} disabled={busy}><ArrowLeft />Back</button>
                <button className="btn btn-primary" disabled={!verifiedBy} onClick={finish}><BadgeCheck />Claim listing</button>
              </div>
            </>
          )}

          {step === 'done' && (
            <div className="center" style={{ padding: '12px 0' }}>
              <span className="pv-done"><BadgeCheck /></span>
              <h3 className="mt-12">You control this listing now</h3>
              <p className="small muted mt-4">Creators see the Claimed badge. Your edits replace anything SkillIQ collected, and you choose which sources show.</p>
              <div className="row wrap mt-16" style={{ justifyContent: 'center' }}>
                {next === 'invitations'
                  ? <button className="btn btn-primary" onClick={() => nav(`${BASE}/invitations`)}>Back to my invitation <ArrowRight /></button>
                  : <button className="btn btn-primary" onClick={() => nav(`${BASE}/listing`)}>Edit my listing <ArrowRight /></button>}
                <button className="btn" onClick={() => nav(`${BASE}/insights`)}>See my insights</button>
              </div>
            </div>
          )}
        </Card>

        <div className="col" style={{ gap: 16 }}>
          <Card title="What claiming gives you">
            <div className="col small" style={{ gap: 10 }}>
              <div className="row-top"><CircleCheck width={16} color="var(--ok)" style={{ flex: 'none', marginTop: 2 }} />Edit skills, summary, area and contact route</div>
              <div className="row-top"><CircleCheck width={16} color="var(--ok)" style={{ flex: 'none', marginTop: 2 }} />Choose which sources creators see</div>
              <div className="row-top"><CircleCheck width={16} color="var(--ok)" style={{ flex: 'none', marginTop: 2 }} />Join projects and message their teams</div>
              <div className="row-top"><CircleCheck width={16} color="var(--ok)" style={{ flex: 'none', marginTop: 2 }} />Daily search-appearance counts</div>
              <div className="row-top"><CircleCheck width={16} color="var(--ok)" style={{ flex: 'none', marginTop: 2 }} />Hide or remove the listing in one step</div>
            </div>
            <div className="mt-12"><Badge tone="ok">Free for every provider</Badge></div>
          </Card>
          <Card title="Not you?">
            <p className="small muted">If this listing is about someone else, or two people were merged by mistake, tell us. Anyone can ask for a listing to be removed without an account.</p>
            <Link className="btn btn-sm mt-12" to={`/remove?listing=${MY_ID}`}>Request removal</Link>
          </Card>
        </div>
      </div>
    </>
  )
}
