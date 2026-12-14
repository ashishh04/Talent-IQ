import { useEffect, useMemo, useState } from 'react'
import { Download, KeyRound, Link2, Lock, LoaderCircle, Search, ShieldCheck, Unlock } from 'lucide-react'
import { Badge, Callout, Card, Modal, PageHeader, Segmented } from '../../components/ui'
import { useStore } from '../../store'
import { AUDIT, AuditEvent } from './data'
import { SKILL_AUDIT, tsValue } from './skilliqData'

/** Both products write to one tamper-evident log; the product column says which one acted. */
type Product = 'Talent-IQ' | 'SkillIQ' | 'Platform'
type Ev = AuditEvent & { product: Product }
const ALL: Ev[] = [
  ...AUDIT.map(e => ({ ...e, product: 'Talent-IQ' as Product })),
  ...SKILL_AUDIT.map(e => ({ ...e, product: 'SkillIQ' as Product })),
].sort((a, b) => tsValue(b.ts) - tsValue(a.ts))
const PRODUCT_TONE: Record<Product, 'brand' | 'neutral' | 'dark'> = { 'Talent-IQ': 'brand', SkillIQ: 'neutral', Platform: 'dark' }

const CATS: AuditEvent['category'][] = ['Admin action', 'Consent', 'Data access', 'Config', 'AI']
const CAT_TONE: Record<AuditEvent['category'], 'brand' | 'ok' | 'warn' | 'info' | 'neutral'> = {
  'Admin action': 'neutral', Consent: 'ok', 'Data access': 'warn', Config: 'info', AI: 'brand',
}
const SCOPES = ['Compliance: read personal data for a grievance', 'Finance: approve payouts above ₹5,00,000', 'Support: read-only user view with consent', 'Super Admin: change brand rules']
const MAX_HOURS = 4

const short = (h: string) => `${h.slice(0, 6)}…${h.slice(-4)}`

