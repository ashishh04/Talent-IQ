import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, BadgeCheck, Bookmark, BookmarkCheck, CalendarClock, ExternalLink, Flag, MapPin, SearchX, Send, ShieldCheck, Sparkles, Star, Trash, UserRound,
} from 'lucide-react'
import { AIExplain, Badge, Card, EmptyState } from '../../components/ui'
import CityMap from '../../components/CityMap'
import { categoryOf, distKm, HOME, rankScore, sourceById } from '../../data/skilliq'
import { useSkill } from '../../skillStore'
import { useStore } from '../../store'
import { breakdown, ListingCard, TalentBadge, TypeTile, useListingActions, VerifiedAge } from './shared'

/** Listing detail: decide and contact (FR-S10). Every field traces to a source (PRD 10.1). */
export default function ListingDetail() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const { listing, hidden, visible, weights, projects, contactClicks, inAnyShortlist, rate } = useSkill()
  const { toast } = useStore()
  const actions = useListingActions()
  const [stars, setStars] = useState(0)
  const [review, setReview] = useState('')
  const [rated, setRated] = useState(false)
  const l = listing(id)

  if (!l || hidden.includes(id)) {
    return (
      <EmptyState icon={<SearchX />} title="This listing is not available" action={<button className="btn" onClick={() => nav(-1)}><ArrowLeft />Back</button>}>
        It was removed at the provider’s request or hidden while a removal request is reviewed.
      </EmptyState>
    )
  }

  const d = distKm(l, HOME)
  const cat = categoryOf(l.skills[0])
  const need = { skill: l.skills[0], center: HOME, radiusKm: 10 }
  const parts = breakdown(l, need, weights)
  const score = rankScore(l, need, weights)
  const coProjects = projects.filter(p => p.members.some(m => m.listingId === l.id))
  const similar = visible.filter(x => x.id !== l.id && x.skills.some(s => l.skills.includes(s))).slice(0, 2)

  return (
    <div className="col gap-16">
      <button className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => nav(-1)}><ArrowLeft />Back to results</button>

      <div className="card card-pad">
        <div className="cr-detail-head">
          <TypeTile l={l} size={60} />
          <div className="grow">
            <div className="row wrap gap-4">
              <h1 style={{ fontSize: 24, letterSpacing: '-.02em' }}>{l.name}</h1>
              {l.claimed ? <Badge tone="role" icon={<BadgeCheck />}>Claimed by the provider</Badge> : <Badge tone="outline" title="Built from public sources; the provider has not joined yet">Not yet claimed</Badge>}
              {l.featured && <Badge tone="outline">Featured</Badge>}
            </div>
            <div className="muted mt-4">{l.type} · {cat?.name} · {l.skills.join(', ')}{l.speciality ? ` · ${l.speciality}` : ''}</div>
            <div className="row wrap gap-4 mt-8">
              <Badge icon={<MapPin />}>{l.area}{l.precision === 'area' ? ' (approximate area)' : ''} · {d} km from you</Badge>
              <VerifiedAge days={l.verifiedDays} />
              {l.rating && <Badge tone="warn" icon={<Star />}>{l.rating} from {l.ratings} project members</Badge>}
              {l.remoteOk && <Badge tone="ok">Remote is fine</Badge>}
              {l.availability && <Badge tone="ok" icon={<CalendarClock />}>{l.availability}</Badge>}
              <TalentBadge l={l} />
            </div>
          </div>
          <div className="row wrap">
            <button className="btn" onClick={() => actions.openSave(l)}>{inAnyShortlist(l.id) ? <BookmarkCheck color="var(--role)" /> : <Bookmark />}{inAnyShortlist(l.id) ? 'Saved' : 'Save'}</button>
            <button className="btn btn-primary" onClick={() => actions.openInvite(l)}><Send />Invite to a project</button>
          </div>
        </div>
      </div>

      <div className="grid g-main">
        <div className="col gap-16">
          <Card title="Summary" actions={<span className="xs muted">Written by AI from the listing’s own source text</span>}>
            <p style={{ lineHeight: 1.6 }}>{l.summary}</p>
            {l.claimed && <div className="xs muted mt-8">The provider can edit this summary. Their edits override anything collected.</div>}
          </Card>

          <div className="cr-contact">
            <ExternalLink width={22} color="var(--role)" />
            <div className="grow">
              <div className="strong">{l.contactRoute.label}</div>
              <div className="small muted">{l.contactRoute.url} · the provider’s own page. SkillIQ links out and never copies contact details.</div>
            </div>
            <button className="btn btn-primary" onClick={() => actions.contact(l)}>Open contact route</button>
          </div>

          <Card title={`Sources (${l.sources.length})`} actions={<span className="xs muted">Every field traces to one of these</span>} pad={false}>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Source</th><th>Link</th><th>Found</th><th>Matched by</th><th>Confidence</th></tr></thead>
                <tbody>
                  {l.sources.map(s => {
                    const src = sourceById(s.sourceId)
                    return (
                      <tr key={s.url}>
                        <td><div className="strong small">{src.name}</div><div className="xs muted">{src.kind}</div></td>
                        <td className="small"><span className="row" style={{ gap: 4, color: 'var(--role)' }} title="Shown, not opened, in this demo"><ExternalLink width={13} />{s.url}</span></td>
                        <td className="small">{s.found}</td>
                        <td><Badge tone={s.method === 'AI triage' ? 'warn' : 'outline'}>{s.method}</Badge></td>
                        <td className="small">{Math.round(s.confidence * 100)}%</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="card-foot xs muted">Records about one provider are merged by shared link first, then name and place, then AI triage. Low-confidence merges go to human review before they are published.</div>
          </Card>

          <Card title="Rate this provider" actions={<span className="xs muted">Only project co-members can rate</span>}>
            {coProjects.length === 0 ? (
              <p className="small muted">You can rate {l.name} after you work together on a SkillIQ project. Ratings only come from people who shared a project with the provider.</p>
            ) : rated ? (
              <div className="callout callout-ok"><Star /><div>Thanks. Your rating is now part of {l.name}’s score.</div></div>
            ) : (
              <div className="col gap-12">
                <div className="small muted">You worked together on <b>{coProjects.map(p => p.title).join(', ')}</b>.</div>
                <div className="cr-stars" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map(n => <button key={n} className={n <= stars ? 'on' : ''} onClick={() => setStars(n)} aria-label={`${n} stars`}><Star fill={n <= stars ? 'currentColor' : 'none'} /></button>)}
                </div>
                <textarea className="textarea" placeholder="A short review (optional)" value={review} onChange={e => setReview(e.target.value)} />
                <button className="btn btn-primary" style={{ alignSelf: 'flex-start' }} disabled={!stars} onClick={() => { rate(l.id, stars); setRated(true); toast(`Rated ${l.name} ${stars} of 5`) }}>Submit rating</button>
              </div>
            )}
          </Card>
        </div>

        <div className="col gap-16">
          <Card title="Location" pad={false}>
            <div style={{ padding: 12 }}>
              <CityMap listings={[l]} selected={l.id} center={HOME} radiusKm={Math.max(2, Math.ceil(d))} />
            </div>
            <div className="card-foot xs muted">{l.precision === 'exact' ? 'Business address published by the provider.' : 'People are shown as an approximate area. Home addresses are never stored.'}</div>
          </Card>

          <Card title="Why it ranks here" actions={<b>{score}</b>}>
            {parts.map(p => (
              <div key={p.k} className="cr-score-row">
                <span className="muted">{p.k}</span>
                <div className="bar thin"><span style={{ width: `${Math.round(p.v * 100)}%` }} /></div>
                <span className="xs muted" style={{ textAlign: 'right' }}>×{p.w}</span>
              </div>
            ))}
            <AIExplain>Scored for a {l.skills[0].toLowerCase()} search near you. Weights are set by administrators; sensitive traits are never used.</AIExplain>
          </Card>

          <Card title="Activity">
            <div className="list">
              <div className="list-item small"><span className="grow muted">Shown in searches this month</span><b>{l.appearances}</b></div>
              <div className="list-item small"><span className="grow muted">Your contact-route clicks</span><b>{contactClicks[l.id] ?? 0}</b></div>
              <div className="list-item small"><span className="grow muted">Last verified</span><b>{l.verifiedDays === 0 ? 'Today' : `${l.verifiedDays} days ago`}</b></div>
            </div>
          </Card>

          <Card title="Something wrong?">
            <div className="col gap-8">
              <button className="btn btn-sm" style={{ justifyContent: 'flex-start' }} onClick={() => actions.openReport(l)}><Flag />Report this listing</button>
              <Link to={`/remove?listing=${l.id}`} className="btn btn-sm" style={{ justifyContent: 'flex-start' }}><Trash />Is this you? Request removal</Link>
              {!l.claimed && <Link to="/app/provider/claim" className="btn btn-sm" style={{ justifyContent: 'flex-start' }}><UserRound />Is this you? Claim it</Link>}
              <div className="xs muted row" style={{ gap: 6 }}><ShieldCheck width={13} />Removal needs no account and completes within 72 hours.</div>
            </div>
          </Card>
        </div>
      </div>

      {similar.length > 0 && (
        <div className="col gap-12">
          <h2 className="section-title row"><Sparkles width={16} color="var(--role)" />Similar nearby</h2>
          <div className="grid g-2">
            {similar.map(s => <ListingCard key={s.id} l={s} onSelect={() => nav(`/app/creator/listing/${s.id}`)} />)}
          </div>
        </div>
      )}

      {actions.modals}
    </div>
  )
}
