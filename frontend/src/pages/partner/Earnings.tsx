import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, FileText, Gavel, IndianRupee, Landmark, Paperclip, Receipt, ShieldCheck, Upload, Wallet } from 'lucide-react'
import { AIExplain, Badge, Callout, Card, LogoTile, Modal, PageHeader, Stat, Tabs } from '../../components/ui'
import { companyById } from '../../data/jobs'
import { inr } from '../../data/format'
import { useStore } from '../../store'
import { DISPUTES, EscrowStage, feeSplit, Placement, PLACEMENTS } from './data'

type Tab = 'escrow' | 'statements' | 'disputes'

const STEPS = ['Offer accepted', 'Escrow funded', 'Joined', 'Replacement period', 'Paid']
const stepIndex = (s: EscrowStage) => ({ 'Escrow funded': 1, 'Awaiting joining': 1, 'Replacement period': 3, Released: 4, Paid: 5, 'In dispute': 3 }[s])
const TONE: Record<EscrowStage, 'neutral' | 'warn' | 'info' | 'ok' | 'bad' | 'role'> = {
  'Escrow funded': 'info', 'Awaiting joining': 'info', 'Replacement period': 'role', Released: 'ok', Paid: 'ok', 'In dispute': 'bad',
}

function downloadCsv(name: string, rows: (string | number)[][]) {
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const a = document.createElement('a'); a.href = url; a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function Earnings() {
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as Tab) || 'escrow'
  const [open, setOpen] = useState<Placement | null>(null)

  const inEscrow = PLACEMENTS.filter(p => p.stage !== 'Paid')
  const escrowTotal = inEscrow.reduce((a, p) => a + feeSplit(p).fee, 0)
  const paid = PLACEMENTS.filter(p => p.stage === 'Paid')
  const paidNet = paid.reduce((a, p) => a + feeSplit(p).net, 0)
  const tds = paid.reduce((a, p) => a + feeSplit(p).tds, 0)
  const next = PLACEMENTS.find(p => p.id === 'pl1')!

  return (
    <>
      <PageHeader title="Escrow and payouts" subtitle="Organizations fund escrow at offer acceptance. It releases after joining plus the replacement period, and you are paid within 7 days." />
      <div className="grid g-4 mb-16">
        <Stat icon={<Wallet />} label="Held in escrow (gross fees)" value={inr(escrowTotal)} hint={`${inEscrow.length} placements`} />
        <Stat icon={<IndianRupee />} label="Next payout · 18 Dec" value={inr(feeSplit(next).net)} hint="Nikhil Joshi · Monsoon Payments" />
        <Stat icon={<Landmark />} label="Paid FY 2026–27 (net)" value={inr(paidNet + 1842300)} delta="+31%" hint="vs FY 2025–26" />
        <Stat icon={<Receipt />} label="TDS deducted FY 2026–27" value={inr(tds + 216740)} hint="Form 16A every quarter" />
      </div>

      <Tabs<Tab> value={tab} onChange={v => setParams(v === 'escrow' ? {} : { tab: v })} tabs={[
        { value: 'escrow', label: 'Placements in escrow', count: inEscrow.length },
        { value: 'statements', label: 'Statements and invoices' },
        { value: 'disputes', label: 'Disputes', count: DISPUTES.filter(d => d.businessDaysLeft > 0).length },
      ]} />

      {tab === 'escrow' && (
        <div className="grid g-main">
          <div className="col gap-12">
            {PLACEMENTS.map(p => <PlacementRow key={p.id} p={p} onOpen={() => setOpen(p)} />)}
          </div>
          <div className="col gap-16">
            <Card title="How every fee splits">
              <div className="ptr-split mb-12" aria-label="85% partner, 15% platform">
                <span style={{ width: '85%', background: '#b45309' }} />
                <span style={{ width: '15%', background: '#1e2a4a' }} />
              </div>
              <div className="row between small"><span className="row gap-8"><span style={{ width: 10, height: 10, borderRadius: 3, background: '#b45309' }} />You keep</span><b>85%</b></div>
              <div className="row between small mt-4"><span className="row gap-8"><span style={{ width: 10, height: 10, borderRadius: 3, background: '#1e2a4a' }} />Talent-IQ platform fee</span><b>15%</b></div>
              <hr className="divider" />
              <p className="xs muted">TDS under section 194J is deducted from your share and reported against PAN {`AAKFV••••Q`}. GST at 18% is invoiced on your share to the organization.</p>
            </Card>
            <Card title="Bank account">
              <div className="row gap-12">
                <span className="logo-tile" style={{ width: 36, height: 36, background: '#ecfdf3', color: '#15803d' }}><ShieldCheck width={18} /></span>
                <div><div className="small strong">HDFC Bank ••••4417</div><div className="xs muted">Verified by penny drop · payouts enabled</div></div>
              </div>
            </Card>
            <AIExplain>Payouts reached you in 3.2 days on average after release this quarter, within the 7-day promise, because every placement had a GST invoice ready at release.</AIExplain>
          </div>
        </div>
      )}

      {tab === 'statements' && <Statements />}
      {tab === 'disputes' && <Disputes />}

      <Modal open={!!open} onClose={() => setOpen(null)} title={open ? `${open.candidate} · ${open.role}` : ''} subtitle={open ? companyById(open.companyId).name : ''}>
        {open && <Breakdown p={open} />}
      </Modal>
    </>
  )
}

