import { useEffect, useState } from 'react'
import { CalendarCheck, Check, CircleCheck, FilePenLine, Gift, Phone, RefreshCw, ShieldCheck, TriangleAlert, Trophy, UserPlus } from 'lucide-react'
import { AIExplain, Avatar, Badge, Callout, Card, MatchRing, PageHeader, Progress, ReleaseTag, Stat, Tabs } from '../../components/ui'
import { inr } from '../../data/format'
import { useStore } from '../../store'
import { BACKUPS, Offer } from './data'
import { useOrg } from './state'
import LoaderIcon from './LoaderIcon'

type Tab = 'pipeline' | 'builder' | 'shield'

const STATUS_TONE: Record<Offer['status'], 'neutral' | 'warn' | 'info' | 'ok' | 'brand' | 'bad'> = {
  Draft: 'neutral', 'Pending approval': 'warn', Sent: 'info', Accepted: 'brand', Joined: 'ok', Declined: 'bad',
}
const riskLevel = (r: number) => r >= 65 ? { label: 'High', tone: 'bad' as const, color: '#b91c1c' } : r >= 35 ? { label: 'Medium', tone: 'warn' as const, color: '#b45309' } : { label: 'Low', tone: 'ok' as const, color: '#15803d' }

export default function Offers() {
  const [tab, setTab] = useState<Tab>('shield')
  const { offers } = useOrg()
  const accepted = offers.filter(o => o.status === 'Accepted')
  return (
    <>
      <PageHeader title="Offers & joining" subtitle="Offers from templates with an enforced approval chain and a market-band check; then the Offer-to-Join Shield watches every accepted offer until day one." />
      <div className="grid g-4 mb-16">
        <Stat icon={<Trophy />} label="Offer-to-join rate" value="88%" delta="+6 pts" hint="target ≥ 85%" />
        <Stat icon={<FilePenLine />} label="Offers in progress" value={offers.filter(o => ['Draft', 'Pending approval', 'Sent'].includes(o.status)).length} />
        <Stat icon={<CalendarCheck />} label="Accepted, not yet joined" value={accepted.length} />
        <Stat icon={<TriangleAlert />} label="High joining risk" value={accepted.filter(o => (o.risk ?? 0) >= 65).length} good={false} delta="needs action" />
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'shield', label: <span className="row gap-4">Offer-to-Join Shield <ReleaseTag r="R2" /></span>, count: accepted.length },
        { value: 'pipeline', label: 'All offers', count: offers.length },
        { value: 'builder', label: 'Offer builder' },
      ]} />
      {tab === 'pipeline' && <Pipeline onBuild={() => setTab('builder')} />}
      {tab === 'builder' && <Builder onSent={() => setTab('pipeline')} />}
      {tab === 'shield' && <Shield />}
    </>
  )
}

