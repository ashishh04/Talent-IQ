import { useState } from 'react'
import { CircleCheck, EyeOff, FileSignature, IndianRupee, MapPin, PenLine, Send, ShieldCheck, Sparkles, TrendingUp, X } from 'lucide-react'
import { AIExplain, Badge, Callout, Card, LogoTile, Modal, PageHeader, ReleaseTag, Tabs, Toggle } from '../../components/ui'
import { companyById } from '../../data/jobs'
import { useStore } from '../../store'

const OFFERS = [
  { id: 'o1', companyId: 'orbitly', role: 'Software Engineer I, Payments UI', fixed: 13.5, variable: 1.0, joining: 0.75, esops: '₹2 L over 4 years', city: 'Bengaluru', mode: 'Hybrid · 3 days', start: '1 Aug 2027', expires: '22 Dec', band: { p50: 12.5, p75: 16 }, perks: ['Health cover ₹5 L, family', 'Relocation ₹50,000', 'Learning budget ₹40,000/yr'] },
  { id: 'o2', companyId: 'monsoon', role: 'Full-Stack Developer', fixed: 11, variable: 0.8, joining: 0, esops: '—', city: 'Pune', mode: 'On-site', start: '15 Jul 2027', expires: '19 Dec', band: { p50: 11, p75: 14.5 }, perks: ['Health cover ₹3 L', 'Meal card', 'Laptop allowance'] },
]

const PITCHES = [
  { org: 'Pixelmint Studio', color: '#15803d', role: 'UI Engineer, Design Systems', pay: '₹11–14 LPA', note: 'We liked your Assessed React score and hackathon voice-form work. Fully remote.' },
  { org: 'Lumen Health', color: '#be185d', role: 'Frontend Engineer (new grad)', pay: '₹9–12 LPA', note: 'Patient-facing apps in 6 languages — your Marathi and Hindi help.' },
]

