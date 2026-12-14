import { CircleCheck, CircleDashed, Eye, MailPlus, MousePointerClick, Star } from 'lucide-react'
import { AIExplain, BarChart, Card, Donut, HBars, PageHeader, Stat } from '../../components/ui'
import { parseNeed, rankScore } from '../../data/skilliq'
import { ClaimGate, Req, useMe } from './shared'

const WEEKS = [
  { label: '20 Oct', value: 52 }, { label: '27 Oct', value: 58 }, { label: '3 Nov', value: 61 }, { label: '10 Nov', value: 66 },
  { label: '17 Nov', value: 63 }, { label: '24 Nov', value: 71 }, { label: '1 Dec', value: 78 }, { label: '8 Dec', value: 84 },
]
const QUERIES = [
  { label: '“music composer near me”', value: 128 },
  { label: '“background score Indiranagar”', value: 61 },
  { label: '“composer for reels”', value: 40 },
  { label: '“jingle composer”', value: 44 },
  { label: '“sound designer”', value: 39 },
].sort((a, b) => b.value - a.value)
const AREAS_FROM = [
  { label: 'Indiranagar', value: 38, color: '#7c3aed' },
  { label: 'Koramangala', value: 21, color: '#a78bfa' },
  { label: 'HSR Layout', value: 14, color: '#db2777' },
  { label: 'Whitefield', value: 9, color: '#f9a8d4' },
  { label: 'Elsewhere', value: 18, color: '#cbd5e1' },
]

export default function Insights() {
  const { me, contactClicks, myInvites, weights, listing } = useMe()
  const need = parseNeed('music composer near me')
  const score = rankScore(me, need, weights)
  const tara = listing('l-tara')
  const taraScore = tara ? rankScore(tara, need, weights) : null

  const checks = [
    { t: 'Claimed listing', ok: me.claimed, s: 'Claimed listings carry a ranking boost and the Claimed badge' },
    { t: 'Availability added', ok: !!me.availability, s: 'Complete listings rank higher' },
    { t: 'Verified in the last 7 days', ok: me.verifiedDays <= 7, s: 'Saving your listing refreshes the verified date' },
    { t: 'Ratings from project teams', ok: !!me.ratings, s: 'Only creators who worked with you on a project can rate you' },
    { t: 'Talent Passport skill linked', ok: !!me.talentVerified, s: 'Shows a verified skill on your card' },
  ]

  return (
    <>
      <PageHeader eyebrow="SkillIQ · Provider" title="Insights"
        subtitle={<>How often creators find you, what they searched for, and how to rank higher. Counts update daily. <Req id="FR-S13" /></>} />

      {!me.claimed && (
        <div className="mb-16"><ClaimGate title="Claim your listing to see your daily numbers">
          Search-appearance counts are visible only to the provider who claimed the listing. Below is a preview.
        </ClaimGate></div>
      )}

      <div className={me.claimed ? '' : 'pv-blur'} aria-hidden={!me.claimed}>
        <div className="grid g-4 mb-16">
          <Stat icon={<Eye />} label="Search appearances" value={me.appearances} delta="+18%" hint="this month" />
          <Stat icon={<MousePointerClick />} label="Contact route opens" value={contactClicks[me.id] ?? 0} hint={me.contactRoute.label} />
          <Stat icon={<MailPlus />} label="Invitations received" value={myInvites.length} hint="all time" />
          <Stat icon={<Star />} label="Rating" value={me.rating ? `${me.rating} / 5` : 'None yet'} hint={me.ratings ? `${me.ratings} ratings` : 'from project teams only'} />
        </div>

        <div className="grid g-main-wide mb-16">
          <Card title="Appearances per week">
            <BarChart data={WEEKS} color="#7c3aed" highlightLast />
          </Card>
          <Card title="Where searchers were">
            <Donut data={AREAS_FROM} center={<><div className="bold">{me.appearances}</div><div className="xs muted">searches</div></>} />
          </Card>
        </div>

        <div className="grid g-2">
          <Card title="Searches that showed you">
            <HBars data={QUERIES} color="#7c3aed" />
          </Card>
          <Card title="Your ranking for “music composer near me”">
            <div className="row gap-16">
              <div className="pv-score"><span className="num">{score}</span><span className="xs muted">of 100</span></div>
              <div className="small muted">{taraScore !== null && (score >= taraScore
                ? `You rank above Tara Fernandes (${taraScore}) for this search.`
                : `Tara Fernandes scores ${taraScore} for the same search, mostly because her listing is claimed and rated.`)}</div>
            </div>
            <div className="col mt-16" style={{ gap: 8 }}>
              {checks.map(c => (
                <div key={c.t} className="row-top small">
                  {c.ok ? <CircleCheck width={16} color="var(--ok)" style={{ flex: 'none', marginTop: 2 }} /> : <CircleDashed width={16} color="var(--faint)" style={{ flex: 'none', marginTop: 2 }} />}
                  <span><span className="strong">{c.t}</span><span className="muted"> · {c.s}</span></span>
                </div>
              ))}
            </div>
            <div className="mt-12"><AIExplain>Ranking weighs skill match, distance, freshness, completeness, claimed status and rating. Paid features never change these factors.</AIExplain></div>
          </Card>
        </div>
      </div>
    </>
  )
}
