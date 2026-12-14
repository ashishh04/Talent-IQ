import { ReactNode, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BadgeCheck, Bookmark, BookmarkCheck, Building2, Camera, Check, CircleCheck, Clock3, CreditCard, DoorOpen, ExternalLink, Flag, Link2, Lock,
  MapPin, Megaphone, Music, Palette, PenLine, Plus, Send, ShieldCheck, Sparkles, Star, UserRound,
} from 'lucide-react'
import { Badge, Modal, Progress, VerifyBadge } from '../../components/ui'
import { TYPE_COLOR } from '../../components/CityMap'
import {
  categoryOf, distKm, HOME, KM_PER_UNIT, PLANS, planByKey, roleStatus, sourceById,
} from '../../data/skilliq'
import type { InviteState, Listing, ListingType, PlanKey, RankWeights } from '../../data/skilliq'
import { useSkill } from '../../skillStore'
import { useStore } from '../../store'

export { KM_PER_UNIT }

/* ------------------------------------------------------------------ small atoms */

export const TYPE_ICON: Record<ListingType, typeof UserRound> = { Person: UserRound, Business: Building2, Space: DoorOpen }
export const CAT_ICON: Record<string, typeof Music> = { music: Music, video: Camera, writing: PenLine, design: Palette, marketing: Megaphone, spaces: DoorOpen }

export function TypeTile({ l, size = 44 }: { l: Listing; size?: number }) {
  const Icon = TYPE_ICON[l.type]
  return (
    <span className="cr-type" style={{ background: TYPE_COLOR[l.type], width: size, height: size }} aria-hidden>
      {l.type === 'Person' ? l.name.split(' ').map(s => s[0]).slice(0, 2).join('') : <Icon />}
    </span>
  )
}

