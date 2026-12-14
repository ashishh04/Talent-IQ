import { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { BadgeCheck, Clock, ExternalLink, Globe, Lock, MapPin, Star } from 'lucide-react'
import { Badge, VerifyBadge } from '../../components/ui'
import { TYPE_COLOR } from '../../components/CityMap'
import { daysAgo } from '../../data/format'
import { LISTINGS, PROVIDER, sourceById } from '../../data/skilliq'
import type { InviteState, Listing, ListingSource } from '../../data/skilliq'
import { useSkill } from '../../skillStore'

/** The provider persona: Kabir Menon, whose collected listing starts unclaimed. */
export const ME = PROVIDER.name
export const MY_ID = PROVIDER.listingId
export const ME_COLOR = '#7c3aed'
export const BASE = '/app/provider'

/** Everything the provider workspace reads about Kabir from the shared SkillIQ store. */
export function useMe() {
  const s = useSkill()
  const me = s.listing(MY_ID) ?? LISTINGS.find(l => l.id === MY_ID)!
  const myInvites = s.invites.filter(i => i.listingId === MY_ID)
  const pending = myInvites.filter(i => i.state === 'sent' || i.state === 'viewed')
  const myProjects = s.projects.filter(p => p.members.some(m => m.listingId === MY_ID))
  const isHidden = s.hidden.includes(MY_ID)
  const removed = s.removals.find(r => r.listingId === MY_ID && r.state === 'Completed' && isHidden)
  return { ...s, me, myInvites, pending, myProjects, isHidden, removed }
}

/** Every source the listing has ever had, so a source the provider hides can be shown again. */
export function allSources(me: Listing): ListingSource[] {
  const seed = LISTINGS.find(l => l.id === me.id)?.sources ?? []
  const out = [...seed]
  for (const s of me.sources) if (!out.some(x => x.sourceId === s.sourceId)) out.push(s)
  if (me.claimed && !out.some(x => x.sourceId === 'self')) {
    out.push({ sourceId: 'self', url: `skilliq.example/p/${me.id.slice(2)}`, found: 'Today', method: 'Shared link', confidence: 1 })
  }
  return out
}

export const PRECISION_LABEL = { exact: 'Exact address', area: 'Approximate area', city: 'City only' } as const

export const INVITE_TONE: Record<InviteState, 'role' | 'info' | 'ok' | 'bad' | 'neutral' | 'warn'> = {
  sent: 'info', viewed: 'role', accepted: 'ok', declined: 'bad', expired: 'neutral', withdrawn: 'neutral',
}
export const INVITE_LABEL: Record<InviteState, string> = {
  sent: 'New', viewed: 'Viewed', accepted: 'Accepted', declined: 'Declined', expired: 'Expired', withdrawn: 'Withdrawn',
}

/** The listing as a creator sees it in search results (FR-S6). */
export function ListingPreview({ l, compact }: { l: Listing; compact?: boolean }) {
  return (
    <div className="pv-preview">
      <div className="row-top gap-12">
        <span className="pv-ltype" style={{ background: TYPE_COLOR[l.type] }}>{l.name.split(' ').map(w => w[0]).slice(0, 2).join('')}</span>
        <div className="grow">
          <div className="row wrap" style={{ gap: 6 }}>
            <span className="bold">{l.name}</span>
            {l.claimed ? <Badge tone="ok" icon={<BadgeCheck />}>Claimed</Badge> : <Badge tone="outline">Not claimed</Badge>}
            {l.featured && <Badge tone="warn">Featured</Badge>}
          </div>
          <div className="xs muted mt-4 row wrap" style={{ gap: 10 }}>
            <span>{l.type}</span>
            <span className="row gap-4"><MapPin width={12} />{l.area} · {PRECISION_LABEL[l.precision].toLowerCase()}</span>
            {l.remoteOk && <span className="row gap-4"><Globe width={12} />Remote is fine</span>}
            {l.rating && <span className="row gap-4"><Star width={12} />{l.rating} ({l.ratings})</span>}
          </div>
        </div>
      </div>
      <div className="row wrap mt-12" style={{ gap: 6 }}>
        {l.skills.map(s => <span key={s} className="chip" style={{ height: 26 }}>{s}</span>)}
        {l.speciality && <span className="chip" style={{ height: 26, color: 'var(--muted)' }}>{l.speciality}</span>}
      </div>
      {!compact && <p className="small mt-12" style={{ color: 'var(--ink-2)', lineHeight: 1.5 }}>{l.summary}</p>}
      {l.talentVerified && (
        <div className="row mt-12 xs" style={{ gap: 6 }}>
          <VerifyBadge level={l.talentVerified.level} />
          <span className="muted">{l.talentVerified.skill} · verified on Talent-IQ</span>
        </div>
      )}
      <div className="pv-preview-foot">
        <span className="row gap-4 xs muted"><Clock width={12} />Verified {daysAgo(l.verifiedDays).toLowerCase()}</span>
        <span className="xs muted truncate" title={l.sources.map(s => sourceById(s.sourceId).name).join(', ')}>
          Sources: {l.sources.map(s => sourceById(s.sourceId).name).join(', ')}
        </span>
        <span className="row gap-4 xs strong" style={{ color: 'var(--role)', marginLeft: 'auto' }}><ExternalLink width={12} />{l.contactRoute.label}</span>
      </div>
    </div>
  )
}

/** Shown where an unverified provider would otherwise gain control (FR-C5). */
export function ClaimGate({ title = 'Claim your listing first', children }: { title?: string; children?: ReactNode }) {
  const nav = useNavigate()
  return (
    <div className="pv-gate">
      <span className="pv-gate-ico"><Lock /></span>
      <div className="grow">
        <div className="strong">{title}</div>
        <div className="small muted mt-4">{children ?? 'Prove you control one of the listing’s sources. Until then, nobody can edit it on your behalf.'}</div>
      </div>
      <button className="btn btn-primary btn-sm" onClick={() => nav(`${BASE}/claim`)}><BadgeCheck />Claim listing</button>
    </div>
  )
}

export function Req({ id }: { id: string }) {
  return <span className="pv-req" title={`Traces to ${id}`}>{id}</span>
}
