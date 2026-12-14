import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Ban, BadgeCheck, Check, ChevronDown, ChevronUp, Flag, Inbox, Link2, MailCheck, X } from 'lucide-react'
import { Avatar, Badge, Callout, Card, EmptyState, Modal, PageHeader, Tabs, Toggle } from '../../components/ui'
import type { Invitation } from '../../data/skilliq'
import { useStore } from '../../store'
import { usePv } from './state'
import { BASE, INVITE_LABEL, INVITE_TONE, Req, useMe } from './shared'

type Tab = 'pending' | 'answered' | 'closed'
const DECLINE = ['Not available on those dates', 'Not my skill', 'The scope does not fit', 'Other']

export default function Invitations() {
  const nav = useNavigate()
  const { me, myInvites, respondInvite, markViewed, report, projects } = useMe()
  const { blocked, block, unblock, optOutNonMembers, setOptOutNonMembers } = usePv()
  const { toast } = useStore()
  const [tab, setTab] = useState<Tab>('pending')
  const [open, setOpen] = useState<string | null>(null)
  const [needClaim, setNeedClaim] = useState(false)
  const [declining, setDeclining] = useState<Invitation | null>(null)
  const [reason, setReason] = useState(DECLINE[0])
  const [reporting, setReporting] = useState<Invitation | null>(null)
  const [reportWhy, setReportWhy] = useState('Spam or the same invitation sent to many people')

  const visible = myInvites.filter(i => !blocked.includes(i.ownerName))
  const groups: Record<Tab, Invitation[]> = {
    pending: visible.filter(i => i.state === 'sent' || i.state === 'viewed'),
    answered: visible.filter(i => i.state === 'accepted' || i.state === 'declined'),
    closed: visible.filter(i => i.state === 'expired' || i.state === 'withdrawn'),
  }
  const list = groups[tab]

  const toggle = (i: Invitation) => {
    if (open === i.id) return setOpen(null)
    setOpen(i.id)
    if (i.state === 'sent') markViewed(i.id)
  }
  const accept = (i: Invitation) => {
    if (!me.claimed) return setNeedClaim(true)
    respondInvite(i.id, true)
    const inStore = projects.some(p => p.id === i.projectId)
    toast(`You joined ${i.projectTitle} as ${i.roleSkill.toLowerCase()}.${inStore ? ' Say hello in the project discussion.' : ''}`)
    if (inStore) nav(`${BASE}/projects?p=${i.projectId}`)
  }

  return (
    <>
      <PageHeader eyebrow="SkillIQ · Provider" title="Invitations"
        subtitle={<>Creators invite you to a role on their project. Each invitation names the sender and the reason, and you can opt out. <Req id="CR-8" /></>} />

      <div className="grid g-main">
        <div>
          <Tabs value={tab} onChange={setTab} tabs={[
            { value: 'pending', label: 'Waiting for you', count: groups.pending.length },
            { value: 'answered', label: 'Answered', count: groups.answered.length },
            { value: 'closed', label: 'Expired or withdrawn', count: groups.closed.length },
          ]} />
          {list.length === 0 && (
            <Card><EmptyState icon={<Inbox />} title={tab === 'pending' ? 'No invitations waiting' : 'Nothing here yet'}>
              Creators who find you in search can invite you to a role. You will see each one here and by email.
            </EmptyState></Card>
          )}
          <div className="col" style={{ gap: 12 }}>
            {list.map(i => {
              const expanded = open === i.id
              const internal = projects.find(p => p.id === i.projectId)
              return (
                <div key={i.id} className={'card pv-inv' + (i.state === 'sent' ? ' new' : '')}>
                  <div className="row-top gap-12">
                    <Avatar name={i.ownerName} color={i.ownerName === 'Ishita Rao' ? '#db2777' : '#b45309'} size={40} />
                    <div className="grow">
                      <div className="row wrap" style={{ gap: 6 }}>
                        <span className="bold">{i.projectTitle}</span>
                        <Badge tone={INVITE_TONE[i.state]}>{INVITE_LABEL[i.state]}</Badge>
                      </div>
                      <div className="small muted mt-4">{i.ownerName} invited you as <b style={{ color: 'var(--ink-2)' }}>{i.roleSkill}</b> · sent {i.sent}{i.updated !== i.sent ? ` · updated ${i.updated}` : ''}</div>
                      {i.note && <div className="pv-note mt-8">“{i.note}”</div>}
                    </div>
                    <button className="btn btn-ghost btn-sm" onClick={() => toggle(i)} aria-expanded={expanded}>{expanded ? <ChevronUp /> : <ChevronDown />}{expanded ? 'Less' : 'Details'}</button>
                  </div>

                  {expanded && (
                    <div className="pv-inv-detail">
                      {internal ? (
                        <>
                          <div className="small"><b>Brief.</b> {internal.brief}</div>
                          <div className="xs muted mt-8">{internal.location} · {internal.start} to {internal.end} · {internal.members.length} members · {internal.roles.length} roles</div>
                          {internal.roles.find(r => r.id === i.roleId)?.notes && <div className="xs mt-4"><b>Role notes:</b> {internal.roles.find(r => r.id === i.roleId)?.notes}</div>}
                        </>
                      ) : <div className="small muted">The full brief is shared once you accept.</div>}
                      <div className="xs muted mt-8 row gap-4"><Link2 width={12} />Personal link {i.link} · {me.claimed ? 'delivered in SkillIQ and by email' : `sent through your ${me.contactRoute.label.toLowerCase()}`}</div>
                      <div className="xs muted mt-4">Not interested in invitations like this? Use the opt-out below, block the sender, or report it.</div>
                    </div>
                  )}

                  {(i.state === 'sent' || i.state === 'viewed') && (
                    <div className="row wrap mt-12">
                      <button className="btn btn-primary btn-sm" onClick={() => accept(i)}><Check />Accept and join</button>
                      <button className="btn btn-sm" onClick={() => { setReason(DECLINE[0]); setDeclining(i) }}><X />Decline</button>
                      <span className="grow" />
                      <button className="btn btn-ghost btn-sm" onClick={() => { block(i.ownerName); toast(`Blocked ${i.ownerName}. You will not get their invitations.`, () => unblock(i.ownerName)) }}><Ban />Block sender</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => setReporting(i)}><Flag />Report</button>
                    </div>
                  )}
                  {i.state === 'accepted' && internal && (
                    <div className="row mt-12"><button className="btn btn-soft btn-sm" onClick={() => nav(`${BASE}/projects?p=${i.projectId}`)}>Open project</button></div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        <div className="col" style={{ gap: 16 }}>
          {!me.claimed && (
            <Callout tone="warn" icon={<BadgeCheck />}>
              Your listing is not claimed yet. You can read invitations, but you need to claim the listing before you join a project.
            </Callout>
          )}
          <Card title="Invitation preferences">
            <div className="row between">
              <div><div className="small strong">Only from members</div><div className="xs muted">Turn off invitations sent to your contact route by people who have not joined SkillIQ</div></div>
              <Toggle on={optOutNonMembers} onChange={v => { setOptOutNonMembers(v); toast(v ? 'Opted out of invitations from non-members' : 'You will receive invitations from anyone') }} label="Only from members" />
            </div>
            <div className="divider" />
            <div className="small strong">Blocked senders</div>
            {blocked.length === 0 ? <div className="xs muted mt-4">Nobody blocked.</div> : (
              <div className="col mt-8" style={{ gap: 6 }}>
                {blocked.map(b => (
                  <div key={b} className="row between small"><span>{b}</span><button className="btn btn-ghost btn-sm" onClick={() => unblock(b)}>Unblock</button></div>
                ))}
              </div>
            )}
          </Card>
          <Card title="How invitations work">
            <div className="col small" style={{ gap: 8 }}>
              <div className="row-top"><MailCheck width={16} color="var(--role)" style={{ flex: 'none', marginTop: 2 }} />Every invitation names the sender, the project and the role.</div>
              <div className="row-top"><MailCheck width={16} color="var(--role)" style={{ flex: 'none', marginTop: 2 }} />A creator can invite you once per role. Repeat invitations are blocked.</div>
              <div className="row-top"><MailCheck width={16} color="var(--role)" style={{ flex: 'none', marginTop: 2 }} />Unanswered invitations expire after 14 days.</div>
              <div className="row-top"><MailCheck width={16} color="var(--role)" style={{ flex: 'none', marginTop: 2 }} />SkillIQ never takes payment between you and a creator.</div>
            </div>
          </Card>
        </div>
      </div>

      <Modal open={needClaim} onClose={() => setNeedClaim(false)} title="Claim your listing to join"
        subtitle="Joining a project gives the team access to your profile and messages, so we first check that the listing is yours."
        footer={<>
          <button className="btn" onClick={() => setNeedClaim(false)}>Not now</button>
          <button className="btn btn-primary" onClick={() => nav(`${BASE}/claim?next=invitations`)}><BadgeCheck />Claim listing</button>
        </>}>
        <p className="small muted">It takes about a minute: sign in with your music platform account, add a code to your portfolio, or confirm an email at your domain. The invitation stays open.</p>
      </Modal>

      <Modal open={!!declining} onClose={() => setDeclining(null)} title="Decline this invitation" subtitle={declining ? `${declining.ownerName} will see that you declined, and your reason if you share it.` : ''}
        footer={<>
          <button className="btn" onClick={() => setDeclining(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={() => {
            if (!declining) return
            respondInvite(declining.id, false)
            toast(`Declined ${declining.projectTitle}`)
            setDeclining(null)
          }}>Decline</button>
        </>}>
        <div className="col" style={{ gap: 8 }}>
          {DECLINE.map(r => (
            <label key={r} className={'pv-radio' + (reason === r ? ' on' : '')}>
              <input type="radio" name="dr" checked={reason === r} onChange={() => setReason(r)} /><span className="small">{r}</span>
            </label>
          ))}
        </div>
      </Modal>

      <Modal open={!!reporting} onClose={() => setReporting(null)} title="Report this invitation" subtitle="An administrator reviews every report. The sender is not told who reported."
        footer={<>
          <button className="btn" onClick={() => setReporting(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={() => {
            if (!reporting) return
            report(reporting.ownerName, 'Member', reportWhy)
            toast('Reported. An administrator will review it.')
            setReporting(null)
          }}><Flag />Send report</button>
        </>}>
        <label className="label" htmlFor="pv-rw">What is wrong?</label>
        <select id="pv-rw" className="select" value={reportWhy} onChange={e => setReportWhy(e.target.value)}>
          {['Spam or the same invitation sent to many people', 'Asks for payment or personal details', 'Misleading project', 'Harassment'].map(o => <option key={o}>{o}</option>)}
        </select>
      </Modal>
    </>
  )
}
