import { useRef, useState } from 'react'
import { Award, Ban, Check, CircleAlert, FileCheck2, KeyRound, Link2, Plus, QrCode, Search, ShieldCheck, Signature } from 'lucide-react'
import { Badge, Callout, Card, EmptyState, Modal, PageHeader, Progress, Tabs } from '../../components/ui'
import { useStore } from '../../store'
import { Credential, CredType, INSTITUTION, PENDING_SIGN } from './data'
import { useEdu } from './state'

type Tab = 'sign' | 'issued' | 'verify'

export default function Credentials() {
  const [tab, setTab] = useState<Tab>('sign')
  const { credentials } = useEdu()
  const [pending, setPending] = useState(PENDING_SIGN)
  const [issueOpen, setIssueOpen] = useState(false)

  return (
    <>
      <PageHeader title="Verifiable credentials" subtitle="Issue degrees, marksheets, certificates and internship completions as tamper-evident credentials that stay with students for life."
        actions={<button className="btn btn-primary" onClick={() => setIssueOpen(true)}><Plus />Issue credential</button>} />

      <div className="grid g-3 mb-16">
        <Card>
          <div className="row gap-12">
            <span className="logo-tile" style={{ width: 38, height: 38, background: '#ecfdf3', color: '#15803d' }}><Link2 width={18} /></span>
            <div className="grow"><div className="small strong">DigiLocker issuer</div><div className="xs muted">Connected · 41,280 documents pushed</div></div>
            <Badge tone="ok">Live</Badge>
          </div>
        </Card>
        <Card>
          <div className="row gap-12">
            <span className="logo-tile" style={{ width: 38, height: 38, background: '#ecfdf3', color: '#15803d' }}><FileCheck2 width={18} /></span>
            <div className="grow"><div className="small strong">APAAR IDs linked</div><div className="xs muted">2,612 of 3,000 students · credits synced to ABC</div></div>
            <Badge tone="ok">87%</Badge>
          </div>
        </Card>
        <Card>
          <div className="row gap-12">
            <span className="logo-tile" style={{ width: 38, height: 38, background: '#ecfdf3', color: '#15803d' }}><KeyRound width={18} /></span>
            <div className="grow"><div className="small strong">Signing key</div><div className="xs muted">W3C Verifiable Credentials · rotated 1 Oct 2026</div></div>
            <Badge tone="ok">Valid</Badge>
          </div>
        </Card>
      </div>

      <Tabs<Tab> value={tab} onChange={setTab} tabs={[
        { value: 'sign', label: 'Ready to sign', count: pending.reduce((a, p) => a + p.count, 0) },
        { value: 'issued', label: 'Issued', count: credentials.length },
        { value: 'verify', label: 'Verify a credential' },
      ]} />

      {tab === 'sign' && <SignQueue pending={pending} setPending={setPending} />}
      {tab === 'issued' && <Issued />}
      {tab === 'verify' && <Verify />}

      <IssueOne open={issueOpen} onClose={() => setIssueOpen(false)} />
    </>
  )
}

