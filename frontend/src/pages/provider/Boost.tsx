import { useState } from 'react'
import { BadgeCheck, Check, Megaphone, ShieldCheck, Sparkles } from 'lucide-react'
import { Callout, Card, PageHeader, ReleaseTag } from '../../components/ui'
import { useStore } from '../../store'
import { ListingPreview, Req, useMe } from './shared'

const OFFERS = [
  {
    k: 'verified', icon: BadgeCheck, t: 'Verified listing', price: '₹199 / month', note: 'Indicative price, set during the beta pricing test',
    feats: ['Identity and business checked by our team', '“Verified provider” badge on your card', 'Priority review of corrections'],
  },
  {
    k: 'featured', icon: Megaphone, t: 'Featured listing', price: '₹299 / month', note: 'Indicative price, set during the beta pricing test',
    feats: ['One labeled slot at the top of matching searches', 'Shown only for skills you really offer', 'Monthly report of featured impressions'],
  },
]

export default function Boost() {
  const { me } = useMe()
  const { toast } = useStore()
  const [waitlist, setWaitlist] = useState<string[]>([])

  return (
    <>
      <PageHeader eyebrow={<span className="row gap-4">SkillIQ · Provider <ReleaseTag r="P2" /></span>} title="Verified and featured listings"
        subtitle={<>Claiming and editing your listing is free for every provider. Paid visibility arrives in Phase 2, once listings have steady traffic. <Req id="BR-5.4" /></>} />

      <div className="mb-16"><Callout tone="info" icon={<ShieldCheck />}>
        Featured results are always labeled “Featured”. They never hide other results, and ranking factors for everyone else stay the same.
      </Callout></div>

      <div className="grid g-main-wide">
        <div className="grid g-2" style={{ alignItems: 'start' }}>
          {OFFERS.map(o => (
            <div key={o.k} className="card card-pad pv-offer">
              <span className="pv-offer-ico"><o.icon /></span>
              <h3 className="mt-12">{o.t}</h3>
              <div className="bold mt-8" style={{ fontSize: 22 }}>{o.price}</div>
              <div className="xs muted">{o.note}</div>
              <div className="col mt-16" style={{ gap: 8 }}>
                {o.feats.map(f => <div key={f} className="row-top small"><Check width={15} color="var(--ok)" style={{ flex: 'none', marginTop: 2 }} />{f}</div>)}
              </div>
              <button className="btn btn-block mt-16" disabled={waitlist.includes(o.k)} onClick={() => { setWaitlist(w => [...w, o.k]); toast(`You are on the waitlist for ${o.t.toLowerCase()}s`) }}>
                {waitlist.includes(o.k) ? <><Check />On the waitlist</> : 'Join the waitlist'}
              </button>
            </div>
          ))}
        </div>

        <Card title="Preview: your card when featured">
          <ListingPreview l={{ ...me, featured: true }} compact />
          <div className="xs muted mt-12 row gap-4"><Sparkles width={12} />The Featured label is always visible to creators.</div>
        </Card>
      </div>
    </>
  )
}
