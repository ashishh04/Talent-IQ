import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Copy, Inbox, MailPlus, Send, X } from 'lucide-react'
import { Avatar, Badge, EmptyState, PageHeader, Segmented, Tabs } from '../../components/ui'
import { planByKey } from '../../data/skilliq'
import type { InviteState } from '../../data/skilliq'
import { useSkill } from '../../skillStore'
import { useStore } from '../../store'
import { InviteBadge } from './shared'

type Filter = 'all' | 'pending' | 'accepted' | 'closed'

/** Invitations sent and received, with every state and date visible to the owner (FR-P5). */
export default function Invitations() {
  const { invites, listing, withdrawInvite, usage, plan, projects } = useSkill()
  const { toast } = useStore()
  const [tab, setTab] = useState<'sent' | 'received'>('sent')
  const [f, setF] = useState<Filter>('all')
  const [received, setReceived] = useState<'pending' | 'accepted' | 'declined'>('pending')
  const mineIds = new Set(projects.map(p => p.id))
  const sent = invites.filter(i => mineIds.has(i.projectId))
  const match = (s: InviteState) => f === 'all' || (f === 'pending' ? s === 'sent' || s === 'viewed' : f === 'accepted' ? s === 'accepted' : s === 'declined' || s === 'expired' || s === 'withdrawn')
  const rows = sent.filter(i => match(i.state))

  return (
    <div>
      <PageHeader title="Invitations" subtitle={`${usage.invitesToday} of ${planByKey(plan).invitesPerDay} invitations sent today on the ${plan} plan. Repeat invitations to the same person are blocked.`} />
      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'sent', label: 'Sent', count: sent.length, icon: <Send width={15} /> },
        { value: 'received', label: 'Received', count: received === 'pending' ? 1 : 0, icon: <Inbox width={15} /> },
      ]} />

      {tab === 'sent' && (
        <>
          <div className="mb-16">
            <Segmented value={f} onChange={setF} options={[
              { value: 'all', label: 'All' }, { value: 'pending', label: 'Waiting' }, { value: 'accepted', label: 'Accepted' }, { value: 'closed', label: 'Declined, expired or withdrawn' },
            ]} />
          </div>
          {rows.length === 0 ? <EmptyState icon={<MailPlus />} title="No invitations here">Invite people from search results, a listing or a shortlist.</EmptyState> : (
            <div className="card" style={{ overflow: 'hidden' }}>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Person</th><th>Project · role</th><th>State</th><th>Sent</th><th>Updated</th><th /></tr></thead>
                  <tbody>
                    {rows.map(i => {
                      const l = listing(i.listingId)
                      const pending = i.state === 'sent' || i.state === 'viewed'
                      return (
                        <tr key={i.id}>
                          <td>
                            <div className="row">
                              <Avatar name={i.name} color={l?.type === 'Person' ? '#db2777' : l?.type === 'Space' ? '#0369a1' : '#b45309'} size={30} />
                              <div>
                                <Link to={`/app/creator/listing/${i.listingId}`} className="small strong">{i.name}</Link>
                                <div className="xs muted">{l?.claimed ? 'On SkillIQ · in-app and email' : 'Not yet on SkillIQ · personal link'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="small"><Link to={`/app/creator/projects/${i.projectId}`} className="strong">{i.projectTitle}</Link><div className="xs muted">{i.roleSkill}</div></td>
                          <td><InviteBadge state={i.state} /></td>
                          <td className="small">{i.sent}</td>
                          <td className="small">{i.updated}</td>
                          <td>
                            <div className="row" style={{ justifyContent: 'flex-end' }}>
                              {pending && l && !l.claimed && <button className="btn btn-ghost btn-icon btn-sm" title="Copy personal link" aria-label="Copy personal link" onClick={() => { void navigator.clipboard?.writeText(i.link).catch(() => undefined); toast(<>Copied {i.link}</>) }}><Copy /></button>}
                              {pending && <button className="btn btn-sm" onClick={() => { withdrawInvite(i.id); toast(<>Withdrew the invitation to <b>{i.name}</b></>) }}>Withdraw</button>}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <div className="card-foot xs muted">States: sent, viewed, accepted, declined, expired after 14 days, or withdrawn by you. Each message names you, the reason and an opt-out.</div>
            </div>
          )}
        </>
      )}

      {tab === 'received' && (
        <div className="card card-pad">
          <div className="row" style={{ alignItems: 'flex-start', gap: 14 }}>
            <Avatar name="Buzzline Collective" color="#b45309" size={40} />
            <div className="grow">
              <div className="row wrap gap-4"><span className="strong">Buzzline Collective</span><Badge tone="role">Claimed business</Badge>
                {received === 'pending' ? <Badge tone="warn">Waiting for you</Badge> : received === 'accepted' ? <Badge tone="ok">Accepted</Badge> : <Badge tone="bad">Declined</Badge>}
              </div>
              <div className="small muted mt-4">Invited you as <b>Influencer or content creator</b> on <b>Café chain launch reels</b> · received 13 Dec</div>
              <p className="small mt-8" style={{ lineHeight: 1.55 }}>“Your monsoon street-food reels are exactly the tone we want. Three reels for a café launch in February, with our motion and music team.”</p>
              {received === 'pending' ? (
                <div className="row mt-12">
                  <button className="btn btn-primary btn-sm" onClick={() => { setReceived('accepted'); toast('Accepted. You joined Café chain launch reels as a contributor.') }}><Check />Accept</button>
                  <button className="btn btn-sm" onClick={() => { setReceived('declined'); toast('Declined. Buzzline Collective sees a polite decline.') }}><X />Decline</button>
                </div>
              ) : <div className="xs muted mt-12">You {received} on {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}.</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
