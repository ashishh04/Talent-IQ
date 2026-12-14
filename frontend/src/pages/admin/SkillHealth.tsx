import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CircleCheck, Clock, Download, EyeOff, ListChecks, ShieldX } from 'lucide-react'
import { AIExplain, Badge, Card, Donut, HBars, PageHeader, ReleaseTag } from '../../components/ui'
import { useStore } from '../../store'
import { useSkill } from '../../skillStore'
import { ACCEPTANCE, COVERAGE_CATS, FRESHNESS, MARKETS, MATCH_MIX, QUARANTINE, RUNS, SKILL_KPIS, THIN_SKILLS } from './skilliqData'
import { KpiCard } from './parts'

const heat = (v: number) => v >= 80 ? { bg: '#dcfce7', fg: '#166534' } : v >= 70 ? { bg: '#e0e7ff', fg: '#3730a3' } : v >= 60 ? { bg: '#fef3c7', fg: '#92400e' } : { bg: '#fee2e2', fg: '#991b1b' }

/** SkillIQ data health: coverage, freshness and match quality against the Phase 1 targets (FR-D13, PRD 13). */
export default function SkillHealth() {
  const { toast } = useStore()
  const { listings, hidden, suppressed, removals, job } = useSkill()
  const [cell, setCell] = useState<{ m: number; c: number }>({ m: 0, c: 2 })

  const selMarket = MARKETS[cell.m]
  const selCat = COVERAGE_CATS[cell.c]
  const selVal = selMarket.cells[cell.c]
  const thin = THIN_SKILLS[selCat.id]
  const quarantinedRuns = RUNS.filter(r => r.status === 'Quarantined' || r.status === 'Failed' || r.status === 'Blocked')
  const openRemovals = removals.filter(r => r.state === 'Hidden, in review').length

  return (
    <>
      <PageHeader
        eyebrow={<span className="row gap-4">Admin · SkillIQ <ReleaseTag r="P1" /></span>}
        title="SkillIQ data health"
        subtitle="Coverage, freshness and match quality of the listing index, measured against the Phase 1 targets. The platform is judged on creators finding and engaging collaborators, not on how many listings it holds."
        actions={<>
          <Badge tone="outline">Bengaluru alpha · updated 14 Dec 2026, 06:00 IST</Badge>
          <button className="btn" onClick={() => toast('SkillIQ health report for week ending 14 Dec exported as CSV')}><Download />Export</button>
        </>}
      />

      <div className="grid g-4 mb-16">
        {SKILL_KPIS.map(k => (
          <KpiCard key={k.id} label={k.label} value={k.value} target={k.target} met={k.met} trend={k.trend} lowerIsBetter={k.lowerIsBetter} objective={k.objective} />
        ))}
      </div>

      <div className="mb-16">
        <AIExplain>
          Contact rate is the one metric below target, at 27% against 30%. Creators who open a listing with a claimed profile contact it twice as often, so the fastest lever is raising the claim rate through invitations.
        </AIExplain>
      </div>

      <div className="grid g-main-wide mb-16">
        <Card title="Coverage by market and category" actions={<span className="xs muted" title="AC-1">Share of 50 test searches with 10+ relevant results</span>}>
          <div className="table-wrap">
            <div className="sq-heat" role="grid" aria-label="Coverage by market and category">
              <div />
              {COVERAGE_CATS.map(c => <div key={c.id} className="sq-hd">{c.short}</div>)}
              {MARKETS.map((m, mi) => (
                <div key={m.market} style={{ display: 'contents' }}>
                  <div className="sq-rl">
                    <div className="strong small">{m.market}</div>
                    <div className="xs muted">{m.status}</div>
                  </div>
                  {m.cells.map((v, ci) => v === null
                    ? <div key={ci} className="sq-cell off" title={`${m.market} · ${m.note}`}>—</div>
                    : (
                      <button key={ci} className={'sq-cell' + (cell.m === mi && cell.c === ci ? ' sel' : '')}
                        style={{ background: heat(v).bg, color: heat(v).fg }}
                        onClick={() => setCell({ m: mi, c: ci })} aria-label={`${m.market}, ${COVERAGE_CATS[ci].short}: ${v}%`}>
                        {v}%
                      </button>
                    ))}
                </div>
              ))}
            </div>
          </div>
          <div className="row wrap gap-12 mt-12 xs muted">
            <span className="row gap-4"><i className="sq-sw" style={{ background: '#dcfce7' }} />80% and above (target)</span>
            <span className="row gap-4"><i className="sq-sw" style={{ background: '#e0e7ff' }} />70–79%</span>
            <span className="row gap-4"><i className="sq-sw" style={{ background: '#fef3c7' }} />60–69%</span>
            <span className="row gap-4"><i className="sq-sw" style={{ background: '#fee2e2' }} />Below 60%</span>
            <span>— not launched: no approved sources yet</span>
          </div>
          <div className="mt-12">
            {selVal !== null && (
              <AIExplain>
                {selMarket.market} · {selCat.short}: {selVal}% of test searches return 10 or more results.
                {' '}The thinnest skill is {thin.skill}, averaging {thin.avg} results per search. {thin.fix}.
              </AIExplain>
            )}
          </div>
        </Card>

        <div className="col" style={{ gap: 16 }}>
          <Card title="Freshness" actions={<span className="xs muted" title="NFR-3">Older than 30 days is marked on the card</span>}>
            <Donut data={FRESHNESS} size={104} stroke={14} center={<><span className="bold">87%</span><span className="xs muted">≤ 30 days</span></>} />
          </Card>
          <Card title="How listings were matched" actions={<span className="xs muted" title="FR-D9">Merge cascade</span>}>
            <HBars data={MATCH_MIX.map(m => ({ label: m.label, value: m.value, color: m.color, note: `${m.value}%` }))} max={100} format={v => `${v}%`} />
            <p className="xs muted mt-12">No low-confidence merge is published without a person reviewing it.</p>
          </Card>
        </div>
      </div>

      <div className="grid g-2 mb-16">
        <Card title="Runs needing attention" pad={false} actions={<Link to="/app/admin/sources" className="btn btn-sm">Sources and runs<ArrowRight /></Link>}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Run</th><th>Status</th><th>What happened</th></tr></thead>
              <tbody>
                {quarantinedRuns.map(r => (
                  <tr key={r.id}>
                    <td className="adm-mono nowrap">{r.id}<div className="xs muted">{r.started}</div></td>
                    <td><Badge tone={r.status === 'Blocked' ? 'dark' : r.status === 'Failed' ? 'bad' : 'warn'}>{r.status}</Badge></td>
                    <td className="small">{r.note}</td>
                  </tr>
                ))}
                {QUARANTINE.map(q => (
                  <tr key={q.id}>
                    <td className="adm-mono nowrap">{q.id}<div className="xs muted">{q.run}</div></td>
                    <td><Badge tone="warn">Quarantined</Badge></td>
                    <td className="small">{q.record}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card-foot row between">
            <span className="xs muted">Records that fail validation are held, never published.</span>
            <Link to="/app/admin/review" className="btn btn-sm"><ListChecks />Review queues</Link>
          </div>
        </Card>

        <Card title="Phase 1 acceptance criteria" actions={<Badge tone="ok">6 of 8 met</Badge>}>
          <div className="col" style={{ gap: 0 }}>
            {ACCEPTANCE.map(a => (
              <div key={a.id} className="sq-ac">
                <span className={'sq-ac-ic ' + (a.status === 'Met' ? 'ok' : a.status === 'In progress' ? 'warn' : 'wait')}>
                  {a.status === 'Met' ? <CircleCheck /> : <Clock />}
                </span>
                <div className="grow">
                  <div className="small"><span className="adm-mono muted">{a.id}</span> {a.text}</div>
                  <div className="xs muted">{a.how} · {a.detail}</div>
                </div>
                <Badge tone={a.status === 'Met' ? 'ok' : a.status === 'In progress' ? 'warn' : 'outline'}>{a.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Live index">
        <div className="grid g-4" style={{ gap: 12 }}>
          <div><div className="xs muted">Listings in Bengaluru</div><div className="bold num" style={{ fontSize: 22 }}>6,118</div><div className="xs muted">{listings.filter(l => l.claimed).length} of {listings.length} demo listings claimed</div></div>
          <div><div className="xs muted row gap-4"><EyeOff width={13} height={13} />Hidden pending removal</div><div className="bold num" style={{ fontSize: 22 }}>{hidden.length}</div><div className="xs muted">{openRemovals} removal requests open</div></div>
          <div><div className="xs muted row gap-4"><ShieldX width={13} height={13} />Suppression list</div><div className="bold num" style={{ fontSize: 22 }}>{suppressed.length}</div><div className="xs muted">checked on every write</div></div>
          <div><div className="xs muted">On-demand collection</div><div className="bold" style={{ fontSize: 22 }}>{job ? job.state : 'Idle'}</div><div className="xs muted">{job ? `${job.skill} · ${job.found} found` : 'starts when stored results are thin'}</div></div>
        </div>
      </Card>
    </>
  )
}
