import { useMemo, useState } from 'react'
import { CalendarClock, Check, CircleCheck, Coins, Download, IndianRupee, Landmark, Receipt, TriangleAlert, Wallet } from 'lucide-react'
import { AIExplain, Badge, Callout, Card, Modal, PageHeader, Stat, Tabs, Toggle } from '../../components/ui'
import { inr } from '../../data/format'
import { useStore } from '../../store'
import { COUPONS, LEDGER, PAYOUTS, Plan, PLANS, RECON, REFUNDS } from './data'
import Disputes from './Disputes'

type Tab = 'pricing' | 'billing' | 'escrow' | 'payouts' | 'refunds' | 'disputes'

export default function Finance() {
  const { toast } = useStore()
  const [tab, setTab] = useState<Tab>('pricing')
  const [plans, setPlans] = useState(PLANS)
  const [coupons, setCoupons] = useState(COUPONS)
  const [editing, setEditing] = useState<Plan | null>(null)
  const [newPrice, setNewPrice] = useState('')
  const [effective, setEffective] = useState('2027-04-01')
  const [recon, setRecon] = useState(RECON)
  const [mandate, setMandate] = useState('All mandates')
  const [payouts, setPayouts] = useState(PAYOUTS)
  const [refunds, setRefunds] = useState(REFUNDS)

  const mandates = Array.from(new Set(LEDGER.map(l => l.mandate)))
  const ledger = LEDGER.filter(l => mandate === 'All mandates' || l.mandate === mandate)
  const totals = useMemo(() => {
    const credit = ledger.reduce((a, l) => a + l.credit, 0)
    const debit = ledger.reduce((a, l) => a + l.debit, 0)
    return { credit, debit, held: credit - debit }
  }, [ledger])

  const perMandate = mandates.map(m => {
    const rows = LEDGER.filter(l => l.mandate === m)
    const bal = rows.reduce((a, l) => a + l.credit - l.debit, 0)
    return { m, bal, org: rows[0].org, partner: rows[0].partner }
  })

  return (
    <>
      <PageHeader eyebrow="Admin · ADM-07 · ADM-08 · ADM-09 · ADM-10" title="Finance & escrow"
        subtitle="Prices change without a code release. Every rupee in escrow is traceable to a mandate, and the ledger balances to zero every day." />

      <div className="grid g-4 mb-16">
        <Stat label="GST invoices this month" value="21,408" hint="18% GST · auto-generated per charge" icon={<Receipt />} />
        <Stat label="Escrow held" value={inr(210000)} hint="1 mandate in replacement period" icon={<Wallet />} />
        <Stat label="Payouts due, 7 days" value={inr(494370)} hint="net of TDS" icon={<Landmark />} />
        <Stat label="Reconciliation" value={recon.some(r => r.status === 'Mismatch') ? '1 mismatch' : 'All matched'} hint="gateway vs ledger, daily" good={!recon.some(r => r.status === 'Mismatch')} delta={recon.some(r => r.status === 'Mismatch') ? '11 Dec' : undefined} icon={<Coins />} />
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'pricing', label: 'Plans & coupons' },
        { value: 'billing', label: 'Billing & reconciliation', count: recon.filter(r => r.status === 'Mismatch').length },
        { value: 'escrow', label: 'Escrow ledger' },
        { value: 'payouts', label: 'Payouts & TDS' },
        { value: 'refunds', label: 'Refunds', count: refunds.filter(r => r.status === 'Pending approval').length },
        { value: 'disputes', label: 'Disputes', count: 2 },
      ]} />

      {tab === 'pricing' && (
        <div className="grid g-main-wide">
          <Card title="Plans and prices" pad={false} actions={<span className="xs muted">BRD section 12 hypotheses · validated at gate G0</span>}>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Plan</th><th>Price</th><th>Includes</th><th>Scheduled change</th><th /></tr></thead>
                <tbody>
                  {plans.map(p => (
                    <tr key={p.id}>
                      <td className="strong">{p.name}</td>
                      <td className="num nowrap">{p.id === 'enterprise' ? 'Quoted' : p.id === 'pph' ? `${p.price}% CTC` : `${inr(p.price)} / ${p.period}`}</td>
                      <td className="small muted">{p.seats} · {p.jobs}</td>
                      <td>{p.next ? <Badge tone="info" icon={<CalendarClock />}>{inr(p.next.price)} from {p.next.from}</Badge> : <span className="xs faint">None</span>}</td>
                      <td className="right">{p.id !== 'enterprise' && p.id !== 'pph' && p.id !== 'free' && (
                        <button className="btn btn-sm" onClick={() => { setEditing(p); setNewPrice(String(p.next?.price ?? p.price)) }}>Schedule change</button>
                      )}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ padding: '12px 20px' }}><Callout tone="info">Partner Exchange: partner keeps 85% of the agency fee; platform 15%. Service marketplace: 10–20% commission per order.</Callout></div>
          </Card>
          <Card title="Coupons">
            {coupons.map(c => (
              <div key={c.code} className="list-item">
                <div className="grow">
                  <div className="row"><span className="adm-mono strong">{c.code}</span>{!c.active && <Badge>Inactive</Badge>}</div>
                  <div className="xs muted">{c.what}</div>
                  <div className="xs muted">{c.uses} used · {c.ends}</div>
                </div>
                <Toggle on={c.active} label={`Coupon ${c.code}`} onChange={v => {
                  setCoupons(cs => cs.map(x => x.code === c.code ? { ...x, active: v } : x))
                  toast(`${c.code} ${v ? 'activated' : 'paused'}`, () => setCoupons(cs => cs.map(x => x.code === c.code ? { ...x, active: !v } : x)))
                }} />
              </div>
            ))}
          </Card>
        </div>
      )}

      {tab === 'billing' && (
        <Card title="Daily reconciliation with payment gateway" pad={false} actions={<button className="btn btn-sm" onClick={() => toast('GSTR-1 data for November exported')}><Download />GSTR-1 export</button>}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Date</th><th className="right">Gateway settlements</th><th className="right">Ledger entries</th><th className="right">Amount</th><th>Status</th><th /></tr></thead>
              <tbody>
                {recon.map(r => (
                  <tr key={r.id}>
                    <td className="strong">{r.date}</td>
                    <td className="right num">{r.gateway.toLocaleString('en-IN')}</td>
                    <td className="right num">{r.ours.toLocaleString('en-IN')}</td>
                    <td className="right num">{inr(r.amount)}</td>
                    <td>
                      {r.status === 'Matched' ? <Badge tone="ok"><CircleCheck />Matched</Badge> : <Badge tone="bad"><TriangleAlert />{r.mismatch} mismatch</Badge>}
                      {r.note && r.status === 'Mismatch' && <div className="xs muted mt-4" style={{ maxWidth: 360 }}>{r.note}</div>}
                    </td>
                    <td className="right">{r.status === 'Mismatch' && (
                      <button className="btn btn-sm btn-primary" onClick={() => {
                        setRecon(rs => rs.map(x => x.id === r.id ? { ...x, ours: x.gateway, mismatch: 0, status: 'Matched' } : x))
                        toast('Missing invoice INV-2026-118204 created with GST; 11 Dec now matched', () => setRecon(RECON))
                      }}><Check />Create invoice</button>
                    )}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '12px 20px' }}>
            <AIExplain>The 11 Dec mismatch is one Growth plan payment whose webhook timed out at 23:58, so the gateway settled it but no invoice was raised; creating the invoice closes it.</AIExplain>
          </div>
        </Card>
      )}

      {tab === 'escrow' && (
        <>
          <div className="grid g-3 mb-16">
            {perMandate.map(p => (
              <button key={p.m} className={'card card-pad card-hover' + (mandate === p.m ? ' card-sel' : '')} style={{ textAlign: 'left' }} onClick={() => setMandate(mandate === p.m ? 'All mandates' : p.m)}>
                <div className="row between"><span className="adm-mono strong">{p.m}</span>{p.bal === 0 ? <Badge tone="ok">Settled</Badge> : <Badge tone="info">Held</Badge>}</div>
                <div className="small mt-8">{p.org}</div>
                <div className="xs muted">{p.partner}</div>
                <div className="bold num mt-8">{inr(p.bal)}</div>
              </button>
            ))}
          </div>
          <Card title="Escrow ledger" pad={false} actions={
            <select className="select" style={{ width: 'auto', height: 32 }} value={mandate} onChange={e => setMandate(e.target.value)} aria-label="Mandate">
              <option>All mandates</option>
              {mandates.map(m => <option key={m}>{m}</option>)}
            </select>}>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Date</th><th>Mandate</th><th>Event</th><th>Reference</th><th className="right">Debit</th><th className="right">Credit</th></tr></thead>
                <tbody>
                  {ledger.map(l => (
                    <tr key={l.id}>
                      <td className="small nowrap">{l.date}</td>
                      <td className="adm-mono">{l.mandate}</td>
                      <td className="small">{l.event}<div className="xs muted">{l.org} · {l.partner}</div></td>
                      <td className="adm-mono muted">{l.ref}</td>
                      <td className="right">{l.debit ? <span className="adm-debit">{inr(l.debit)}</span> : <span className="faint">—</span>}</td>
                      <td className="right">{l.credit ? <span className="adm-credit">{inr(l.credit)}</span> : <span className="faint">—</span>}</td>
                    </tr>
                  ))}
                  <tr className="adm-ledger-total">
                    <td colSpan={4}>Balance held in escrow</td>
                    <td className="right num">{inr(totals.debit)}</td>
                    <td className="right num">{inr(totals.credit)} · net {inr(totals.held)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div style={{ padding: '12px 20px' }}>
              <Callout tone="ok">Ledger balanced at 00:00 IST: escrow bank balance {inr(210000)} equals the sum of held mandates. Zero unexplained movements.</Callout>
            </div>
          </Card>
        </>
      )}

      {tab === 'payouts' && (
        <Card title="Partner payouts" pad={false} actions={
          <button className="btn btn-sm btn-primary" onClick={() => {
            const prev = payouts
            setPayouts(ps => ps.map(p => p.status === 'Scheduled' ? { ...p, status: 'Paid' } : p))
            toast('Payout batch PB-1214 approved: 2 partners, TDS certificates queued', () => setPayouts(prev))
          }}><Check />Approve scheduled batch</button>}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Partner</th><th className="right">Mandates</th><th className="right">Gross (85% share)</th><th className="right">TDS 10%</th><th className="right">Net payout</th><th>Due</th><th>Status</th></tr></thead>
              <tbody>
                {payouts.map(p => (
                  <tr key={p.id}>
                    <td className="strong">{p.partner}</td>
                    <td className="right num">{p.mandates || '—'}</td>
                    <td className="right num">{inr(p.gross)}</td>
                    <td className="right num muted">{inr(p.tds)}</td>
                    <td className="right num strong">{inr(p.net)}</td>
                    <td className="small nowrap">{p.due}</td>
                    <td><Badge tone={p.status === 'Paid' ? 'ok' : p.status.startsWith('Blocked') ? 'bad' : p.status === 'Scheduled' ? 'info' : 'outline'}>{p.status}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '12px 20px' }} className="xs muted">Payout within 7 days of the release trigger (PTR-07). Payouts stay blocked until the bank account is verified. Form 16A issued quarterly.</div>
        </Card>
      )}

      {tab === 'refunds' && (
        <Card title="Refunds" pad={false}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Customer</th><th>Reason</th><th className="right">Amount</th><th>Status</th><th /></tr></thead>
              <tbody>
                {refunds.map(r => (
                  <tr key={r.id}>
                    <td className="strong">{r.who}</td>
                    <td className="small">{r.what}</td>
                    <td className="right num">{inr(r.amount)}</td>
                    <td><Badge tone={r.status === 'Completed' ? 'ok' : 'warn'}>{r.status}</Badge></td>
                    <td className="right">{r.status === 'Pending approval' && (
                      <button className="btn btn-sm" onClick={() => {
                        setRefunds(rs => rs.map(x => x.id === r.id ? { ...x, status: 'Completed' } : x))
                        toast(<>Refund of {inr(r.amount)} approved; credit note issued</>, () => setRefunds(rs => rs.map(x => x.id === r.id ? { ...x, status: 'Pending approval' } : x)))
                      }}><IndianRupee />Approve</button>
                    )}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'disputes' && <Disputes />}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={`Schedule price change · ${editing?.name ?? ''}`}
        subtitle="Takes effect on the date below without a code release. Existing customers get 30 days' notice."
        footer={<>
          <button className="btn" onClick={() => setEditing(null)}>Cancel</button>
          <button className="btn btn-primary" disabled={!Number(newPrice)} onClick={() => {
            if (!editing) return
            const from = new Date(effective).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
            const prev = plans
            setPlans(ps => ps.map(p => p.id === editing.id ? { ...p, next: { price: Number(newPrice), from } } : p))
            toast(<>{editing.name} moves to {inr(Number(newPrice))} from {from}</>, () => setPlans(prev))
            setEditing(null)
          }}><CalendarClock />Schedule</button>
        </>}>
        <div className="grid g-2">
          <div>
            <label className="label" htmlFor="np">New monthly price (₹, excl. GST)</label>
            <input id="np" className="input" inputMode="numeric" value={newPrice} onChange={e => setNewPrice(e.target.value.replace(/\D/g, ''))} />
            <div className="field-hint">Current {editing ? inr(editing.price) : ''}</div>
          </div>
          <div>
            <label className="label" htmlFor="eff">Effective from</label>
            <input id="eff" type="date" className="input" value={effective} min="2027-01-13" onChange={e => setEffective(e.target.value)} />
            <div className="field-hint">At least 30 days ahead</div>
          </div>
        </div>
      </Modal>
    </>
  )
}
