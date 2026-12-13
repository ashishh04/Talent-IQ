import { useState } from 'react'
import { Check, Download, FileText, Users } from 'lucide-react'
import { Avatar, Badge, Card, PageHeader, Progress, Segmented, Stat } from '../../components/ui'
import { inr } from '../../data/format'
import { useStore } from '../../store'
import { INVOICES, KESTREL, TEAM } from './data'

const PLANS = [
  { key: 'Free', price: '₹0', per: 'forever', items: ['2 active jobs', 'AI shortlist of the top 10', 'Response Guarantee tools', '1 seat'] },
  { key: 'Starter', price: '₹2,999', per: 'per month', items: ['5 active jobs', '2 seats', 'AI screening chat', 'Interview scheduling'] },
  { key: 'Growth', price: '₹14,999', per: 'per month', items: ['25 active jobs', '5 seats', 'Hiring Room and scorecards', 'Assessment credits', 'Analytics and campus hiring'] },
  { key: 'Enterprise', price: 'Quoted', per: 'annual contract', items: ['Unlimited jobs', 'SSO, ATS and HRIS sync', 'API and webhooks', 'AI-governance reports', 'Dedicated success manager'] },
]

export default function Billing() {
  const { toast } = useStore()
  const [ctc, setCtc] = useState(12)
  const [kind, setKind] = useState<'pro' | 'vol'>('pro')
  const fee = kind === 'pro' ? ctc * 100000 * 0.04 : 2500

  return (
    <>
      <PageHeader eyebrow="ORG-21" title="Plan & billing" subtitle="Self-serve plans, seats and pay-per-hire. A GST-compliant invoice is generated automatically for every charge." />

      <div className="grid g-4 mb-16">
        <Stat label="Current plan" value={KESTREL.plan} hint="renews 1 Apr 2027" />
        <div className="card stat">
          <div className="k"><Users />Seats</div>
          <div className="v">14 <span className="muted" style={{ fontSize: 15, fontWeight: 500 }}>of 20</span></div>
          <div className="mt-8"><Progress value={70} thin /></div>
        </div>
        <Stat label="Spend this quarter" value={inr(553290)} hint="incl. 18% GST" />
        <Stat label="Billing entity" value="GSTIN" hint={KESTREL.gst} />
      </div>

      <div className="grid g-4 mb-16">
        {PLANS.map(p => (
          <div key={p.key} className={'card card-pad org-plan' + (p.key === KESTREL.plan ? ' cur' : '')}>
            <div className="row between"><span className="bold">{p.key}</span>{p.key === KESTREL.plan && <Badge tone="role">Current</Badge>}</div>
            <div><span className="price">{p.price}</span> <span className="xs muted">{p.per}</span></div>
            <ul>{p.items.map(i => <li key={i}><Check />{i}</li>)}</ul>
          </div>
        ))}
      </div>

      <div className="grid g-main-wide">
        <Card title="Invoices" pad={false} actions={<button className="btn btn-sm" onClick={() => toast('Statement for FY 2026–27 downloaded')}><Download />Statement</button>}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Invoice</th><th>Date</th><th>Item</th><th className="right">Amount</th><th className="right">GST 18%</th><th className="right">Total</th><th /></tr></thead>
              <tbody>
                {INVOICES.map(i => (
                  <tr key={i.no}>
                    <td className="num small strong nowrap">{i.no}</td>
                    <td className="small nowrap">{i.date}</td>
                    <td className="small">{i.item}</td>
                    <td className="num right">{inr(i.amount)}</td>
                    <td className="num right muted">{inr(i.amount * 0.18)}</td>
                    <td className="num right strong">{inr(i.amount * 1.18)}</td>
                    <td><button className="btn btn-ghost btn-icon btn-sm" aria-label={`Download ${i.no}`} onClick={() => toast(`${i.no} downloaded as PDF`)}><FileText /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="col gap-16">
          <Card title="Pay-per-hire calculator">
            <p className="small muted mb-12">No subscription needed: pay only when a hire completes 30 days in the job.</p>
            <Segmented value={kind} onChange={setKind} options={[{ value: 'pro', label: 'Professional role' }, { value: 'vol', label: 'Volume role' }]} />
            {kind === 'pro' && (
              <div className="mt-12">
                <label className="label" htmlFor="ctc">First-year CTC (₹ LPA)</label>
                <input id="ctc" type="number" className="input" value={ctc} onChange={e => setCtc(+e.target.value)} />
              </div>
            )}
            <div className="row between mt-16" style={{ background: 'var(--surface-2)', borderRadius: 12, padding: 14 }}>
              <span className="small muted">{kind === 'pro' ? '4% of first-year CTC' : 'Flat fee per hire'}</span>
              <span className="bold num" style={{ fontSize: 22 }}>{inr(fee)}</span>
            </div>
            <p className="xs muted mt-8">About half the usual 8.33% agency fee. Plus 18% GST.</p>
          </Card>
          <Card title="Seats">
            <div className="list">
              {TEAM.slice(0, 5).map(t => (
                <div key={t.name} className="list-item">
                  <Avatar name={t.name} color={t.color} size={30} />
                  <div className="grow"><div className="small strong">{t.name}</div><div className="xs muted">{t.role}</div></div>
                  <Badge tone="outline">{t.sub}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