function PlacementRow({ p, onOpen }: { p: Placement; onOpen: () => void }) {
  const c = companyById(p.companyId)
  const s = feeSplit(p)
  const idx = stepIndex(p.stage)
  return (
    <button className="card card-hover card-pad" style={{ textAlign: 'left', width: '100%' }} onClick={onOpen}>
      <div className="row gap-12">
        <LogoTile name={c.name} color={c.color} size={38} />
        <div className="grow" style={{ minWidth: 0 }}>
          <div className="row wrap gap-8"><span className="strong">{p.candidate}</span><Badge tone={TONE[p.stage]}>{p.stage}</Badge></div>
          <div className="xs muted">{p.role} · {c.name} · CTC ₹{p.ctcLpa} LPA · fee {p.feePct}%</div>
        </div>
        <div className="right">
          <div className="strong num">{inr(s.net)}</div>
          <div className="xs muted">{p.stage === 'Paid' ? `Paid ${p.paidOn}` : p.stage === 'In dispute' ? 'Release on hold' : `Release ${p.releaseOn}`}</div>
        </div>
      </div>
      <div className="ptr-escrow-steps mt-12">
        {STEPS.map((st, i) => (
          <div key={st} className={'s' + (i < idx ? ' done' : i === idx && p.stage !== 'Paid' ? ' now' : '')}>
            <i />{st === 'Replacement period' && p.periodDay !== undefined && i === idx ? `Day ${p.periodDay} of ${p.periodDays}` : st}
          </div>
        ))}
      </div>
    </button>
  )
}

function Breakdown({ p }: { p: Placement }) {
  const s = feeSplit(p)
  return (
    <div className="col gap-16">
      <table className="table">
        <tbody>
          <tr><td className="muted">Agency fee ({p.feePct}% of ₹{p.ctcLpa} LPA)</td><td className="right num strong">{inr(s.fee)}</td></tr>
          <tr><td className="muted">Talent-IQ platform fee (15%)</td><td className="right num">− {inr(s.platform)}</td></tr>
          <tr><td className="muted">Your share (85%)</td><td className="right num strong">{inr(s.share)}</td></tr>
          <tr><td className="muted">TDS u/s 194J (10%)</td><td className="right num">− {inr(s.tds)}</td></tr>
          <tr><td className="strong">Net payout</td><td className="right num bold">{inr(s.net)}</td></tr>
        </tbody>
      </table>
      <div className="tl">
        <div className="tl-item done"><span className="tl-dot" /><div className="small strong">Offer accepted</div><div className="xs muted">{p.offerAccepted} · escrow funded the same day</div></div>
        <div className={'tl-item' + (p.joined ? ' done' : ' now')}><span className="tl-dot" /><div className="small strong">Joining confirmed</div><div className="xs muted">{p.joined ? `${p.joined} · confirmed by HRIS sync` : 'Waiting for joining date'}</div></div>
        <div className={'tl-item' + (p.stage === 'Paid' ? ' done' : p.joined ? ' now' : '')}><span className="tl-dot" /><div className="small strong">{p.periodDays}-day replacement period</div><div className="xs muted">{p.periodDay !== undefined ? `Day ${p.periodDay} of ${p.periodDays}` : p.stage === 'Paid' ? 'Completed' : 'Starts at joining'}</div></div>
        <div className={'tl-item' + (p.stage === 'Paid' ? ' done' : '')}><span className="tl-dot" /><div className="small strong">Escrow released and paid</div><div className="xs muted">{p.paidOn ? `${p.paidOn} · invoice ${p.invoice}` : p.stage === 'In dispute' ? 'On hold until dispute DSP-1042 is decided' : `${p.releaseOn} · paid within 7 days`}</div></div>
      </div>
    </div>
  )
}