function Pipeline({ onBuild }: { onBuild: () => void }) {
  const { offers } = useOrg()
  return (
    <Card pad={false} actions={<button className="btn btn-primary btn-sm" onClick={onBuild}><FilePenLine />New offer</button>} title="Offers">
      <div className="table-wrap">
        <table className="table">
          <thead><tr><th>Candidate</th><th>Role</th><th>CTC</th><th>Status</th><th>Joining date</th><th>Joining risk</th></tr></thead>
          <tbody>
            {offers.map(o => {
              const r = o.risk !== undefined ? riskLevel(o.risk) : null
              return (
                <tr key={o.id}>
                  <td><div className="row gap-8"><Avatar name={o.name} color={o.color} size={28} /><span className="strong">{o.name}</span></div></td>
                  <td className="small">{o.role}</td>
                  <td className="num">₹{o.ctc} LPA</td>
                  <td><Badge tone={STATUS_TONE[o.status]}>{o.status}</Badge></td>
                  <td className="small">{o.joining}</td>
                  <td>{r ? <Badge tone={r.tone}>{r.label} · {o.risk}</Badge> : <span className="faint">—</span>}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

/* ------------------------------------------------------------------ builder */

const TEMPLATES = ['Standard full-time · Engineering', 'Senior individual contributor', 'Campus graduate', 'Internship']
const BAND = { p25: 15, p50: 19, p75: 23, jobMin: 16, jobMax: 22 }

function Builder({ onSent }: { onSent: () => void }) {
  const { setOffers } = useOrg()
  const { toast } = useStore()
  const [cand, setCand] = useState('Arjun Mehta')
  const [tpl, setTpl] = useState(TEMPLATES[0])
  const [fixed, setFixed] = useState(19)
  const [variable, setVariable] = useState(10)
  const [bonus, setBonus] = useState(100000)
  const [join, setJoin] = useState('2027-01-15')
  const [approved, setApproved] = useState(0)
  const [running, setRunning] = useState(false)

  const total = +(fixed * (1 + variable / 100)).toFixed(2)
  const aboveJob = total > BAND.jobMax
  const chain = [
    { who: 'Anita Desai', role: 'Recruiter · drafted' },
    { who: 'Rohit Kapoor', role: 'Hiring Manager' },
    { who: 'Deepa Rao', role: 'Finance Controller' },
    ...(aboveJob ? [{ who: 'Neeraj Bhatia', role: 'CHRO · above job band' }] : []),
  ]
  useEffect(() => { setApproved(0); setRunning(false) }, [fixed, variable, bonus, cand, tpl])
  useEffect(() => {
    if (!running) return
    if (approved >= chain.length) { setRunning(false); return }
    const t = setTimeout(() => setApproved(a => a + 1), 700)
    return () => clearTimeout(t)
  }, [running, approved, chain.length])

  const allApproved = approved >= chain.length
  const pos = (v: number) => `${Math.max(0, Math.min(100, ((v - 10) / (30 - 10)) * 100))}%`
  const joinLabel = new Date(join).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

  const send = () => {
    setOffers(o => o.map(x => x.name === cand && x.status === 'Draft' ? { ...x, status: 'Sent', ctc: total, joining: joinLabel } : x))
    toast(`Offer sent to ${cand} for e-signature · ₹${total} LPA`)
    onSent()
  }

  return (
    <div className="grid g-main-wide">
      <div className="col gap-16">
        <Card title="Offer details" actions={<span className="xs muted">Generated from template in under 5 minutes · ORG-13</span>}>
          <div className="grid g-2">
            <div><label className="label" htmlFor="oc">Candidate</label>
              <select id="oc" className="select" value={cand} onChange={e => setCand(e.target.value)}>
                <option>Arjun Mehta</option><option>Sneha Kulkarni</option>
              </select></div>
            <div><label className="label" htmlFor="ot">Template</label>
              <select id="ot" className="select" value={tpl} onChange={e => setTpl(e.target.value)}>{TEMPLATES.map(t => <option key={t}>{t}</option>)}</select></div>
            <div><label className="label" htmlFor="of">Fixed pay (₹ LPA)</label><input id="of" type="number" step={0.5} className="input" value={fixed} onChange={e => setFixed(+e.target.value)} /></div>
            <div><label className="label" htmlFor="ov">Variable (% of fixed)</label><input id="ov" type="number" className="input" value={variable} onChange={e => setVariable(+e.target.value)} /></div>
            <div><label className="label" htmlFor="ob">Joining bonus (₹)</label><input id="ob" type="number" step={10000} className="input" value={bonus} onChange={e => setBonus(+e.target.value)} /></div>
            <div><label className="label" htmlFor="oj">Joining date</label><input id="oj" type="date" className="input" value={join} onChange={e => setJoin(e.target.value)} /></div>
          </div>
        </Card>

        <Card title="Market-band check">
          <div className="row between">
            <div><div className="xs muted">Total CTC</div><div className="bold num" style={{ fontSize: 24 }}>₹{total} LPA</div></div>
            {aboveJob ? <Badge tone="warn" lg icon={<TriangleAlert />}>Above job band · CHRO approval added</Badge>
              : total < BAND.p25 ? <Badge tone="warn" lg>Below market 25th percentile</Badge>
              : <Badge tone="ok" lg icon={<CircleCheck />}>Within job band and market</Badge>}
          </div>
          <div className="org-band">
            <div className="track" />
            <div className="iqr" style={{ left: pos(BAND.p25), width: `calc(${pos(BAND.p75)} - ${pos(BAND.p25)})` }} />
            <div className="med" style={{ left: pos(BAND.p50) }} />
            <div className="mark" style={{ left: pos(total) }}><span>₹{total}</span></div>
          </div>
          <div className="row between xs muted"><span>₹10 LPA</span><span>Market for Backend Engineer, 3–6 yrs, Pune: ₹{BAND.p25}–{BAND.p75} LPA · median ₹{BAND.p50} · 386 offers</span><span>₹30 LPA</span></div>
          <div className="mt-12"><AIExplain>{aboveJob ? `₹${total} LPA is above the posted ₹${BAND.jobMin}–${BAND.jobMax} LPA band, so the chain adds CHRO approval before it can be sent.` : total >= BAND.p50 ? `₹${total} LPA sits at or above the market median of ₹${BAND.p50} LPA, which lowers the chance of a counter-offer.` : `₹${total} LPA sits below the market median of ₹${BAND.p50} LPA, so a counter-offer from the current employer is more likely.`}</AIExplain></div>
        </Card>

        <Card title="Letter preview">
          <div className="small" style={{ background: 'var(--surface-2)', border: '1px solid var(--line)', borderRadius: 12, padding: 16, lineHeight: 1.6 }}>
            <p><b>Kestrel Software Pvt. Ltd.</b> · Baner, Pune 411045</p>
            <p className="mt-12">Dear {cand.split(' ')[0]},</p>
            <p className="mt-8">We are delighted to offer you the role of <b>Backend Engineer II</b> in our Engineering team, based in Pune (hybrid), starting {joinLabel}.</p>
            <p className="mt-8">Your annual cost to company is <b>₹{total} lakh</b>: fixed pay of ₹{fixed} lakh and a performance variable of up to {variable}%. You will also receive a one-time joining bonus of {inr(bonus)}, payable with your first salary.</p>
            <p className="mt-8">This offer follows the template “{tpl}” and is valid for 7 days. Please sign it in the Talent-IQ app using Aadhaar eSign.</p>
          </div>
        </Card>
      </div>

      <div className="col gap-16">
        <Card title="Approval chain" actions={<span className="xs muted">Enforced before sending</span>}>
          <div className="tl">
            {chain.map((c, i) => {
              const done = i === 0 || i < approved
              const now = running && i === approved
              return (
                <div key={c.who} className={'tl-item' + (done ? ' done' : now ? ' now' : '')}>
                  <span className="tl-dot" />
                  <div className="row between">
                    <div><div className="small strong">{c.who}</div><div className="xs muted">{c.role}</div></div>
                    {done ? <Badge tone="ok" icon={<Check />}>Approved</Badge> : now ? <Badge tone="info"><LoaderIcon size={12} />Reviewing</Badge> : <Badge>Waiting</Badge>}
                  </div>
                </div>
              )
            })}
          </div>
          {!allApproved
            ? <button className="btn btn-primary btn-block mt-16" disabled={running} onClick={() => { setApproved(1); setRunning(true) }}>{running ? <><LoaderIcon />Collecting approvals</> : 'Request approvals'}</button>
            : <button className="btn btn-primary btn-block mt-16" onClick={send}><FilePenLine />Send for e-signature</button>}
          <p className="xs muted mt-8 center">The Send button stays locked until every approver signs off.</p>
        </Card>
        <Callout tone="info" icon={<ShieldCheck />}>Background verification can be ordered on this screen from partner vendors, after the candidate consents (ORG-15, R2).</Callout>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ Offer-to-Join Shield */

function Shield() {
  const { offers, setOffers } = useOrg()
  const { toast } = useStore()
  const accepted = offers.filter(o => o.status === 'Accepted').sort((a, b) => (b.risk ?? 0) - (a.risk ?? 0))
  const [sel, setSel] = useState(accepted[0]?.id)
  const o = accepted.find(x => x.id === sel) ?? accepted[0]
  if (!o) return null
  const r = riskLevel(o.risk ?? 0)
  const done = o.tasks?.filter(t => t.done).length ?? 0

  const toggleTask = (i: number) => setOffers(all => all.map(x => x.id === o.id ? { ...x, tasks: x.tasks!.map((t, j) => j === i ? { ...t, done: !t.done } : t), risk: Math.max(5, (x.risk ?? 0) + (x.tasks![i].done ? 6 : -6)) } : x))

  return (
    <div className="grid g-main" style={{ gridTemplateColumns: '320px minmax(0, 1fr)' }}>
      <div className="col gap-8">
        {accepted.map(a => {
          const lv = riskLevel(a.risk ?? 0)
          return (
            <button key={a.id} className={'org-pick' + (a.id === o.id ? ' on' : '')} onClick={() => setSel(a.id)}>
              <Avatar name={a.name} color={a.color} size={34} />
              <span className="grow" style={{ minWidth: 0 }}>
                <span className="small strong" style={{ display: 'block' }}>{a.name}</span>
                <span className="xs muted">{a.role} · joins {a.joining}</span>
              </span>
              <span className="org-risk" style={{ color: lv.color, fontSize: 18 }}>{a.risk}</span>
            </button>
          )
        })}
        <p className="xs muted">Risk is recomputed weekly from engagement and notice-period signals. It never uses age, gender or other protected attributes.</p>
      </div>

      <div className="col gap-16">
        <div className="card card-pad">
          <div className="row gap-16 wrap">
            <Avatar name={o.name} color={o.color} size={48} />
            <div className="grow">
              <div className="bold" style={{ fontSize: 17 }}>{o.name}</div>
              <div className="small muted">{o.role} · ₹{o.ctc} LPA · joins {o.joining}</div>
            </div>
            <div className="right">
              <div className="xs muted">Joining risk</div>
              <div className="row gap-8"><span className="org-risk" style={{ color: r.color }}>{o.risk}</span><Badge tone={r.tone}>{r.label}</Badge></div>
            </div>
          </div>
          <div className="mt-12"><Progress value={o.risk ?? 0} color={r.color} /></div>
          <div className="mt-12"><AIExplain>Risk is {r.label.toLowerCase()} mainly because {o.signals?.[0].charAt(0).toLowerCase()}{o.signals?.[0].slice(1)}.</AIExplain></div>
        </div>

        <div className="grid g-2">
          <Card title="Signals">
            <ul className="small" style={{ margin: 0, paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
              {o.signals?.map(s => <li key={s}>{s}</li>)}
            </ul>
            <div className="row wrap mt-16">
              <button className="btn btn-sm btn-primary" onClick={() => toast(`Manager call with ${o.name.split(' ')[0]} proposed for Wed 16 Dec`)}><Phone />Schedule manager call</button>
              <button className="btn btn-sm" onClick={() => toast('Welcome kit dispatched · tracking shared with candidate')}><Gift />Send welcome kit</button>
            </div>
          </Card>
          <Card title="Pre-boarding" actions={<span className="xs muted">{done} of {o.tasks?.length} done</span>}>
            <div className="col" style={{ gap: 8 }}>
              {o.tasks?.map((t, i) => (
                <label key={t.t} className="check"><input type="checkbox" checked={t.done} onChange={() => toggleTask(i)} />{t.t}</label>
              ))}
            </div>
          </Card>
        </div>

        {(o.risk ?? 0) >= 65 && (
          <Card title={<span className="row gap-4"><RefreshCw width={15} height={15} />Top 3 backup candidates</span>} actions={<span className="xs muted">Shown because risk is High</span>}>
            <div className="list">
              {BACKUPS.map(b => (
                <div key={b.name} className="list-item">
                  <MatchRing score={b.match} size={44} />
                  <div className="grow">
                    <div className="small strong">{b.name}</div>
                    <div className="xs muted">{b.headline} · {b.avail}</div>
                    <div className="xs muted">{b.note}</div>
                  </div>
                  <button className="btn btn-sm" onClick={() => toast(`Re-engagement sent to ${b.name} · they decide whether to share contact`)}><UserPlus />Re-engage</button>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