export default function Offers() {
  const { toast } = useStore()
  const [tab, setTab] = useState<'offers' | 'open'>('offers')
  const [sign, setSign] = useState<string | null>(null)
  const [signed, setSigned] = useState<string | null>(null)
  const [declined, setDeclined] = useState<string | null>(null)
  const [declineFor, setDeclineFor] = useState<string | null>(null)
  const [openOn, setOpenOn] = useState(true)
  const [accepted, setAccepted] = useState<string[]>([])

  const total = (o: typeof OFFERS[0]) => o.fixed + o.variable + o.joining

  return (
    <>
      <PageHeader title="Offers" subtitle="Compare offers side by side against market pay bands, then sign in-app." />
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'offers', label: 'My offers', count: OFFERS.length },
        { value: 'open', label: <span className="row gap-8">Open-to-Offers <ReleaseTag r="R2" /></span>, count: PITCHES.length },
      ]} />

      {tab === 'offers' && (
        <>
          <div className="mb-16"><AIExplain>Orbitly pays ₹3.45 L more in year one, and its fixed pay sits near the 60th percentile for Bengaluru; Monsoon is at the Pune median but saves about ₹1.8 L a year in rent and relocation.</AIExplain></div>
          <div className="grid g-2">
            {OFFERS.map((o, i) => {
              const c = companyById(o.companyId)
              const isSigned = signed === o.id
              const isDeclined = declined === o.id
              return (
                <div key={o.id} className={'cd-offer' + (i === 0 ? ' best' : '')} style={{ opacity: isDeclined ? .55 : 1 }}>
                  <div className="hd">
                    <div className="row between">
                      <div className="row gap-12">
                        <LogoTile name={c.name} color={c.color} size={44} />
                        <div><div className="strong">{c.name}</div><div className="small muted">{o.role}</div></div>
                      </div>
                      {isSigned ? <Badge tone="ok" icon={<CircleCheck />}>Signed</Badge> : isDeclined ? <Badge>Declined</Badge> : <Badge tone="warn">Expires {o.expires}</Badge>}
                    </div>
                    <div className="row gap-8 mt-12" style={{ alignItems: 'baseline' }}>
                      <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--ink)' }}>₹{total(o).toFixed(2)} L</span>
                      <span className="muted small">first-year CTC</span>
                    </div>
                  </div>
                  <div className="rowk"><span className="muted">Fixed</span><span className="strong">₹{o.fixed} LPA</span></div>
                  <div className="rowk"><span className="muted">Variable</span><span>₹{o.variable} LPA</span></div>
                  <div className="rowk"><span className="muted">Joining bonus</span><span>{o.joining ? `₹${o.joining * 100}k` : '—'}</span></div>
                  <div className="rowk"><span className="muted">ESOPs</span><span>{o.esops}</span></div>
                  <div className="rowk"><span className="muted row gap-4"><MapPin width={13} />Location</span><span>{o.city} · {o.mode}</span></div>
                  <div className="rowk"><span className="muted">Start date</span><span>{o.start}</span></div>
                  <div className="rowk" style={{ display: 'block' }}>
                    <div className="row between"><span className="muted row gap-4"><TrendingUp width={13} />Market band check</span><span className="xs muted">median ₹{o.band.p50} L · 75th ₹{o.band.p75} L</span></div>
                    <div className="cd-band">
                      <div className="iqr" style={{ left: `${(o.band.p50 - 8) / 12 * 100 - 10}%`, width: `${(o.band.p75 - o.band.p50) / 12 * 100 + 10}%` }} />
                      <div className="med" style={{ left: `${(o.band.p50 - 8) / 12 * 100}%` }} />
                      <div className="you" style={{ left: `${(o.fixed - 8) / 12 * 100}%` }} title="This offer's fixed pay" />
                    </div>
                  </div>
                  <div className="rowk" style={{ display: 'block' }}>
                    <div className="muted mb-8">Benefits</div>
                    <div className="row wrap gap-4">{o.perks.map(p => <span key={p} className="chip" style={{ height: 26 }}>{p}</span>)}</div>
                  </div>
                  {!isSigned && !isDeclined && (
                    <div className="row gap-8" style={{ padding: 16 }}>
                      <button className="btn btn-primary grow" onClick={() => setSign(o.id)}><FileSignature />Accept and e-sign</button>
                      <button className="btn" onClick={() => setDeclineFor(o.id)}>Decline</button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          <Callout tone="info" icon={<ShieldCheck />}>
            <b>Two-way commitment.</b> Accepting and then not joining lowers your reliability signal, just as an employer revoking an accepted offer lowers theirs. It shows only after 2 events in 12 months and can be appealed.
          </Callout>
        </>
      )}

      {tab === 'open' && (
        <div className="grid g-main">
          <div className="col gap-16">
            <div className="cd-anon">
              <div className="row between">
                <div className="row gap-8"><EyeOff width={18} color="#4f46e5" /><span className="strong">Your anonymous availability card</span></div>
                <div className="row gap-8"><span className="small muted">{openOn ? 'Visible to verified employers' : 'Off'}</span><Toggle on={openOn} onChange={setOpenOn} label="Open to offers" /></div>
              </div>
              <div className="grid g-4 mt-16" style={{ gap: 10 }}>
                <div><div className="xs muted">Role</div><div className="strong">Frontend Engineer</div></div>
                <div><div className="xs muted">Pay expectation</div><div className="strong">₹8–12 LPA</div></div>
                <div><div className="xs muted">Available from</div><div className="strong">July 2027</div></div>
                <div><div className="xs muted">Locations</div><div className="strong">Pune, Bengaluru</div></div>
              </div>
              <div className="row wrap gap-4 mt-12">
                <Badge tone="brand">React · Assessed</Badge><Badge tone="brand">JavaScript · Assessed</Badge><Badge tone="ok">DSA · Institution-verified</Badge><Badge tone="info">REST APIs · Employer-verified</Badge>
              </div>
              <div className="row gap-8 mt-12 small muted"><span className="cd-blur">Priya Sharma · Sahyadri Institute</span><span>← name, photo and college hidden until you accept a pitch</span></div>
            </div>

            <h2 className="section-title">Pitches from employers</h2>
            {PITCHES.map(p => {
              const ok = accepted.includes(p.org)
              return (
                <Card key={p.org}>
                  <div className="row gap-12">
                    <LogoTile name={p.org} color={p.color} size={42} />
                    <div className="grow">
                      <div className="row gap-8"><span className="strong">{p.org}</span><Badge tone="ok" icon={<ShieldCheck />}>Verified</Badge></div>
                      <div className="small muted">{p.role}</div>
                    </div>
                    <Badge tone="brand" lg icon={<IndianRupee />}>{p.pay}</Badge>
                  </div>
                  <p className="small mt-12">“{p.note}”</p>
                  <div className="row gap-8 mt-12">
                    {ok ? <Badge tone="ok" icon={<CircleCheck />}>Identity shared · chat open</Badge> : (
                      <>
                        <button className="btn btn-primary btn-sm" onClick={() => { setAccepted(a => [...a, p.org]); toast(`You revealed your profile to ${p.org}. You can revoke access any time.`, () => setAccepted(a => a.filter(x => x !== p.org))) }}><Send />Accept and reveal me</button>
                        <button className="btn btn-sm"><X />Not interested</button>
                      </>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>
          <div className="col gap-16">
            <Card title="How Open-to-Offers works">
              <ol className="small" style={{ paddingLeft: 18, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <li>Publish an anonymous card: role, pay, notice, location.</li>
                <li>Verified employers pitch you, always with a salary range.</li>
                <li>Your identity is revealed only when you accept a pitch.</li>
                <li>Your current employer's domains never see your card.</li>
              </ol>
            </Card>
            <Card title="This week">
              <div className="row between small"><span className="muted">Card views</span><span className="strong">38</span></div>
              <div className="row between small mt-8"><span className="muted">Pitches</span><span className="strong">2</span></div>
              <div className="row between small mt-8"><span className="muted">Median pitched pay</span><span className="strong">₹11.5 LPA</span></div>
            </Card>
          </div>
        </div>
      )}

      <Modal open={!!sign} onClose={() => setSign(null)} title="Accept and e-sign" subtitle="Aadhaar eSign through a licensed provider"
        footer={<><button className="btn" onClick={() => setSign(null)}>Cancel</button><button className="btn btn-primary" onClick={() => { setSigned(sign); setSign(null); toast('Offer signed. Your pre-boarding checklist is ready.') }}><PenLine />Sign with OTP</button></>}>
        <div className="col gap-12">
          <div className="card" style={{ padding: 14, background: '#fcfcfd', fontSize: 13 }}>
            <div className="strong">Offer letter · {OFFERS.find(o => o.id === sign)?.role}</div>
            <div className="muted small mt-4">Approved by: Hiring Manager, HR Business Partner, Finance · Market-band check passed</div>
          </div>
          <label className="check"><input type="checkbox" defaultChecked />I have read the offer letter and the joining terms</label>
          <label className="label">OTP sent to {'+91 98•••• ••42'}</label>
          <input className="input" defaultValue="731 904" style={{ letterSpacing: '.3em', fontWeight: 700 }} />
          <div className="ai-line"><Sparkles />Accepting here declines nothing else automatically. Tell other employers yourself, or let us send a polite note.</div>
        </div>
      </Modal>

      <Modal open={!!declineFor} onClose={() => setDeclineFor(null)} title="Decline this offer" subtitle="A reason is optional and helps employers improve."
        footer={<><button className="btn" onClick={() => setDeclineFor(null)}>Back</button><button className="btn btn-danger" onClick={() => { const id = declineFor; setDeclined(id); setDeclineFor(null); toast('Offer declined.', () => setDeclined(null)) }}>Decline offer</button></>}>
        <div className="row wrap gap-8">
          {['Accepted another offer', 'Compensation', 'Location', 'Role fit', 'Work mode', 'Prefer not to say'].map((r, i) => <button key={r} className={'chip' + (i === 0 ? ' on' : '')}>{r}</button>)}
        </div>
      </Modal>
    </>
  )
}