function Statements() {
  const { toast } = useStore()
  const months = [
    { m: 'November 2026', placements: 2, gross: 384000, net: 293760 },
    { m: 'October 2026', placements: 3, gross: 412500, net: 315563 },
    { m: 'September 2026', placements: 4, gross: 538200, net: 411723 },
    { m: 'August 2026', placements: 2, gross: 246000, net: 188190 },
  ]
  const invoices = PLACEMENTS.filter(p => p.invoice).map(p => ({ no: p.invoice!, to: companyById(p.companyId).name, cand: p.candidate, amount: feeSplit(p).share, date: p.paidOn! }))
  return (
    <div className="grid g-2">
      <Card title="Monthly statements">
        <div className="list">
          {months.map(m => (
            <div key={m.m} className="list-item">
              <FileText width={18} color="#64748b" />
              <div className="grow"><div className="small strong">{m.m}</div><div className="xs muted">{m.placements} payouts · gross {inr(m.gross)} · net {inr(m.net)}</div></div>
              <button className="btn btn-sm" onClick={() => { downloadCsv(`vertex-statement-${m.m.replace(' ', '-').toLowerCase()}.csv`, [['Month', 'Payouts', 'Gross fees (INR)', 'Net paid (INR)'], [m.m, m.placements, m.gross, m.net]]); toast(`${m.m} statement downloaded`) }}><Download />CSV</button>
            </div>
          ))}
        </div>
      </Card>
      <Card title="GST invoices">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Invoice</th><th>Billed to</th><th className="right">Taxable</th><th className="right">GST 18%</th><th /></tr></thead>
            <tbody>
              {invoices.map(i => (
                <tr key={i.no}>
                  <td><div className="small strong">{i.no}</div><div className="xs muted">{i.cand} · {i.date}</div></td>
                  <td className="small">{i.to}</td>
                  <td className="right num small">{inr(i.amount)}</td>
                  <td className="right num small">{inr(i.amount * 0.18)}</td>
                  <td><button className="btn btn-sm btn-ghost btn-icon" aria-label={`Download ${i.no}`} onClick={() => toast(`Invoice ${i.no} downloaded`)}><Download /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="xs muted mt-12">Invoices are generated automatically at release with GSTIN 27AAKFV••••Q1Z5.</p>
      </Card>
    </div>
  )
}

function Disputes() {
  const { toast } = useStore()
  const [add, setAdd] = useState(false)
  const [text, setText] = useState('')
  const [evidence, setEvidence] = useState([
    { n: 'Exit email from candidate (relocation to Chennai).pdf', by: 'You', d: '6 Dec' },
    { n: 'HRIS resignation record.json', by: 'Lumen Health', d: '4 Dec' },
    { n: 'Mandate terms: 90-day replacement, voluntary exits only.pdf', by: 'System', d: '4 Dec' },
  ])
  const d = DISPUTES[0]
  const done = DISPUTES[1]
  return (
    <div className="grid g-main">
      <Card title={<span className="row gap-8"><Gavel width={18} />{d.id} · {d.title}</span>} actions={<Badge tone="warn">{d.businessDaysLeft} business days to decision</Badge>}>
        <div className="row wrap small muted mb-16" style={{ gap: 16 }}>
          <span>Raised by <b className="strong">{d.against}</b></span><span>Opened {d.opened}</span><span>Decision by {d.decideBy}</span><span>Status: {d.status}</span>
        </div>
        <div className="tl mb-16">
          {d.timeline.map((t, i) => (
            <div key={i} className={'tl-item' + (t.done ? ' done' : i === d.timeline.findIndex(x => !x.done) ? ' now' : '')}>
              <span className="tl-dot" />
              <div className="small strong">{t.t}</div>
              <div className="xs muted">{t.d}</div>
            </div>
          ))}
        </div>
        <div className="section-title mb-8">Evidence</div>
        <div className="list">
          {evidence.map(e => (
            <div key={e.n} className="list-item">
              <Paperclip width={16} color="#64748b" />
              <span className="small grow">{e.n}</span>
              <span className="xs muted">{e.by} · {e.d}</span>
            </div>
          ))}
        </div>
        <div className="row mt-12"><button className="btn" onClick={() => setAdd(true)}><Upload />Add evidence</button></div>
      </Card>
      <div className="col gap-16">
        <Card title="Resolved">
          <div className="small strong">{done.id}</div>
          <div className="small">{done.title}</div>
          <div className="mt-8"><Badge tone="ok">{done.status}</Badge></div>
          <p className="xs muted mt-8">Decided {done.decideBy}: your consented submission was 3 days earlier (BR-06).</p>
        </Card>
        <Callout tone="info">Escrow for a disputed placement stays on hold. Admin decides within 10 business days using evidence from both sides (PTR-08).</Callout>
      </div>
      <Modal open={add} onClose={() => setAdd(false)} title="Add evidence" subtitle="Both parties and the Admin reviewer see everything you add."
        footer={<><button className="btn" onClick={() => setAdd(false)}>Cancel</button><button className="btn btn-primary" disabled={!text.trim()} onClick={() => {
          const item = { n: text.trim(), by: 'You', d: '13 Dec' }
          setEvidence(ev => [...ev, item]); setAdd(false); setText('')
          toast('Evidence added to DSP-1042', () => setEvidence(ev => ev.filter(x => x !== item)))
        }}>Add</button></>}>
        <label className="label" htmlFor="ev">Describe the document or statement</label>
        <input id="ev" className="input" value={text} onChange={e => setText(e.target.value)} placeholder="e.g. WhatsApp message from candidate dated 20 Oct" />
      </Modal>
    </div>
  )
}
