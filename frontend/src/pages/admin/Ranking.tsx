import { useMemo, useState } from 'react'
import { BadgeCheck, RotateCcw, Save } from 'lucide-react'
import { AIExplain, Badge, Card, PageHeader, Progress, ReleaseTag } from '../../components/ui'
import { DEFAULT_WEIGHTS, distKm, parseNeed, PLANS, planByKey, rankScore } from '../../data/skilliq'
import type { PlanDef, RankWeights } from '../../data/skilliq'
import { useStore } from '../../store'
import { useSkill } from '../../skillStore'

const FACTORS: { key: keyof RankWeights; label: string; hint: string }[] = [
  { key: 'skill', label: 'Skill match', hint: 'Primary skill beats a secondary one' },
  { key: 'distance', label: 'Distance', hint: 'Closer to the searched place ranks higher' },
  { key: 'freshness', label: 'Freshness', hint: 'Verified in the last 7 days scores highest' },
  { key: 'completeness', label: 'Completeness', hint: 'More sources, a summary and availability' },
  { key: 'claimed', label: 'Claimed profile', hint: 'Provider controls the listing' },
  { key: 'rating', label: 'Rating', hint: 'Only from members who shared a project' },
]

const QUERY = 'music composer near me'
type LimitKey = 'searches' | 'collections' | 'invitesPerDay' | 'projects' | 'seats'
const LIMITS: { key: LimitKey; label: string }[] = [
  { key: 'searches', label: 'Searches a month' },
  { key: 'collections', label: 'Fresh collections a month' },
  { key: 'invitesPerDay', label: 'Invitations a day' },
  { key: 'projects', label: 'Active projects' },
  { key: 'seats', label: 'Seats' },
]

