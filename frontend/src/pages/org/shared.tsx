import { Fragment, ReactNode } from 'react'
import { Check, EyeOff, GraduationCap, Handshake, UserRound, Zap } from 'lucide-react'
import { Avatar, Badge } from '../../components/ui'
import { PRIYA, PRIYA_SKILLS } from '../../data/persona'
import type { Application, Candidate } from '../../data/types'

/** Short pseudonymous ID used in blind mode (BR-10). */
export const blindId = (id: string) => 'Candidate ' + (id.split('').reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 65536, 7)).toString(16).toUpperCase().padStart(4, '0')

export function CandAvatar({ c, blind, size = 40 }: { c: { id: string; name: string; color: string }; blind?: boolean; size?: number }) {
  if (blind) return <span className="org-blind" style={{ width: size, height: size }} title="Hidden in blind mode"><EyeOff width={size * 0.4} height={size * 0.4} /></span>
  return <Avatar name={c.name} color={c.color} size={size} />
}

export function SourceBadge({ c }: { c: Pick<Candidate, 'source' | 'partner'> }) {
  if (c.source === 'Partner') return <Badge tone="warn" icon={<Handshake />} title={c.partner}>Partner{c.partner ? ` · ${c.partner.split(' ')[0]}` : ''}</Badge>
  if (c.source === 'Campus') return <Badge tone="ok" icon={<GraduationCap />}>Campus</Badge>
  return <Badge tone="outline" icon={<UserRound />}>Direct</Badge>
}

export function PriorityBadge() {
  return <Badge tone="brand" icon={<Zap />} title="Priority Apply: candidate used 1 of 3 weekly priority applications (USR-09)">Priority</Badge>
}

const STAGE_TONE: Record<Candidate['stage'], 'neutral' | 'info' | 'brand' | 'ok' | 'bad' | 'warn'> = {
  New: 'neutral', Screening: 'info', Interview: 'brand', Offer: 'warn', Hired: 'ok', Closed: 'bad',
}
export function StageBadge({ stage }: { stage: Candidate['stage'] }) {
  return <Badge tone={STAGE_TONE[stage]}>{stage}</Badge>
}

export const NEXT_STAGE: Partial<Record<Candidate['stage'], Candidate['stage']>> = {
  New: 'Screening', Screening: 'Interview', Interview: 'Offer', Offer: 'Hired',
}

export function Dots({ n, max = 5 }: { n: number; max?: number }) {
  return <span className="org-dots" aria-label={`${n} of ${max}`}>{Array.from({ length: max }, (_, i) => <i key={i} className={i < n ? 'on' : ''} />)}</span>
}

export function Steps({ steps, at }: { steps: readonly string[]; at: number }) {
  return (
    <div className="org-steps">
      {steps.map((s, i) => (
        <Fragment key={s}>
          {i > 0 && <span className={'ln' + (i <= at ? ' done' : '')} />}
          <span className={'s' + (i < at ? ' done' : i === at ? ' now' : '')}>
            <span className="d">{i < at && <Check />}</span>{s}
          </span>
        </Fragment>
      ))}
    </div>
  )
}

/** Highlights @mentions in comment text. */
export function WithMentions({ text, names }: { text: string; names: string[] }) {
  const re = new RegExp(`(@(?:${names.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')}))`, 'g')
  const parts = text.split(re)
  return <>{parts.map((p, i) => p.startsWith('@') ? <span key={i} className="org-mention">{p}</span> : <Fragment key={i}>{p}</Fragment>)}</>
}

export function KV({ items }: { items: [ReactNode, ReactNode][] }) {
  return <dl className="org-kv">{items.map(([k, v], i) => <Fragment key={i}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl>
}

/** Priya as an applicant on Kestrel's Associate Frontend Engineer role, from the shared talent graph. */
export function priyaAsCandidate(app: Application): Candidate {
  return {
    id: 'priya', name: PRIYA.name, headline: 'Final-year B.Tech CSE · React, JavaScript', city: PRIYA.city, experience: 'Fresher + 3-month internship',
    college: PRIYA.college, gender: 'F', age: 22, match: 91, color: '#4f46e5',
    reasons: ['React Assessed at Advanced (top 12%)', 'Orbitly Fintech internship, Employer-verified', `Institution-verified CGPA ${PRIYA.cgpa}`],
    gaps: ['TypeScript is self-declared', 'No unit-testing project on Passport', 'Available after July 2027 graduation'],
    skills: PRIYA_SKILLS.filter(s => s.visible).slice(0, 5).map(s => ({ name: s.name, level: s.level })),
    source: 'Direct', priority: app.priority, expectedLpa: 10, notice: 'July 2027', stage: 'New', appliedDaysAgo: app.day, consent: 'granted',
  }
}