function SignQueue({ pending, setPending }: { pending: typeof PENDING_SIGN; setPending: (p: typeof PENDING_SIGN) => void }) {
  const { setCredentials } = useEdu()
  const { toast } = useStore()
  const [batch, setBatch] = useState<(typeof PENDING_SIGN)[number] | null>(null)
  const [phase, setPhase] = useState<'otp' | 'signing' | 'done'>('otp')
  const [otp, setOtp] = useState('')
  const [progress, setProgress] = useState(0)

  const start = (b: (typeof PENDING_SIGN)[number]) => { setBatch(b); setPhase('otp'); setOtp(''); setProgress(0) }
  const sign = () => {
    if (!batch) return
    setPhase('signing')
    let p = 0
    const t = setInterval(() => {
      p += 10; setProgress(p)
      if (p >= 100) {
        clearInterval(t)
        setPhase('done')
        const rec: Credential = { id: `SIT-VC-2026-05${String(Math.floor(Math.random() * 900) + 100)}`, type: batch.type, title: `${batch.title} (batch of ${batch.count})`, student: `${batch.count} students`, issued: '13 Dec 2026', status: 'Active', digilocker: true }
        setCredentials(c => [rec, ...c])
        const prev = pending
        setPending(pending.filter(x => x.title !== batch.title))
        toast(<>{batch.count} credentials signed and pushed to DigiLocker. Students see them on their Talent Passport now.</>, () => {
          setCredentials(c => c.filter(x => x.id !== rec.id)); setPending(prev)
        })
      }
    }, 120)
  }

  if (pending.length === 0) return <Card><EmptyState icon={<Award />} title="Nothing waiting to be signed">New results and completions appear here when the Exam Cell or employers confirm them.</EmptyState></Card>

  return (
    <>
      <div className="col gap-12">
        {pending.map(p => (
          <Card key={p.title}>
            <div className="row gap-16 wrap">
              <span className="logo-tile" style={{ width: 42, height: 42, background: 'var(--role-soft)', color: 'var(--role)' }}><Award width={20} /></span>
              <div className="grow" style={{ minWidth: 0 }}>
                <div className="row wrap gap-8"><span className="strong">{p.title}</span><Badge tone="outline">{p.type}</Badge></div>
                <div className="xs muted mt-4">{p.note}</div>
              </div>
              <span className="badge badge-role badge-lg">{p.count} ready</span>
              <button className="btn btn-primary" onClick={() => start(p)}><Signature />Sign batch</button>
            </div>
          </Card>
        ))}
      </div>
      <p className="xs muted mt-12">Only verified institutions can issue credentials (EDU-01). Every signature is logged in the tamper-evident audit ledger.</p>

      <Modal open={!!batch} onClose={() => setBatch(null)} title={batch ? `Sign ${batch.count} credentials` : ''} subtitle="Authorized signatory signs once with Aadhaar eSign through a licensed provider."
        footer={phase === 'otp' ? <><button className="btn" onClick={() => setBatch(null)}>Cancel</button><button className="btn btn-primary" disabled={otp.replace(/\D/g, '').length !== 6} onClick={sign}><Signature />Sign and issue</button></>
          : phase === 'done' ? <button className="btn btn-primary" onClick={() => setBatch(null)}>Done</button> : undefined}>
        {batch && (
          <div className="col gap-12">
            <div className="edu-cred">
              <ShieldCheck width={22} color="#15803d" />
              <div>
                <div className="small strong">{batch.title}</div>
                <div className="xs muted">Issuer: {INSTITUTION.name} · AISHE {INSTITUTION.aishe}</div>
                <div className="xs muted">Signatory: {INSTITUTION.signatory}</div>
              </div>
            </div>
            {phase === 'otp' && (
              <div>
                <label className="label" htmlFor="esign">eSign OTP sent to the signatory's Aadhaar-linked mobile</label>
                <input id="esign" className="input edu-mono" inputMode="numeric" maxLength={6} placeholder="6-digit OTP (demo: any 6 digits)" value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} style={{ letterSpacing: '.3em', fontSize: 16 }} />
              </div>
            )}
            {phase !== 'otp' && (
              <div aria-live="polite">
                <div className="row between small mb-8"><span className="strong">{phase === 'done' ? 'Issued' : 'Signing and pushing to DigiLocker…'}</span><span className="num">{Math.round((progress / 100) * batch.count)} / {batch.count}</span></div>
                <Progress value={progress} />
                {phase === 'done' && <div className="mt-12"><Callout tone="ok">All {batch.count} credentials issued as W3C Verifiable Credentials. Any employer can verify one in under 3 seconds.</Callout></div>}
              </div>
            )}
          </div>
        )}
      </Modal>
    </>
  )
}