/** Ranking factors and plan limits as configuration, not code (FR-S8, FR-B1, FR-M6). */
export default function Ranking() {
  const { toast } = useStore()
  const { weights, setWeights, visible, plan, usage } = useSkill()
  const [draft, setDraft] = useState<RankWeights>(weights)
  const [plans, setPlans] = useState<PlanDef[]>(PLANS)
  const [dirty, setDirty] = useState(false)

  const need = useMemo(() => parseNeed(QUERY), [])
  const total = Object.values(draft).reduce((a, b) => a + b, 0) || 1
  const rank = (w: RankWeights) => visible.map(l => ({ l, score: rankScore(l, need, w) })).sort((a, b) => b.score - a.score)
  const live = useMemo(() => rank(weights), [weights, visible])
  const preview = useMemo(() => rank(draft).slice(0, 5), [draft, visible])
  const changed = JSON.stringify(draft) !== JSON.stringify(weights)
  const ishitaPlan = planByKey(plan)

  return (
    <>
      <PageHeader
        eyebrow={<span className="row gap-4">Admin · SkillIQ <ReleaseTag r="P1" /></span>}
        title="Ranking and plans"
        subtitle="Search ranks by skill match, distance, freshness, completeness, claimed status and rating. Weights and plan limits are configuration, so they change without a release."
      />

      <div className="grid g-main-wide mb-16">
        <Card title="Ranking factors" actions={<span className="xs muted">Shares of the score</span>}>
          <div className="col" style={{ gap: 14 }}>
            {FACTORS.map(f => (
              <div key={f.key}>
                <div className="row between small">
                  <span><span className="strong">{f.label}</span> <span className="xs muted">· {f.hint}</span></span>
                  <span className="num strong">{Math.round(draft[f.key] / total * 100)}%</span>
                </div>
                <input type="range" className="adm-range" min={0} max={50} value={draft[f.key]} aria-label={f.label}
                  onChange={e => setDraft(d => ({ ...d, [f.key]: Number(e.target.value) }))} />
              </div>
            ))}
          </div>
          <div className="row gap-8 mt-16">
            <button className="btn btn-primary" disabled={!changed} onClick={() => { setWeights(draft); toast('Ranking weights applied to live search. The change is logged.') }}><Save />Apply to live search</button>
            <button className="btn" onClick={() => setDraft(DEFAULT_WEIGHTS)}><RotateCcw />Default</button>
          </div>
          <p className="xs muted mt-12">Protected traits are never inferred or used in ranking: age, health, ethnicity, religion and similar.</p>
        </Card>

        <Card title={<>Preview · “{QUERY}”</>} actions={changed ? <Badge tone="warn">Unsaved</Badge> : <Badge tone="ok">Live</Badge>}>
          <div className="xs muted mb-12">Read as Composer · Person · {need.place} · {need.radiusKm} km</div>
          <div className="col" style={{ gap: 10 }}>
            {preview.map((p, i) => {
              const was = live.findIndex(x => x.l.id === p.l.id)
              const move = was - i
              return (
                <div key={p.l.id} className="sq-rank">
                  <span className="sq-rank-n">{i + 1}</span>
                  <div className="grow" style={{ minWidth: 0 }}>
                    <div className="row between small">
                      <span className="strong truncate">{p.l.name}{p.l.claimed && <BadgeCheck width={13} color="#15803d" style={{ marginLeft: 4, verticalAlign: -2 }} />}</span>
                      <span className="num strong">{p.score}</span>
                    </div>
                    <Progress value={p.score} thin color="#db2777" />
                    <div className="xs muted mt-4">{p.l.skills.join(', ')} · {distKm(p.l, need.center)} km · verified {p.l.verifiedDays} d ago</div>
                  </div>
                  {changed && move !== 0 && <span className={'xs strong ' + (move > 0 ? 'up' : 'down')} style={{ width: 28, textAlign: 'right' }}>{move > 0 ? `+${move}` : move}</span>}
                </div>
              )
            })}
          </div>
          <div className="mt-12">
            <AIExplain>
              {preview[0]?.l.name} ranks first because it is the closest {preview[0]?.l.skills[0].toLowerCase()} to {need.place.replace('Near me · ', '')}
              {preview[0]?.l.claimed ? ' and the provider has claimed the listing' : `, even though the listing is not claimed yet`}.
            </AIExplain>
          </div>
        </Card>
      </div>

      <Card title="Plans and limits" pad={false} actions={<span className="xs muted">Prices are indicative until the beta pricing test</span>}>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Limit</th>{plans.map(p => <th key={p.key} className="right">{p.key} <span className="xs muted" style={{ fontWeight: 500 }}>{p.price}</span></th>)}</tr>
            </thead>
            <tbody>
              {LIMITS.map(lim => (
                <tr key={lim.key}>
                  <td className="small strong">{lim.label}</td>
                  {plans.map(p => (
                    <td key={p.key} className="right">
                      <input className="input sq-num" type="number" min={0} value={p[lim.key]} aria-label={`${p.key} ${lim.label}`}
                        onChange={e => { const v = Number(e.target.value); setDirty(true); setPlans(ps => ps.map(x => x.key === p.key ? { ...x, [lim.key]: v } : x)) }} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="card-foot row between wrap gap-8">
          <span className="xs muted">Usage limits keep collection, map and AI cost per user below the plan price.</span>
          <button className="btn btn-sm btn-primary" disabled={!dirty} onClick={() => { setDirty(false); toast('Plan limits saved. They apply from the next billing period; current usage is not reset.') }}><Save />Save limits</button>
        </div>
      </Card>

      <Card title="Account usage" className="mt-16" pad={false}>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Account</th><th>Plan</th><th>Searches</th><th>Collections</th><th>Invitations today</th><th /></tr></thead>
            <tbody>
              <tr>
                <td><div className="small strong">Ishita Rao</div><div className="xs muted">Creator · Monsoon Kitchen Diaries</div></td>
                <td><Badge tone="role">{plan}</Badge></td>
                <td className="small num">{usage.searches} of {ishitaPlan.searches}</td>
                <td className="small num">{usage.collections} of {ishitaPlan.collections}</td>
                <td className="small num">{usage.invitesToday} of {ishitaPlan.invitesPerDay}</td>
                <td className="right"><button className="btn btn-sm" onClick={() => toast('One-off allowance of 10 extra searches granted to Ishita Rao for December. Logged with a reason.')}>Grant extra searches</button></td>
              </tr>
              <tr>
                <td><div className="small strong">Buzzline Collective</div><div className="xs muted">Agency · 5 seats</div></td>
                <td><Badge tone="info">Team</Badge></td>
                <td className="small num">612 of 1,500</td>
                <td className="small num">48 of 200</td>
                <td className="small num">14 of 80</td>
                <td className="right"><button className="btn btn-sm" onClick={() => toast('Seat reassigned from a former employee to a new team member')}>Reassign a seat</button></td>
              </tr>
              <tr>
                <td><div className="small strong">promo-blast-22</div><div className="xs muted">Member · reported for invitation spam</div></td>
                <td><Badge tone="outline">Free</Badge></td>
                <td className="small num">20 of 20</td>
                <td className="small num">3 of 3</td>
                <td className="small num" style={{ color: 'var(--bad)' }}>5 of 5</td>
                <td className="right"><button className="btn btn-sm" onClick={() => toast('Invitation limit for promo-blast-22 lowered to 1 a day while the report is reviewed')}>Lower invite limit</button></td>
              </tr>
            </tbody>
          </table>
        </div>
      </Card>
    </>
  )
}
