import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight, BadgeCheck, CalendarClock, CircleCheck, CircleDot, Eye, FolderKanban, IdCard, MailPlus, MousePointerClick, ShieldCheck,
} from 'lucide-react'
import { AIExplain, Badge, Callout, Card, PageHeader, Sparkline, Stat } from '../../components/ui'
import { usePv } from './state'
import { BASE, INVITE_LABEL, INVITE_TONE, ListingPreview, ME, useMe } from './shared'

export default function Home() {
  const nav = useNavigate()
  const { me, pending, myProjects, contactClicks, isHidden, removed: rm } = useMe()
  const { restored } = usePv()
  const removed = rm && !restored.includes(rm.id)
  const first = ME.split(' ')[0]

  const steps = [
    { t: 'Found by SkillIQ', s: 'Collected from 2 approved public sources', done: true },
    { t: 'Claim your listing', s: 'Prove you control one source', done: me.claimed },
    { t: 'Complete your profile', s: 'Add availability and your own summary', done: me.claimed && !!me.availability },
    { t: 'Link your Talent Passport', s: 'Show skills verified on Talent-IQ', done: !!me.talentVerified },
  ]
  const doneCount = steps.filter(s => s.done).length

  const actions = [
    !me.claimed && { icon: <BadgeCheck />, t: 'Claim your listing', s: 'Creators rank claimed listings higher, and only you can edit it.', to: 'claim' },
    pending.length > 0 && { icon: <MailPlus />, t: `Answer ${pending.length} invitation${pending.length > 1 ? 's' : ''}`, s: `${pending[0].ownerName} wants a ${pending[0].roleSkill.toLowerCase()} for ${pending[0].projectTitle}.`, to: 'invitations' },
    me.claimed && !me.availability && { icon: <CalendarClock />, t: 'Add your availability', s: 'Complete listings appear higher in results.', to: 'listing' },
    !me.talentVerified && { icon: <IdCard />, t: 'Link your Talent Passport', s: 'One IQ account: a skill verified on Talent-IQ shows on SkillIQ too.', to: 'listing' },
  ].filter(Boolean) as { icon: ReactNode; t: string; s: string; to: string }[]

  return (
    <>
      <PageHeader
        eyebrow="SkillIQ · Provider"
        title={`Welcome, ${first}`}
        subtitle="Creators in Bengaluru find you by skill and place. You stay in control of what they see, and you can claim, correct or remove your listing in one step each."
        actions={<button className="btn btn-primary" onClick={() => nav(`${BASE}/listing`)}>View my listing <ArrowRight /></button>}
      />

      {isHidden && (
        <div className="mb-16">
          <Callout tone="warn" icon={<ShieldCheck />}>
            {removed ? 'Your listing was removed and its sources are on the suppression list. ' : 'Your listing is hidden from search. '}
            Creators cannot find you until you restore it in <a className="strong" onClick={() => nav(`${BASE}/privacy`)} style={{ cursor: 'pointer', textDecoration: 'underline' }}>Privacy & removal</a>.
          </Callout>
        </div>
      )}

      <div className="grid g-4 mb-16">
        <Stat icon={<Eye />} label="Search appearances" value={me.appearances} delta="+18%" hint="vs November" />
        <Stat icon={<MousePointerClick />} label="Contact route opens" value={contactClicks[me.id] ?? 0} hint="this month" />
        <Stat icon={<MailPlus />} label="Invitations waiting" value={pending.length} hint={pending.length ? 'reply within 14 days' : 'all answered'} />
        <Stat icon={<FolderKanban />} label="Projects joined" value={myProjects.length} hint={myProjects.length ? myProjects.map(p => p.title).join(', ') : 'none yet'} />
      </div>

      <div className="grid g-main">
        <div className="col" style={{ gap: 16 }}>
          <Card title="Your listing setup" actions={<span className="xs muted">{doneCount} of {steps.length} done</span>}>
            <div className="pv-steps">
              {steps.map(s => (
                <div key={s.t} className={'pv-step' + (s.done ? ' done' : '')}>
                  {s.done ? <CircleCheck width={18} /> : <CircleDot width={18} />}
                  <div><div className="small strong">{s.t}</div><div className="xs muted">{s.s}</div></div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Invitations" actions={<button className="btn btn-ghost btn-sm" onClick={() => nav(`${BASE}/invitations`)}>All invitations <ArrowRight /></button>}>
            {pending.length === 0 && <div className="small muted">No invitations are waiting. Creators who find you in search can invite you to a project role.</div>}
            <div className="list">
              {pending.map(i => (
                <div key={i.id} className="list-item">
                  <div className="grow">
                    <div className="row wrap" style={{ gap: 6 }}><span className="strong small">{i.projectTitle}</span><Badge tone={INVITE_TONE[i.state]}>{INVITE_LABEL[i.state]}</Badge></div>
                    <div className="xs muted mt-4">{i.ownerName} · {i.roleSkill} · sent {i.sent}</div>
                    {i.note && <div className="xs mt-4" style={{ color: 'var(--ink-2)' }}>“{i.note}”</div>}
                  </div>
                  <button className="btn btn-sm btn-soft" onClick={() => nav(`${BASE}/invitations`)}>Respond</button>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Next best actions">
            <div className="col" style={{ gap: 8 }}>
              {actions.length === 0 && <div className="small muted">Your listing is complete. Nice work.</div>}
              {actions.map(a => (
                <button key={a.t} className="nba" onClick={() => nav(`${BASE}/${a.to}`)}>
                  <span className="ico">{a.icon}</span>
                  <span className="grow"><h4>{a.t}</h4><p>{a.s}</p></span>
                  <ArrowRight width={16} color="var(--faint)" />
                </button>
              ))}
            </div>
          </Card>
        </div>

        <div className="col" style={{ gap: 16 }}>
          <Card title="How creators see you">
            <ListingPreview l={me} />
            <div className="mt-12">
              <AIExplain>{me.claimed
                ? 'Your listing is claimed, so your own words replace anything collected and creators see the Claimed badge.'
                : 'This listing was built from your public music profile and portfolio. Claim it to correct anything and to control which sources show.'}</AIExplain>
            </div>
          </Card>
          <Card title="Appearances, last 6 months">
            <div className="row between">
              <div><div className="bold" style={{ fontSize: 22 }}>{me.appearances}</div><div className="xs muted">this month</div></div>
              <Sparkline data={[148, 176, 203, 241, 264, me.appearances]} color="#7c3aed" width={150} height={44} />
            </div>
            <button className="btn btn-sm btn-block mt-12" onClick={() => nav(`${BASE}/insights`)}>See insights</button>
          </Card>
        </div>
      </div>
    </>
  )
}
