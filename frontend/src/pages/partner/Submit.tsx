import { RefObject, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Check, CircleAlert, Link2, Lock, MessageSquare, Search, ShieldCheck, Smartphone, Upload, UserPlus } from 'lucide-react'
import { AIExplain, Avatar, Badge, Callout, Card, PageHeader, Segmented } from '../../components/ui'
import { companyById } from '../../data/jobs'
import { lpa, lpaRange } from '../../data/format'
import { useStore } from '../../store'
import { DupOutcome, duplicateCheck, POOL, PoolCandidate } from './data'
import { usePartner } from './state'

type Phase = 'pick' | 'checking' | 'result' | 'consent' | 'done'
const STEPS = [
  'Matching identity across Talent-IQ (phone, email, Passport ID)',
  'Checking direct applications to this job',
  'Checking partner submissions in the 90-day ownership window',
]

export default function Submit() {
  const [params] = useSearchParams()
  const { mandates, addSubmission, removeSubmission } = usePartner()
  const { toast } = useStore()
  const active = mandates.filter(m => m.status === 'active')
  const [mandateId, setMandateId] = useState(params.get('mandate') && active.some(m => m.id === params.get('mandate')) ? params.get('mandate')! : active[0]?.id ?? '')
  const [cand, setCand] = useState<PoolCandidate | null>(null)
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState(false)
  const [newName, setNewName] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [phase, setPhase] = useState<Phase>('pick')
  const [step, setStep] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [outcome, setOutcome] = useState<DupOutcome | null>(null)
  const [method, setMethod] = useState<'otp' | 'link'>('otp')
  const [otpSent, setOtpSent] = useState(false)
  const [otp, setOtp] = useState(['', '', '', ''])
  const otpRefs = useRef<(HTMLInputElement | null)[]>([])
  const [note, setNote] = useState('')

  const mandate = mandates.find(m => m.id === mandateId)
  const company = mandate ? companyById(mandate.companyId) : null

  const pool = useMemo(() => POOL.filter(p => !q || (p.name + p.headline + p.skills.join(' ') + p.city).toLowerCase().includes(q.toLowerCase())), [q])

  const reset = () => { setPhase('pick'); setOutcome(null); setStep(0); setOtpSent(false); setOtp(['', '', '', '']); setNote('') }

  useEffect(() => { reset() }, [mandateId, cand?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const runCheck = () => {
    if (!cand || !mandate) return
    setPhase('checking'); setStep(0)
    const t0 = performance.now()
    const timers = [450, 900, 1350].map((ms, i) => setTimeout(() => setStep(i + 1), ms))
    timers.push(setTimeout(() => {
      setElapsed((performance.now() - t0) / 1000)
      setOutcome(duplicateCheck(mandate.id, cand.id))
      setPhase('result')
    }, 1500))
  }

  const addNew = () => {
    if (!newName.trim() || newPhone.replace(/\D/g, '').length < 10) return
    const c: PoolCandidate = {
      id: 'new-' + Date.now(), name: newName.trim(), headline: 'Added just now', city: mandate?.city ?? 'Pune', experience: '—', skills: [],
      expectedLpa: 0, notice: '—', phone: newPhone, color: '#b45309', outreachConsent: false, lastContact: 'Now', tags: ['New'],
    }
    setCand(c); setAdding(false); setNewName(''); setNewPhone('')
  }

  const submit = (consented: boolean) => {
    if (!cand || !mandate) return
    const id = 'sub-' + Date.now()
    addSubmission({
      id, candidate: cand.name, color: cand.color, mandateId: mandate.id, stage: consented ? 'Under review' : 'Consent pending',
      recruiter: 'Vikram Malhotra', submitted: 'Today', updated: 'Just now', ownershipUntil: consented ? '13 Mar 2027' : 'Starts at consent',
    })
    setPhase('done')
    toast(consented ? <>Submitted <b>{cand.name}</b> to {company?.name}. You own this candidate for this job until 13 Mar 2027.</> : <>Consent link sent to {cand.name}. The profile stays hidden until they confirm.</>,
      () => { removeSubmission(id); reset() })
  }

  const otpFilled = otp.every(d => d.length === 1)

  return (
    <>
      <PageHeader title="Submit a candidate" subtitle="Duplicate protection in under 2 seconds and per-submission consent. The organization sees nothing until the candidate agrees." />

      <div className="grid g-main">
        <div className="col gap-16">
          <Card title="1 · Mandate">
            {active.length === 0 ? (
              <Callout tone="warn">Accept a mandate first. <Link to="/app/partner/mandates" className="strong">Browse mandates</Link></Callout>
            ) : (
              <div className="col gap-12">
                <select className="select" value={mandateId} onChange={e => setMandateId(e.target.value)} aria-label="Mandate">
                  {active.map(m => <option key={m.id} value={m.id}>{m.role} · {companyById(m.companyId).name}</option>)}
                </select>
                {mandate && company && (
                  <div className="row wrap small muted" style={{ gap: 14 }}>
                    <span>{mandate.city} · {mandate.workMode}</span>
                    <span>{lpaRange(mandate.salaryMin, mandate.salaryMax)}</span>
                    <span>{mandate.seats - mandate.filled} seats open</span>
                    <span className="row gap-4"><Lock width={13} />{mandate.feePct}% fee · {mandate.replacementDays}-day replacement</span>
                  </div>
                )}
              </div>
            )}
          </Card>

          <Card title="2 · Candidate from your private pool" actions={<button className="btn btn-sm" onClick={() => setAdding(a => !a)}><UserPlus />Add new</button>}>
            {adding && (
              <div className="card card-pad mb-12" style={{ background: 'var(--surface-2)' }}>
                <div className="grid g-2" style={{ gap: 10 }}>
                  <div><label className="label" htmlFor="nn">Full name</label><input id="nn" className="input" value={newName} onChange={e => setNewName(e.target.value)} placeholder="e.g. Pranav Kulkarni" /></div>
                  <div><label className="label" htmlFor="np">Mobile number</label><input id="np" className="input" value={newPhone} onChange={e => setNewPhone(e.target.value)} placeholder="+91 98xxx xxxxx" inputMode="tel" /></div>
                </div>
                <div className="row mt-12" style={{ justifyContent: 'flex-end' }}>
                  <button className="btn btn-primary btn-sm" onClick={addNew} disabled={!newName.trim() || newPhone.replace(/\D/g, '').length < 10}>Use this candidate</button>
                </div>
              </div>
            )}
            <div className="input-wrap mb-12">
              <Search />
              <input className="input" placeholder="Search your pool of 1,240 candidates" value={q} onChange={e => setQ(e.target.value)} aria-label="Search pool" />
            </div>
            <div className="col" style={{ gap: 8, maxHeight: 340, overflowY: 'auto', paddingRight: 4 }}>
              {cand?.id.startsWith('new-') && (
                <button className="ptr-pool-item on"><Avatar name={cand.name} color={cand.color} size={34} /><span className="grow"><span className="strong small">{cand.name}</span><span className="xs muted" style={{ display: 'block' }}>New · {cand.phone}</span></span></button>
              )}
              {pool.map(p => (
                <button key={p.id} className={'ptr-pool-item' + (cand?.id === p.id ? ' on' : '')} onClick={() => setCand(p)} aria-pressed={cand?.id === p.id}>
                  <Avatar name={p.name} color={p.color} size={34} />
                  <span className="grow" style={{ minWidth: 0 }}>
                    <span className="strong small" style={{ display: 'block' }}>{p.name}</span>
                    <span className="xs muted truncate" style={{ display: 'block' }}>{p.headline} · {p.city} · {p.experience}</span>
                  </span>
                  <span className="xs muted nowrap">{lpa(p.expectedLpa)} · {p.notice}</span>
                </button>
              ))}
            </div>
          </Card>

          <Card title="3 · Duplicate check and consent">
            {!cand ? (
              <p className="muted small">Pick a candidate to run the duplicate check.</p>
            ) : phase === 'pick' ? (
              <div className="row between wrap gap-12">
                <div className="row gap-12">
                  <Avatar name={cand.name} color={cand.color} />
                  <div><div className="strong">{cand.name}</div><div className="xs muted">for {mandate?.role} · {company?.name}</div></div>
                </div>
                <button className="btn btn-primary" onClick={runCheck}><ShieldCheck />Run duplicate check</button>
              </div>
            ) : phase === 'checking' ? (
              <div className="ptr-check" aria-live="polite">
                {STEPS.map((s, i) => (
                  <div key={s} className={'ptr-step' + (step > i ? ' done' : step === i ? ' run' : '')}>
                    <span className="dot">{step > i && <Check />}</span>{s}
                  </div>
                ))}
              </div>
            ) : (
              <Outcome
                outcome={outcome!} elapsed={elapsed} cand={cand} phase={phase} method={method} setMethod={setMethod}
                otpSent={otpSent} setOtpSent={setOtpSent} otp={otp} setOtp={setOtp} otpRefs={otpRefs} otpFilled={otpFilled}
                note={note} setNote={setNote} onSubmit={submit} onReset={() => { setCand(null); reset() }}
              />
            )}
          </Card>
        </div>

        <div className="col gap-16">
          <Card title="Ownership rules (BR-06)">
            <div className="col gap-12 small">
              <div className="row-top"><Check width={16} color="#15803d" style={{ marginTop: 2 }} /><span>The first valid, candidate-consented submission owns that candidate <b>for that job for 90 days</b>.</span></div>
              <div className="row-top"><Check width={16} color="#15803d" style={{ marginTop: 2 }} /><span>An earlier <b>direct application</b> by the candidate takes precedence over any partner.</span></div>
              <div className="row-top"><Check width={16} color="#15803d" style={{ marginTop: 2 }} /><span>Ownership starts only when the candidate consents by OTP or link.</span></div>
              <div className="row-top"><Check width={16} color="#15803d" style={{ marginTop: 2 }} /><span>Disputes are decided by Talent-IQ within 10 business days, with evidence from both sides.</span></div>
            </div>
          </Card>
          <Card title="Who sees what">
            <table className="table">
              <tbody>
                <tr><td className="muted small">Before consent</td><td className="small">Nobody outside your agency</td></tr>
                <tr><td className="muted small">After consent</td><td className="small">{company?.name ?? 'The organization'} sees the Talent Passport, masked contact</td></tr>
                <tr><td className="muted small">You see</td><td className="small">Live stage, synced within 5 min. Never interview notes.</td></tr>
              </tbody>
            </table>
          </Card>
          {cand && mandate && cand.skills.length > 0 && (
            <AIExplain>{cand.name.split(' ')[0]} matches {cand.skills.filter(s => mandate.skills.includes(s)).length} of {mandate.skills.length} required skills ({cand.skills.filter(s => mandate.skills.includes(s)).join(', ') || 'none'}), and expects {lpa(cand.expectedLpa)} against a {lpaRange(mandate.salaryMin, mandate.salaryMax)} band.</AIExplain>
          )}
        </div>
      </div>
    </>
  )
}

function Outcome(p: {
  outcome: DupOutcome; elapsed: number; cand: PoolCandidate; phase: Phase; method: 'otp' | 'link'; setMethod: (m: 'otp' | 'link') => void
  otpSent: boolean; setOtpSent: (v: boolean) => void; otp: string[]; setOtp: (v: string[]) => void; otpRefs: RefObject<(HTMLInputElement | null)[]>
  otpFilled: boolean; note: string; setNote: (v: string) => void; onSubmit: (consented: boolean) => void; onReset: () => void
}) {
  const { outcome, elapsed, cand } = p
  const time = <Badge tone="outline">Checked in {elapsed.toFixed(1)} s</Badge>

  if (outcome.kind === 'direct') return (
    <div className="col gap-12">
      <div className="row between"><Badge tone="bad" icon={<CircleAlert />} lg>Direct application takes precedence</Badge>{time}</div>
      <Callout tone="warn">{cand.name} applied directly to this job {outcome.days} days ago. Under BR-06 an earlier direct application wins, so this submission cannot earn a fee. Consider them for your other mandates.</Callout>
      <div><button className="btn" onClick={p.onReset}>Choose another candidate</button></div>
    </div>
  )
  if (outcome.kind === 'owned') return (
    <div className="col gap-12">
      <div className="row between"><Badge tone="warn" icon={<Lock />} lg>Owned by another partner</Badge>{time}</div>
      <Callout tone="warn">{outcome.by} submitted {cand.name} with consent first. They own this candidate for this job until <b>{outcome.until}</b>. Their identity details are not shown to you.</Callout>
      <div><button className="btn" onClick={p.onReset}>Choose another candidate</button></div>
    </div>
  )
  if (outcome.kind === 'mine') return (
    <div className="col gap-12">
      <div className="row between"><Badge tone="ok" icon={<Check />} lg>Already yours</Badge>{time}</div>
      <Callout tone="ok">You submitted {cand.name} for this job on {outcome.since}. Track progress in the pipeline.</Callout>
      <div className="row"><Link to="/app/partner/pipeline" className="btn">Open pipeline</Link><button className="btn btn-ghost" onClick={p.onReset}>Choose another</button></div>
    </div>
  )

  if (p.phase === 'done') return (
    <div className="col gap-12">
      <Callout tone="ok">Submission recorded with a timestamp in the consent ledger.</Callout>
      <div className="row"><Link to="/app/partner/pipeline" className="btn">View in pipeline</Link><button className="btn btn-ghost" onClick={p.onReset}>Submit another</button></div>
    </div>
  )

  const setDigit = (i: number, v: string) => {
    const d = v.replace(/\D/g, '').slice(-1)
    const next = [...p.otp]; next[i] = d; p.setOtp(next)
    if (d && i < 3) p.otpRefs.current[i + 1]?.focus()
  }

  return (
    <div className="col gap-16">
      <div className="row between"><Badge tone="ok" icon={<ShieldCheck />} lg>No duplicate found</Badge>{time}</div>
      <div>
        <div className="label">How should {cand.name.split(' ')[0]} consent to this submission?</div>
        <Segmented value={p.method} onChange={p.setMethod} options={[
          { value: 'otp', label: <><Smartphone />OTP on call</> },
          { value: 'link', label: <><Link2 />WhatsApp or SMS link</> },
        ]} />
      </div>
      <div>
        <label className="label" htmlFor="note">Note to the hiring team (optional)</label>
        <textarea id="note" className="textarea" style={{ minHeight: 64 }} value={p.note} onChange={e => p.setNote(e.target.value)} placeholder="Why this candidate fits. No personal contact details: they are masked." />
      </div>
      {p.method === 'otp' ? (
        !p.otpSent ? (
          <div><button className="btn btn-primary" onClick={() => p.setOtpSent(true)}><MessageSquare />Send OTP to {cand.phone}</button></div>
        ) : (
          <div className="col gap-12">
            <div className="small muted">Ask {cand.name.split(' ')[0]} to read out the 4-digit code. Demo: type any 4 digits.</div>
            <div className="ptr-otp">
              {p.otp.map((d, i) => (
                <input key={i} ref={el => { p.otpRefs.current[i] = el }} value={d} inputMode="numeric" aria-label={`OTP digit ${i + 1}`} onChange={e => setDigit(i, e.target.value)}
                  onKeyDown={e => { if (e.key === 'Backspace' && !d && i > 0) p.otpRefs.current[i - 1]?.focus() }} />
              ))}
            </div>
            <div><button className="btn btn-primary" disabled={!p.otpFilled} onClick={() => p.onSubmit(true)}><Upload />Verify consent and submit</button></div>
          </div>
        )
      ) : (
        <div className="col gap-8">
          <div className="small muted">{cand.name.split(' ')[0]} gets a link showing the job, salary band and who will see their profile. Ownership starts when they tap Agree.</div>
          <div><button className="btn btn-primary" onClick={() => p.onSubmit(false)}><Link2 />Send consent link</button></div>
        </div>
      )}
    </div>
  )
}