/** Every result shows how recently it was verified; older than 30 days is marked (NFR-3). */
export function VerifiedAge({ days }: { days: number }) {
  if (days > 30) return <Badge tone="warn" icon={<Clock3 />} title="Verified more than 30 days ago (NFR-3)">Older · verified {days} days ago</Badge>
  return <Badge tone="outline" icon={<Clock3 />} title="Last time the source still showed this listing">Verified {days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`}</Badge>
}

export function SourceLine({ l }: { l: Listing }) {
  return (
    <span title={l.sources.map(s => `${sourceById(s.sourceId).name}: ${s.url}`).join('\n')}>
      <Link2 />{l.sources.length} source{l.sources.length > 1 ? 's' : ''}: {l.sources.map(s => sourceById(s.sourceId).name).join(', ')}
    </span>
  )
}

export function TalentBadge({ l }: { l: Listing }) {
  if (!l.talentVerified) return null
  return (
    <span className="row" style={{ gap: 4 }} title={`${l.talentVerified.skill} verified on a Talent-IQ Talent Passport. One skills graph across IQ Portal.`}>
      <VerifyBadge level={l.talentVerified.level} compact /><span className="xs strong" style={{ color: '#4338ca' }}>Talent-IQ: {l.talentVerified.skill}</span>
    </span>
  )
}

export function InviteBadge({ state }: { state: InviteState }) {
  const tone = state === 'accepted' ? 'ok' : state === 'declined' ? 'bad' : state === 'sent' || state === 'viewed' ? 'warn' : 'outline'
  return <Badge tone={tone as 'ok'}>{state[0].toUpperCase() + state.slice(1)}</Badge>
}

export function RoleBadge({ s }: { s: 'filled' | 'invited' | 'open' }) {
  return s === 'filled' ? <Badge tone="ok" icon={<CircleCheck />}>Filled</Badge> : s === 'invited' ? <Badge tone="warn" icon={<Send />}>Invited</Badge> : <Badge tone="role">Open</Badge>
}

export function UsageMeter({ label, used, limit, hint }: { label: ReactNode; used: number; limit: number; hint?: ReactNode }) {
  const pct = Math.min(100, (used / Math.max(limit, 1)) * 100)
  return (
    <div className="cr-meter">
      <div className="row between small"><span className="muted">{label}</span><b>{used.toLocaleString('en-IN')} of {limit.toLocaleString('en-IN')}</b></div>
      <Progress value={pct} thin color={pct >= 90 ? 'var(--bad)' : pct >= 70 ? 'var(--warn)' : undefined} />
      {hint && <div className="xs muted">{hint}</div>}
    </div>
  )
}

export function PhaseNote({ phase, children }: { phase: 'P2' | 'P3'; children: ReactNode }) {
  return <div className={'cr-preview' + (phase === 'P3' ? ' p3' : '')}><Sparkles /><div>{children}</div></div>
}

/* ------------------------------------------------------------------ ranking explanation (FR-S8) */

export function breakdown(l: Listing, need: { skill?: string; center: { x: number; y: number }; radiusKm: number }, w: RankWeights) {
  const skillFit = !need.skill ? 0.6 : l.skills[0] === need.skill ? 1 : l.skills.includes(need.skill) ? 0.8 : 0
  const d = distKm(l, need.center)
  const distance = Math.max(0, 1 - d / Math.max(need.radiusKm * 1.5, 1))
  const freshness = l.verifiedDays <= 7 ? 1 : l.verifiedDays <= 30 ? 0.7 : 0.3
  const completeness = Math.min(1, (l.sources.length * 0.3) + (l.summary ? 0.3 : 0) + (l.availability ? 0.2 : 0) + 0.2)
  const rating = l.rating ? (l.rating - 3) / 2 : 0.4
  return [
    { k: 'Skill match', v: skillFit, w: w.skill },
    { k: 'Distance', v: distance, w: w.distance },
    { k: 'Freshness', v: freshness, w: w.freshness },
    { k: 'Completeness', v: completeness, w: w.completeness },
    { k: 'Claimed', v: l.claimed ? 1 : 0, w: w.claimed },
    { k: 'Rating', v: rating, w: w.rating },
  ]
}

/* ------------------------------------------------------------------ result card */

export function ListingCard({ l, center = HOME, selected, onSelect, actions, cardRef }: {
  l: Listing; center?: { x: number; y: number }; selected?: boolean; onSelect?: () => void; actions?: ReactNode
  cardRef?: (el: HTMLDivElement | null) => void
}) {
  const { inAnyShortlist } = useSkill()
  const d = distKm(l, center)
  const cat = categoryOf(l.skills[0])
  return (
    <div ref={cardRef} className={'cr-card' + (selected ? ' sel' : '') + (l.fresh ? ' fresh' : '')} onClick={onSelect} role="button" tabIndex={0}
      onKeyDown={e => { if (e.key === 'Enter') onSelect?.() }} aria-label={`${l.name}, ${l.type}`}>
      <TypeTile l={l} />
      <div className="grow">
        <div className="row between" style={{ alignItems: 'flex-start' }}>
          <div style={{ minWidth: 0 }}>
            <div className="row wrap gap-4">
              <h4 className="truncate">{l.name}</h4>
              {l.claimed && <Badge tone="role" icon={<BadgeCheck />} title="The provider joined SkillIQ and controls this listing">Claimed</Badge>}
              {l.fresh && <Badge tone="info" icon={<Sparkles />}>Just collected</Badge>}
              {l.featured && <Badge tone="outline" title="Paid placement. Labelled, and it never changes the order of results.">Featured</Badge>}
            </div>
            <div className="small muted mt-4">{l.type} · {l.skills.join(', ')}{l.speciality ? ` · ${l.speciality}` : ''}</div>
          </div>
          {inAnyShortlist(l.id) && <BookmarkCheck width={18} color="var(--role)" aria-label="In a shortlist" />}
        </div>
        <div className="cr-summary">{l.summary}</div>
        <div className="cr-meta">
          <span><MapPin />{l.area}{l.precision !== 'exact' ? ' (area)' : ''} · {d} km</span>
          {l.remoteOk && <span>Remote is fine</span>}
          {l.rating && <span><Star />{l.rating} ({l.ratings})</span>}
          <SourceLine l={l} />
        </div>
        <div className="row wrap gap-4 mt-8">
          <VerifiedAge days={l.verifiedDays} />
          {cat && <Badge tone="outline">{cat.name}</Badge>}
          {l.availability && <Badge tone="ok">{l.availability}</Badge>}
          <TalentBadge l={l} />
        </div>
        {actions && <div className="cr-actions" onClick={e => e.stopPropagation()}>{actions}</div>}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ actions: contact, shortlist, invite, report */

/** Contact routes link out to the provider's own page (FR-C1). The demo never opens a real URL. */
export function useContact() {
  const { recordContact } = useSkill()
  const { toast } = useStore()
  return (l: Listing) => {
    recordContact(l.id)
    toast(<>Opening <b>{l.contactRoute.label}</b> at {l.contactRoute.url} in a new tab. Click recorded.</>)
  }
}

export function ShortlistModal({ l, onClose }: { l: Listing; onClose: () => void }) {
  const { shortlists, toggleShortlist, createShortlist } = useSkill()
  const { toast } = useStore()
  const [name, setName] = useState('')
  return (
    <Modal open onClose={onClose} title="Save to a shortlist" subtitle={`${l.name} can sit in several shortlists.`}
      footer={<button className="btn btn-primary" onClick={onClose}><Check />Done</button>}>
      <div className="col gap-4">
        {shortlists.map(s => {
          const on = s.items.some(i => i.listingId === l.id)
          return (
            <label key={s.id} className="check" style={{ padding: '8px 4px' }}>
              <input type="checkbox" checked={on} onChange={() => { toggleShortlist(s.id, l.id); toast(on ? `Removed from ${s.name}` : <>Saved to <b>{s.name}</b></>) }} />
              <span className="grow">{s.name}</span><span className="xs muted">{s.items.length} saved</span>
            </label>
          )
        })}
      </div>
      <div className="row mt-12">
        <input className="input" placeholder="New shortlist name" value={name} onChange={e => setName(e.target.value)} />
        <button className="btn" disabled={!name.trim()} onClick={() => { createShortlist(name.trim(), l.id); toast(<>Created <b>{name.trim()}</b> with {l.name}</>); setName('') }}><Plus />Create</button>
      </div>
    </Modal>
  )
}

/** Invite a listing to a project role (FR-C2, FR-C3, FR-P4). Unclaimed listings get a personal link to send through their own contact route. */
export function InviteModal({ l, projectId: p0, roleId: r0, onClose }: { l: Listing; projectId?: string; roleId?: string; onClose: () => void }) {
  const { projects, invites, invite, usage, plan, recordContact } = useSkill()
  const { toast } = useStore()
  const open = projects.filter(p => p.status !== 'Archived')
  const fitRole = (pid: string) => {
    const p = projects.find(x => x.id === pid)
    const free = p?.roles.filter(r => roleStatus(r, invites) !== 'filled') ?? []
    return (free.find(r => l.skills.includes(r.skill)) ?? free[0])?.id ?? ''
  }
  const firstP = p0 ?? (open.find(p => p.roles.some(r => l.skills.includes(r.skill) && roleStatus(r, invites) !== 'filled')) ?? open[0])?.id ?? ''
  const [pid, setPid] = useState(firstP)
  const [rid, setRid] = useState(r0 ?? fitRole(firstP))
  const [note, setNote] = useState(`Hi ${l.name.split(' ')[0]}, I’d love you on my project. The brief is in the link.`)
  const [err, setErr] = useState('')
  const [sent, setSent] = useState(false)
  const project = projects.find(p => p.id === pid)
  const limit = planByKey(plan).invitesPerDay

  const send = () => {
    const res = invite(pid, rid, l.id, note)
    if (!res.ok) { setErr(res.reason ?? 'Could not send'); return }
    if (l.claimed) {
      toast(<>Invitation sent to <b>{l.name}</b>. They get an in-app and email notification.</>)
      onClose()
    } else {
      setSent(true)
    }
  }

  const sentLink = invites.find(i => i.listingId === l.id && i.roleId === rid && i.state === 'sent')?.link ?? ''
  if (sent) {
    return (
      <Modal open onClose={onClose} title="Personal invitation link ready" subtitle={`${l.name} hasn’t joined SkillIQ yet.`}
        footer={<button className="btn btn-primary" onClick={onClose}>Done</button>}>
        <p className="small muted">Send this link through {l.name.split(' ')[0]}’s own contact route. It opens the listing, your project summary and a sign-up step. SkillIQ does not message people who haven’t joined.</p>
        <div className="row mt-12">
          <input className="input" readOnly value={sentLink} />
          <button className="btn" onClick={() => { void navigator.clipboard?.writeText(sentLink).catch(() => undefined); toast('Link copied') }}>Copy</button>
        </div>
        <button className="btn btn-soft mt-12" onClick={() => { recordContact(l.id); toast(<>Opening <b>{l.contactRoute.label}</b> at {l.contactRoute.url}. Paste the link there.</>) }}>
          <ExternalLink />Open {l.contactRoute.label}
        </button>
        <div className="xs muted mt-12">The invitation shows as Sent on the project until {l.name.split(' ')[0]} opens it. Each message names you, the reason and an opt-out.</div>
      </Modal>
    )
  }

  return (
    <Modal open onClose={onClose} title={`Invite ${l.name}`} subtitle="One invitation per person per role."
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!pid || !rid} onClick={send}><Send />Send invitation</button></>}>
      {open.length === 0 ? <p className="small muted">Create a project first, then invite people to its roles.</p> : (
        <div className="col gap-12">
          <div className="grid g-2" style={{ gap: 10 }}>
            <div>
              <label className="label">Project</label>
              <select className="select" value={pid} onChange={e => { setPid(e.target.value); setRid(fitRole(e.target.value)); setErr('') }}>
                {open.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Role</label>
              <select className="select" value={rid} onChange={e => { setRid(e.target.value); setErr('') }}>
                {project?.roles.map(r => <option key={r.id} value={r.id}>{r.skill} · {roleStatus(r, invites)}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Personal note</label>
            <textarea className="textarea" value={note} onChange={e => setNote(e.target.value)} />
          </div>
          {!l.claimed && <div className="callout callout-info"><Link2 /><div>{l.name} hasn’t joined yet. You’ll get a personal link to send through their <b>{l.contactRoute.label}</b>.</div></div>}
          {err && <div className="callout callout-bad"><Flag /><div>{err}</div></div>}
          <div className="xs muted">{usage.invitesToday} of {limit} invitations used today on the {plan} plan. Repeat invitations to the same person are blocked.</div>
        </div>
      )}
    </Modal>
  )
}

const REPORT_REASONS = ['Information is wrong or out of date', 'The business has closed', 'Two different providers merged into one listing', 'Spam or a fake listing', 'Inappropriate content', 'The person may be under 18']

export function ReportModal({ l, onClose }: { l: Listing; onClose: () => void }) {
  const { report } = useSkill()
  const { toast } = useStore()
  const [reason, setReason] = useState(REPORT_REASONS[0])
  const [detail, setDetail] = useState('')
  return (
    <Modal open onClose={onClose} title={`Report ${l.name}`} subtitle="Reports go to the SkillIQ administrator queue."
      footer={<><button className="btn" onClick={onClose}>Cancel</button><button className="btn btn-danger" onClick={() => { report(l.name, 'Listing', detail ? `${reason}: ${detail}` : reason); toast('Report sent. An administrator will review it.'); onClose() }}><Flag />Send report</button></>}>
      <div className="col gap-4">
        {REPORT_REASONS.map(r => (
          <label key={r} className="check" style={{ padding: '6px 2px' }}><input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} />{r}</label>
        ))}
      </div>
      <textarea className="textarea mt-12" placeholder="Anything else the reviewer should know (optional)" value={detail} onChange={e => setDetail(e.target.value)} />
      <div className="small muted mt-12">Is this listing about you? <Link to={`/remove?listing=${l.id}`} className="strong" style={{ color: 'var(--role)' }}>Request removal</Link>. No account is needed.</div>
    </Modal>
  )
}

/** Shared state for the per-listing actions, so every page offers the same buttons. */
export function useListingActions(ctx?: { projectId?: string; roleId?: string }) {
  const contact = useContact()
  const { inAnyShortlist } = useSkill()
  const [save, setSave] = useState<Listing | null>(null)
  const [inv, setInv] = useState<Listing | null>(null)
  const [rep, setRep] = useState<Listing | null>(null)
  const buttons = (l: Listing, opts?: { compact?: boolean; inviteLabel?: string }) => (
    <>
      <button className="btn btn-sm btn-primary" onClick={() => setInv(l)}><Send />{opts?.inviteLabel ?? 'Invite'}</button>
      <button className="btn btn-sm" onClick={() => contact(l)}><ExternalLink />{opts?.compact ? 'Contact' : l.contactRoute.label}</button>
      <button className="btn btn-sm" onClick={() => setSave(l)}>{inAnyShortlist(l.id) ? <BookmarkCheck color="var(--role)" /> : <Bookmark />}Save</button>
    </>
  )
  const modals = (
    <>
      {save && <ShortlistModal l={save} onClose={() => setSave(null)} />}
      {inv && <InviteModal l={inv} projectId={ctx?.projectId} roleId={ctx?.roleId} onClose={() => setInv(null)} />}
      {rep && <ReportModal l={rep} onClose={() => setRep(null)} />}
    </>
  )
  return { buttons, modals, contact, openSave: setSave, openInvite: setInv, openReport: setRep }
}

/* ------------------------------------------------------------------ plan upgrade with a hosted checkout (FR-B3) */

export function UpgradeModal({ onClose, reason, initial = 'Creator' }: { onClose: () => void; reason?: ReactNode; initial?: PlanKey }) {
  const { plan, upgrade } = useSkill()
  const { toast } = useStore()
  const [pick, setPick] = useState<PlanKey>(initial === 'Free' ? 'Creator' : initial)
  const [step, setStep] = useState<'choose' | 'pay' | 'paying'>('choose')
  const p = planByKey(pick)
  const paid = PLANS.filter(x => x.key !== 'Free')
  const pay = () => {
    setStep('paying')
    window.setTimeout(() => { upgrade(pick); toast(<>You’re on the <b>{pick}</b> plan. New limits apply now.</>); onClose() }, 900)
  }
  return (
    <Modal open onClose={onClose} wide title={step === 'choose' ? 'Upgrade your plan' : `Checkout · ${pick} plan`} subtitle={reason}
      footer={step === 'choose'
        ? <><button className="btn" onClick={onClose}>Not now</button><button className="btn btn-primary" disabled={pick === plan} onClick={() => setStep('pay')}><CreditCard />Continue to secure checkout</button></>
        : <><button className="btn" onClick={() => setStep('choose')} disabled={step === 'paying'}>Back</button><button className="btn btn-primary" onClick={pay} disabled={step === 'paying'}><Lock />{step === 'paying' ? 'Confirming…' : `Pay ${p.price}`}</button></>}>
      {step === 'choose' ? (
        <div className="grid g-2">
          {paid.map(x => (
            <div key={x.key} role="radio" aria-checked={pick === x.key} tabIndex={0} className={'cr-plan' + (pick === x.key ? ' cur' : '')} style={{ cursor: 'pointer' }}
              onClick={() => setPick(x.key)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setPick(x.key) }}>
              <div className="row between"><span className="bold">{x.key}</span>{plan === x.key ? <Badge tone="ok">Current</Badge> : pick === x.key && <Badge tone="role"><Check />Selected</Badge>}</div>
              <div className="price">{x.price}</div>
              <div className="xs muted">{x.for} · indicative price, set in the beta pricing test</div>
              <ul>{x.features.map(f => <li key={f}><CircleCheck />{f}</li>)}</ul>
            </div>
          ))}
        </div>
      ) : (
        <div className="col gap-12">
          <div className="cr-checkout">
            <div className="row between"><span className="strong">{pick} plan, monthly</span><span className="bold">{p.price}</span></div>
            <div className="xs muted mt-4">GST is added on the invoice. Cancel or downgrade any time from Plan & billing.</div>
          </div>
          <div className="cr-hosted">
            <div className="row between mb-8"><span className="xs strong muted">PAYMENT PROVIDER · HOSTED FORM</span><ShieldCheck width={16} color="var(--ok)" /></div>
            <div className="grid g-2" style={{ gap: 8 }}>
              <input className="input" placeholder="Card number" defaultValue="4242 4242 4242 4242" style={{ gridColumn: '1 / -1' }} />
              <input className="input" placeholder="MM / YY" defaultValue="08 / 29" />
              <input className="input" placeholder="CVC" defaultValue="123" />
            </div>
            <div className="xs muted mt-8">These fields belong to the payment provider’s page. Card details never touch SkillIQ servers.</div>
          </div>
        </div>
      )}
    </Modal>
  )
}

/** Remaining searches, for headers and limit banners (FR-S16). */
export function useSearchBalance() {
  const { usage, plan } = useSkill()
  return useMemo(() => {
    const p = planByKey(plan)
    return { used: usage.searches, limit: p.searches, left: Math.max(0, p.searches - usage.searches), collectionsLeft: Math.max(0, p.collections - usage.collections), plan }
  }, [usage, plan])
}