function Issued() {
  const { credentials, setCredentials } = useEdu()
  const { toast } = useStore()
  const [q, setQ] = useState('')
  const [revoke, setRevoke] = useState<Credential | null>(null)
  const [reason, setReason] = useState('Issued in error')
  const list = credentials.filter(c => !q || (c.id + c.title + c.student).toLowerCase().includes(q.toLowerCase()))

  const doRevoke = () => {
    if (!revoke) return
    const r = revoke
    setCredentials(cs => cs.map(c => (c.id === r.id ? { ...c, status: 'Revoked' } : c)))
    setRevoke(null)
    toast(<>Revoked {r.id}. Verifiers now see it as revoked: {reason.toLowerCase()}.</>, () => setCredentials(cs => cs.map(c => (c.id === r.id ? r : c))))
  }

  return (
    <>
      <div className="input-wrap mb-16" style={{ maxWidth: 360 }}>
        <Search />
        <input className="input" placeholder="Search by ID, title or student" value={q} onChange={e => setQ(e.target.value)} aria-label="Search credentials" />
      </div>
      <Card pad={false}>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Credential ID</th><th>Type</th><th>Title</th><th>Student</th><th>Issued</th><th>DigiLocker</th><th>Status</th><th /></tr></thead>
            <tbody>
              {list.map(c => (
                <tr key={c.id}>
                  <td className="edu-mono">{c.id}</td>
                  <td><span className="badge badge-outline">{c.type}</span></td>
                  <td className="small">{c.title}</td>
                  <td className="small">{c.student}</td>
                  <td className="small muted">{c.issued}</td>
                  <td>{c.digilocker ? <Badge tone="ok" icon={<Check />}>Synced</Badge> : <Badge>Not synced</Badge>}</td>
                  <td><Badge tone={c.status === 'Active' ? 'ok' : 'bad'}>{c.status}</Badge></td>
                  <td className="right">{c.status === 'Active' && <button className="btn btn-sm btn-ghost" onClick={() => setRevoke(c)}><Ban />Revoke</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <Modal open={!!revoke} onClose={() => setRevoke(null)} title="Revoke credential" subtitle={revoke ? `${revoke.id} · ${revoke.title}` : ''}
        footer={<><button className="btn" onClick={() => setRevoke(null)}>Cancel</button><button className="btn btn-danger" onClick={doRevoke}><Ban />Revoke</button></>}>
        <label className="label" htmlFor="rr">Reason (shown to verifiers)</label>
        <select id="rr" className="select" value={reason} onChange={e => setReason(e.target.value)}>
          <option>Issued in error</option><option>Superseded by a corrected credential</option><option>Academic misconduct finding</option><option>Fraudulent supporting documents</option>
        </select>
        <p className="xs muted mt-12">The student is notified, and the credential shows as revoked on their Talent Passport. The record itself is never deleted.</p>
      </Modal>
    </>
  )
}

function Verify() {
  const { credentials } = useEdu()
  const [id, setId] = useState('')
  const [state, setState] = useState<'idle' | 'checking' | 'done'>('idle')
  const [result, setResult] = useState<{ c?: Credential; ms: number } | null>(null)
  const t0 = useRef(0)

  const verify = (value = id) => {
    const v = value.trim().toUpperCase()
    if (!v) return
    setId(v); setState('checking'); t0.current = performance.now()
    setTimeout(() => {
      setResult({ c: credentials.find(c => c.id === v), ms: performance.now() - t0.current })
      setState('done')
    }, 900 + Math.random() * 500)
  }

  return (
    <div className="grid g-main">
      <Card title="Verify any Sahyadri credential">
        <form className="row" onSubmit={e => { e.preventDefault(); verify() }}>
          <div className="input-wrap grow">
            <QrCode />
            <input className="input edu-mono" placeholder="Credential ID, e.g. SIT-VC-2026-04412, or scan the QR code" value={id} onChange={e => setId(e.target.value)} aria-label="Credential ID" />
          </div>
          <button className="btn btn-primary" disabled={state === 'checking'}>{state === 'checking' ? 'Verifying…' : 'Verify'}</button>
        </form>
        <div className="row wrap gap-4 mt-12">
          <span className="xs muted">Try:</span>
          {['SIT-VC-2026-04412', 'SIT-VC-2025-00871', 'SIT-VC-2024-99999'].map(x => <button key={x} className="chip edu-mono" style={{ height: 26 }} onClick={() => verify(x)}>{x}</button>)}
        </div>

        <div className="mt-16" aria-live="polite">
          {state === 'checking' && <div className="row small muted"><span className="spin" style={{ width: 16, height: 16, border: '2px solid var(--line)', borderTopColor: 'var(--role)', borderRadius: '50%', display: 'inline-block' }} />Checking signature, issuer registry and revocation list…</div>}
          {state === 'done' && result && (
            result.c ? (
              result.c.status === 'Active' ? (
                <div className="edu-cred">
                  <ShieldCheck width={28} color="#15803d" />
                  <div className="grow">
                    <div className="row wrap gap-8"><span className="strong" style={{ color: '#166534' }}>Valid credential</span><Badge tone="outline">Verified in {(result.ms / 1000).toFixed(1)} s</Badge></div>
                    <table className="table mt-8" style={{ background: 'transparent' }}>
                      <tbody>
                        <tr><td className="muted small">Title</td><td className="small strong">{result.c.title}</td></tr>
                        <tr><td className="muted small">Holder</td><td className="small">{result.c.student}</td></tr>
                        <tr><td className="muted small">Issuer</td><td className="small">{INSTITUTION.name} · AISHE {INSTITUTION.aishe} · verified institution</td></tr>
                        <tr><td className="muted small">Issued</td><td className="small">{result.c.issued} · signed by {INSTITUTION.signatory}</td></tr>
                        <tr><td className="muted small">Integrity</td><td className="small edu-mono">sha256 9f2c…a71e · signature valid</td></tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <Callout tone="bad" icon={<Ban />}><b>Revoked credential.</b> {result.c.title} for {result.c.student} was revoked by the issuer. Do not rely on it. Checked in {(result.ms / 1000).toFixed(1)} s.</Callout>
              )
            ) : (
              <Callout tone="warn" icon={<CircleAlert />}><b>No credential found</b> with this ID in Sahyadri's registry. Check the ID or ask the holder to share it from their Talent Passport.</Callout>
            )
          )}
        </div>
      </Card>
      <Card title="How verification works">
        <div className="col gap-12 small">
          <div className="row-top"><Check width={16} color="#15803d" style={{ marginTop: 2 }} /><span>Each credential is a W3C Verifiable Credential signed with the institution's key.</span></div>
          <div className="row-top"><Check width={16} color="#15803d" style={{ marginTop: 2 }} /><span>Verifiers check the signature, the issuer's verified status and the revocation list in under 3 seconds.</span></div>
          <div className="row-top"><Check width={16} color="#15803d" style={{ marginTop: 2 }} /><span>Students hold their credentials for life, even after they graduate.</span></div>
        </div>
      </Card>
    </div>
  )
}

function IssueOne({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { students, setCredentials } = useEdu()
  const { toast } = useStore()
  const linked = students.filter(s => s.link === 'linked' && s.age >= 18)
  const [type, setType] = useState<CredType>('Certificate')
  const [student, setStudent] = useState(linked[0]?.name ?? '')
  const [title, setTitle] = useState('Cloud foundations course completion')

  const issue = () => {
    const rec: Credential = { id: `SIT-VC-2026-06${String(Math.floor(Math.random() * 900) + 100)}`, type, title, student, issued: '13 Dec 2026', status: 'Active', digilocker: true }
    setCredentials(c => [rec, ...c])
    onClose()
    toast(<>Issued {rec.id} to {student}</>, () => setCredentials(c => c.filter(x => x.id !== rec.id)))
  }

  return (
    <Modal open={open} onClose={onClose} title="Issue a credential" subtitle="Signed with the institution key and pushed to the student's DigiLocker and Talent Passport."
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!title.trim() || !student} onClick={issue}><Award />Issue</button></>}>
      <div className="col gap-12">
        <div>
          <label className="label" htmlFor="ct">Type</label>
          <select id="ct" className="select" value={type} onChange={e => setType(e.target.value as CredType)}>
            <option>Degree</option><option>Marksheet</option><option>Certificate</option><option>Internship completion</option>
          </select>
        </div>
        <div>
          <label className="label" htmlFor="cs">Student (linked accounts only)</label>
          <select id="cs" className="select" value={student} onChange={e => setStudent(e.target.value)}>
            {linked.map(s => <option key={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div><label className="label" htmlFor="ctt">Title</label><input id="ctt" className="input" value={title} onChange={e => setTitle(e.target.value)} /></div>
      </div>
    </Modal>
  )
}