export default function Audit() {
  const { toast } = useStore()
  const [cats, setCats] = useState<AuditEvent['category'][]>([])
  const [q, setQ] = useState('')
  const [role, setRole] = useState('All actors')
  const [verifying, setVerifying] = useState(false)
  const [verified, setVerified] = useState<number | null>(null)
  const [reqOpen, setReqOpen] = useState(false)
  const [scope, setScope] = useState(SCOPES[0])
  const [hours, setHours] = useState(2)
  const [why, setWhy] = useState('')
  const [elevatedUntil, setElevatedUntil] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const [events, setEvents] = useState<Ev[]>(ALL)
  const [product, setProduct] = useState<'all' | Product>('all')

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  useEffect(() => { if (elevatedUntil && now >= elevatedUntil) setElevatedUntil(null) }, [now, elevatedUntil])

  const roles = ['All actors', ...Array.from(new Set(ALL.map(a => a.actorRole)))]
  const list = useMemo(() => events.filter(e =>
    (product === 'all' || e.product === product) &&
    (!cats.length || cats.includes(e.category)) &&
    (role === 'All actors' || e.actorRole === role) &&
    (!q || `${e.actor} ${e.action} ${e.object}`.toLowerCase().includes(q.toLowerCase()))), [events, cats, role, q, product])

  const verify = () => {
    setVerifying(true); setVerified(null)
    setTimeout(() => { setVerifying(false); setVerified(events.length); toast(`${events.length} of ${events.length} events verified · hash chain intact`) }, 1400)
  }

  const left = elevatedUntil ? Math.max(0, elevatedUntil - now) : 0
  const hh = Math.floor(left / 3600000), mm = Math.floor((left % 3600000) / 60000), ss = Math.floor((left % 60000) / 1000)

  const grant = () => {
    const until = Date.now() + hours * 3600000
    setElevatedUntil(until)
    setEvents(ev => [{
      id: 'ev-new' + Date.now(), ts: new Date().toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }),
      actor: 'Meera Iyer', actorRole: 'Trust and Safety', action: `Elevated access granted for ${hours} h (approved by Divya Menon)`, object: scope,
      category: 'Admin action', ip: '10.20.4.18', elevated: true, product: 'Platform',
      hash: '7a' + Math.random().toString(16).slice(2, 14) + 'c90e', prev: ev[0].hash,
    }, ...ev])
    setReqOpen(false); setWhy('')
    toast(`Elevated access active for ${hours} h; every action is logged`)
  }

  return (
    <>
      <PageHeader eyebrow="Admin · ADM-01 · PLT-12" title="Audit log"
        subtitle="Tamper-evident record of every admin action, consent, data access, collection run and AI call across Talent-IQ and SkillIQ. Each entry carries the hash of the one before it."
        actions={<>
          <button className="btn" onClick={verify} disabled={verifying}>{verifying ? <LoaderCircle className="spin" /> : <ShieldCheck />}Verify chain</button>
          <button className="btn" onClick={() => toast('Audit extract exported (signed JSON Lines)')}><Download />Export</button>
        </>} />

      <div className={'adm-elevate' + (elevatedUntil ? ' on' : '')}>
        {elevatedUntil ? <Unlock /> : <Lock />}
        <div className="grow">
          {elevatedUntil ? (
            <>
              <div className="strong" style={{ color: '#fff' }}>Elevated access active · {scope.split(':')[0]}</div>
              <div className="xs" style={{ color: '#fed7aa' }}>Expires in <span className="num">{hh}:{String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}</span> · every action is recorded against this grant</div>
            </>
          ) : (
            <>
              <div className="strong" style={{ color: '#fff' }}>Standard access · MFA verified at 08:12 IST</div>
              <div className="xs" style={{ color: '#94a3b8' }}>Least privilege by default. Just-in-time elevation needs a reason and an approver, and expires within {MAX_HOURS} hours.</div>
            </>
          )}
        </div>
        {elevatedUntil
          ? <button className="btn btn-sm" onClick={() => { setElevatedUntil(null); toast('Elevated access ended') }}>End now</button>
          : <button className="btn btn-sm" onClick={() => setReqOpen(true)}><KeyRound />Request elevated access</button>}
      </div>

      {verified !== null && <div className="mb-16"><Callout tone="ok">Chain verified: {verified} of {verified} entries link to their predecessor hash; no gaps or edits since the last anchor at 00:00 IST.</Callout></div>}

      <div className="adm-filters">
        <Segmented value={product} onChange={setProduct} options={[
          { value: 'all', label: 'All products' }, { value: 'Talent-IQ', label: 'Talent-IQ' }, { value: 'SkillIQ', label: 'SkillIQ' }, { value: 'Platform', label: 'Platform' },
        ]} />
        <div className="input-wrap" style={{ width: 280 }}>
          <Search />
          <input className="input" style={{ height: 34 }} placeholder="Search actor, action or object" value={q} onChange={e => setQ(e.target.value)} aria-label="Search audit log" />
        </div>
        {CATS.map(c => (
          <button key={c} className={'chip' + (cats.includes(c) ? ' on' : '')} aria-pressed={cats.includes(c)}
            onClick={() => setCats(cs => cs.includes(c) ? cs.filter(x => x !== c) : [...cs, c])}>{c}</button>
        ))}
        <select className="select" value={role} onChange={e => setRole(e.target.value)} aria-label="Actor role">
          {roles.map(r => <option key={r}>{r}</option>)}
        </select>
      </div>

      <Card pad={false}>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Time (IST)</th><th>Product</th><th>Actor</th><th>Action</th><th>Category</th><th>IP</th><th>Hash chain</th></tr></thead>
            <tbody>
              {list.map(e => (
                <tr key={e.id}>
                  <td className="small nowrap num">{e.ts}</td>
                  <td><Badge tone={PRODUCT_TONE[e.product]}>{e.product}</Badge></td>
                  <td>
                    <div className="small strong">{e.actor}</div>
                    <div className="xs muted">{e.actorRole}</div>
                  </td>
                  <td>
                    <div className="small">{e.action}{e.elevated && <> <Badge tone="warn" icon={<KeyRound />}>Elevated</Badge></>}</div>
                    <div className="xs muted">{e.object}</div>
                  </td>
                  <td><Badge tone={CAT_TONE[e.category]}>{e.category}</Badge></td>
                  <td className="adm-mono muted">{e.ip}</td>
                  <td>
                    <div className="adm-hash adm-chain" title={`hash ${e.hash}\nprev ${e.prev}`}>
                      <i style={{ background: verified !== null ? 'var(--ok)' : 'var(--faint)' }} />{short(e.hash)}
                    </div>
                    <div className="adm-hash row gap-4"><Link2 width={11} height={11} />{short(e.prev)}</div>
                  </td>
                </tr>
              ))}
              {list.length === 0 && <tr><td colSpan={7} className="center muted" style={{ padding: 28 }}>No events match these filters.</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>
      <p className="xs muted mt-12">Entries cannot be edited or deleted, including by Super Admins. Support views of user data are consent-gated and logged (ADM-11).</p>

      <Modal open={reqOpen} onClose={() => setReqOpen(false)} title="Request elevated access" subtitle={`Just-in-time access expires automatically within ${MAX_HOURS} hours (ADM-01).`}
        footer={<>
          <button className="btn" onClick={() => setReqOpen(false)}>Cancel</button>
          <button className="btn btn-primary" disabled={why.trim().length < 10} onClick={grant}><KeyRound />Request and activate</button>
        </>}>
        <label className="label" htmlFor="scope">Scope</label>
        <select id="scope" className="select mb-12" value={scope} onChange={e => setScope(e.target.value)}>
          {SCOPES.map(s => <option key={s}>{s}</option>)}
        </select>
        <label className="label" htmlFor="dur">Duration: {hours} h</label>
        <input id="dur" type="range" className="adm-range mb-12" min={1} max={MAX_HOURS} value={hours} onChange={e => setHours(Number(e.target.value))} />
        <label className="label" htmlFor="why">Reason, with ticket number</label>
        <textarea id="why" className="textarea" value={why} onChange={e => setWhy(e.target.value)} placeholder="For example: GRV-0412, verify consent ledger entry for a grievance" />
        <div className="field-hint">Approver: Divya Menon (Super Admin). In this demo the approval is instant.</div>
      </Modal>
    </>
  )
}
