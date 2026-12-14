import { useState } from 'react'
import { CircleCheck, CreditCard, Download, Receipt, ShieldCheck } from 'lucide-react'
import { Badge, Card, EmptyState, Modal, PageHeader } from '../../components/ui'
import { PLANS, planByKey } from '../../data/skilliq'
import type { PlanKey } from '../../data/skilliq'
import { useSkill } from '../../skillStore'
import { useStore } from '../../store'
import { createdThisMonth } from './Projects'
import { UpgradeModal, UsageMeter } from './shared'

const PRICE: Record<PlanKey, number> = { Free: 0, Creator: 499, Team: 1999 }

/** Plan and billing (FR-B1 to FR-B6): limits are configuration, usage is visible, card details stay with the payment provider. */
export default function Billing() {
  const { plan, usage, upgrade, projects } = useSkill()
  const { toast } = useStore()
  const [up, setUp] = useState<PlanKey | null>(null)
  const [down, setDown] = useState(false)
  const [gstin, setGstin] = useState('')
  const p = planByKey(plan)
  const base = PRICE[plan]
  const gst = Math.round(base * 0.18 * 100) / 100

  return (
    <div className="col gap-16">
      <PageHeader title="Plan & billing" subtitle="Your plan, what you have used this month, and invoices. Allowances reset on the 1st."
        actions={plan !== 'Team' && <button className="btn btn-primary" onClick={() => setUp(plan === 'Free' ? 'Creator' : 'Team')}><CreditCard />Upgrade</button>} />

      <div className="grid g-main">
        <Card title={<span className="row">Current plan <Badge tone="role">{plan}</Badge></span>} actions={<span className="small strong">{p.price}</span>}>
          <div className="grid g-2" style={{ gap: 18 }}>
            <UsageMeter label="Searches" used={usage.searches} limit={p.searches} />
            <UsageMeter label="Fresh collections" used={usage.collections} limit={p.collections} />
            <UsageMeter label="Invitations today" used={usage.invitesToday} limit={p.invitesPerDay} hint="Resets at midnight" />
            <UsageMeter label="New projects this month" used={createdThisMonth(projects)} limit={p.projects} />
          </div>
          <div className="xs muted mt-16">A user at a limit is offered an upgrade; nothing already saved is ever locked. Payments between collaborators are not handled by SkillIQ.</div>
        </Card>
        <Card title="Billing details">
          <div className="col gap-12">
            <div className="row small"><ShieldCheck width={16} color="var(--ok)" />Cards are held by the payment provider. Card details never touch SkillIQ servers.</div>
            <div><label className="label">GSTIN (optional)</label><input className="input" placeholder="29ABCDE1234F1Z5" value={gstin} onChange={e => setGstin(e.target.value.toUpperCase())} /><div className="field-hint">Shown on invoices so you can claim input tax credit.</div></div>
            <button className="btn btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => toast('Billing details saved')}>Save</button>
          </div>
        </Card>
      </div>

      <div className="grid g-3">
        {PLANS.map(x => (
          <div key={x.key} className={'cr-plan' + (x.key === plan ? ' cur' : '')}>
            <div className="row between"><span className="bold">{x.key}</span>{x.key === plan && <Badge tone="ok">Current</Badge>}</div>
            <div className="price">{x.price}</div>
            <div className="xs muted">{x.for}{x.key !== 'Free' && ' · indicative price, set in the beta pricing test'}</div>
            <ul>{x.features.map(f => <li key={f}><CircleCheck />{f}</li>)}</ul>
            <div style={{ marginTop: 'auto' }}>
              {x.key === plan ? <button className="btn btn-block" disabled>Your plan</button>
                : PRICE[x.key] > PRICE[plan] ? <button className="btn btn-primary btn-block" onClick={() => setUp(x.key)}>Upgrade to {x.key}</button>
                  : <button className="btn btn-block" onClick={() => setDown(true)}>Downgrade to {x.key}</button>}
            </div>
          </div>
        ))}
      </div>

      <Card title={<span className="row"><Receipt width={16} />Invoices</span>} pad={plan === 'Free'}>
        {plan === 'Free' ? (
          <EmptyState icon={<Receipt />} title="No invoices yet">Invoices appear after your first payment, with GST fields for India.</EmptyState>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Invoice</th><th>Date</th><th>Plan</th><th>SAC</th><th>Amount</th><th>GST 18%</th><th>Total</th><th>GSTIN</th><th /></tr></thead>
              <tbody>
                <tr>
                  <td className="small strong">SIQ-2026-1214-001</td>
                  <td className="small">{new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td className="small">{plan}, monthly</td>
                  <td className="small">998439</td>
                  <td className="small">₹{base.toLocaleString('en-IN')}</td>
                  <td className="small">₹{gst.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td className="small strong">₹{(base + gst).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                  <td className="small">{gstin || <span className="muted">Not added</span>}</td>
                  <td><button className="btn btn-sm btn-ghost" onClick={() => toast('Invoice PDF downloads in the live product')}><Download />PDF</button></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {up && <UpgradeModal initial={up} onClose={() => setUp(null)} />}
      <Modal open={down} onClose={() => setDown(false)} title="Move to the Free plan?" subtitle="Lower limits apply from the next billing date."
        footer={<><button className="btn" onClick={() => setDown(false)}>Keep {plan}</button><button className="btn btn-danger" onClick={() => { upgrade('Free'); setDown(false); toast('Moved to the Free plan. Your projects and shortlists stay as they are.') }}>Downgrade</button></>}>
        <p className="small muted">Nothing is deleted. If you are over a Free limit, you can keep using what you have but cannot add more until next month.</p>
      </Modal>
    </div>
  )
}
