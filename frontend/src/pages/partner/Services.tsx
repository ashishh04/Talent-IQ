import { useState } from 'react'
import { Check, Clock, Copy, Package, Plus, Send, Timer, TriangleAlert, Webhook } from 'lucide-react'
import { AIExplain, Badge, Callout, Card, Modal, PageHeader, ReleaseTag, Stat, Toggle } from '../../components/ui'
import { inr } from '../../data/format'
import { useStore } from '../../store'
import { Order, ORDERS, Service, SERVICES } from './data'

const COMMISSION: Record<Service['kind'], number> = { 'Background verification': 10, Assessment: 15, Interviewing: 20, 'Pre-boarding': 15 }

export default function Services() {
  const { toast } = useStore()
  const [services, setServices] = useState<Service[]>(SERVICES)
  const [orders, setOrders] = useState<Order[]>(ORDERS)
  const [adding, setAdding] = useState(false)
  const [form, setForm] = useState({ name: '', kind: 'Assessment' as Service['kind'], price: 1500, sla: 48 })
  const [testing, setTesting] = useState<string | null>(null)

  const setLive = (id: string, live: boolean) => {
    setServices(s => s.map(x => (x.id === id ? { ...x, live } : x)))
    toast(live ? 'Service listed in the hiring flow' : 'Service paused; open orders still complete', () => setServices(s => s.map(x => (x.id === id ? { ...x, live: !live } : x))))
  }

  const deliver = (o: Order) => {
    setOrders(list => list.map(x => (x.id === o.id ? { ...x, status: 'Delivered', dueInH: 0 } : x)))
    toast(<>Result attached to {o.candidate}'s record with source and timestamp</>, () => setOrders(list => list.map(x => (x.id === o.id ? o : x))))
  }

  const addService = () => {
    const s: Service = { id: 'sv-' + Date.now(), name: form.name.trim(), kind: form.kind, price: form.price, unit: 'per candidate', slaHours: form.sla, orders30d: 0, onTime: 0, live: true, release: 'R2' }
    setServices(list => [...list, s]); setAdding(false); setForm({ name: '', kind: 'Assessment', price: 1500, sla: 48 })
    toast(<>Listed <b>{s.name}</b> in the service catalog</>, () => setServices(list => list.filter(x => x.id !== s.id)))
  }

  const test = (hook: string) => {
    setTesting(hook)
    setTimeout(() => { setTesting(null); toast(`Test event delivered to ${hook} · 200 OK in 184 ms`) }, 800)
  }

  const breached = orders.filter(o => o.status === 'Breached').length
  const totalOrders = services.reduce((a, s) => a + s.orders30d, 0)
  const onTime = Math.round(services.filter(s => s.orders30d).reduce((a, s) => a + s.onTime * s.orders30d, 0) / (totalOrders || 1))

  return (
    <>
      <PageHeader eyebrow={<span className="row gap-8">Service partner <ReleaseTag r="R2" /></span>} title="Service catalog"
        subtitle="List services with a price and SLA. Organizations order them inside the hiring flow, and results attach to the candidate record."
        actions={<button className="btn btn-primary" onClick={() => setAdding(true)}><Plus />Add service</button>} />

      <div className="grid g-4 mb-16">
        <Stat icon={<Package />} label="Live services" value={services.filter(s => s.live).length} hint={`${services.length} listed`} />
        <Stat icon={<Send />} label="Orders · 30 days" value={totalOrders} delta="+22%" hint="vs previous 30 days" />
        <Stat icon={<Timer />} label="Delivered within SLA" value={`${onTime}%`} hint="Breaches are flagged automatically" good={onTime >= 95} />
        <Stat icon={<TriangleAlert />} label="SLA breaches open" value={breached} hint={breached ? 'Deliver now to limit Partner Score impact' : 'None'} good={breached === 0} />
      </div>

      <Card title="Your services" pad={false} className="mb-16">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Service</th><th>Type</th><th className="right">Price</th><th className="right">SLA</th><th className="right">Talent-IQ commission</th><th className="right">Orders · 30d</th><th className="right">On time</th><th>Listed</th></tr></thead>
            <tbody>
              {services.map(s => (
                <tr key={s.id}>
                  <td className="strong small">{s.name}</td>
                  <td><span className="badge badge-outline">{s.kind}</span></td>
                  <td className="right num small">{inr(s.price)} <span className="xs muted">{s.unit}</span></td>
                  <td className="right num small">{s.slaHours} h</td>
                  <td className="right num small">{COMMISSION[s.kind]}%</td>
                  <td className="right num small">{s.orders30d}</td>
                  <td className="right num small">{s.orders30d ? `${s.onTime}%` : '—'}</td>
                  <td><Toggle on={s.live} onChange={v => setLive(s.id, v)} label={`List ${s.name}`} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid g-main">
        <Card title="Orders from hiring flows" pad={false}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Order</th><th>Service</th><th>Buyer · candidate</th><th>SLA</th><th>Status</th><th /></tr></thead>
              <tbody>
                {orders.map(o => {
                  const s = services.find(x => x.id === o.serviceId)
                  return (
                    <tr key={o.id}>
                      <td><div className="small strong">{o.id}</div><div className="xs muted">{o.placed}</div></td>
                      <td className="small">{s?.name}</td>
                      <td><div className="small">{o.buyer}</div><div className="xs muted">{o.candidate}</div></td>
                      <td className="small num">
                        {o.status === 'Delivered' ? <span className="muted">Met</span>
                          : o.dueInH < 0 ? <span className="ptr-sla-bad">{Math.abs(o.dueInH)} h overdue</span>
                            : <span className="row gap-4"><Clock width={13} />{o.dueInH} h left</span>}
                      </td>
                      <td>
                        <Badge tone={o.status === 'Delivered' ? 'ok' : o.status === 'Breached' ? 'bad' : o.status === 'Awaiting consent' ? 'warn' : 'info'}>{o.status}</Badge>
                      </td>
                      <td className="right">
                        {(o.status === 'In progress' || o.status === 'Breached') && <button className="btn btn-sm" onClick={() => deliver(o)}><Check />Deliver result</button>}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '12px 20px' }}>
            <Callout tone="info">Work starts only after the candidate consents. Orders show "Awaiting consent" until then (ORG-15).</Callout>
          </div>
        </Card>

        <div className="col gap-16">
          <Card title={<span className="row gap-8"><Webhook width={17} />API and webhooks</span>} actions={<ReleaseTag r="R2" />}>
            <div className="label">API key</div>
            <div className="row mb-16">
              <code className="ptr-code grow truncate">tiq_live_vtp_••••••••••••7f2c</code>
              <button className="btn btn-sm btn-icon" aria-label="Copy API key" onClick={() => toast('API key copied')}><Copy /></button>
            </div>
            <div className="col gap-12">
              {[
                { name: 'POST /v1/results', s: 'p95 180 ms · 99.98% success', ok: true },
                { name: 'order.created → hooks.vertextalent.in', s: 'Last delivery 2 min ago', ok: true },
                { name: 'consent.granted → hooks.vertextalent.in', s: 'Last delivery 41 min ago', ok: true },
                { name: 'order.sla_warning → ops@vertextalent.in', s: '1 retry in the last 24 h', ok: false },
              ].map(h => (
                <div key={h.name} className="row gap-12">
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: h.ok ? '#15803d' : '#b45309', flex: 'none' }} />
                  <div className="grow" style={{ minWidth: 0 }}><div className="small strong truncate ptr-code" style={{ border: 0, padding: 0, background: 'none' }}>{h.name}</div><div className="xs muted">{h.s}</div></div>
                  {h.name.includes('→') && <button className="btn btn-sm" disabled={testing === h.name} onClick={() => test(h.name.split(' → ')[1])}>{testing === h.name ? 'Sending…' : 'Test'}</button>}
                </div>
              ))}
            </div>
          </Card>
          <AIExplain>Your Telugu assessment misses its 24-hour SLA on Fridays: 5 of 7 breaches this month landed then, so a second weekend assessor would lift on-time delivery to about 97%.</AIExplain>
        </div>
      </div>

      <Modal open={adding} onClose={() => setAdding(false)} title="Add a service" subtitle="Buyers see the price and SLA before ordering. Talent-IQ keeps a 10–20% commission by category."
        footer={<><button className="btn" onClick={() => setAdding(false)}>Cancel</button><button className="btn btn-primary" disabled={form.name.trim().length < 4 || form.price <= 0} onClick={addService}>List service</button></>}>
        <div className="col gap-12">
          <div><label className="label" htmlFor="sn">Service name</label><input id="sn" className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. Coding assessment, Java (90 min)" /></div>
          <div className="grid g-3" style={{ gap: 10 }}>
            <div>
              <label className="label" htmlFor="sk">Type</label>
              <select id="sk" className="select" value={form.kind} onChange={e => setForm({ ...form, kind: e.target.value as Service['kind'] })}>
                {Object.keys(COMMISSION).map(k => <option key={k}>{k}</option>)}
              </select>
            </div>
            <div><label className="label" htmlFor="sp">Price (₹)</label><input id="sp" className="input" type="number" min={0} value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} /></div>
            <div><label className="label" htmlFor="ss">SLA (hours)</label><input id="ss" className="input" type="number" min={1} value={form.sla} onChange={e => setForm({ ...form, sla: Number(e.target.value) })} /></div>
          </div>
          <div className="card card-pad" style={{ background: 'var(--surface-2)' }}>
            <div className="row between small"><span>Buyer pays</span><b className="num">{inr(form.price)}</b></div>
            <div className="row between small mt-4"><span className="muted">Commission ({COMMISSION[form.kind]}%)</span><span className="num">− {inr(form.price * COMMISSION[form.kind] / 100)}</span></div>
            <div className="row between small mt-4"><span className="strong">You receive per order</span><b className="num">{inr(form.price * (1 - COMMISSION[form.kind] / 100))}</b></div>
          </div>
        </div>
      </Modal>
    </>
  )
}
