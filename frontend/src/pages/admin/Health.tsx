import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Building2, Download, GraduationCap, Handshake, IndianRupee, TriangleAlert, Users } from 'lucide-react'
import { AIExplain, Badge, Card, Donut, HBars, PageHeader, Progress, Segmented, Sparkline } from '../../components/ui'
import { compact, inr } from '../../data/format'
import { useStore } from '../../store'
import { CITIES, FAMILIES, KPIS, REVENUE, SLA_BREACHES } from './data'
import { KpiCard } from './parts'
import SkillSummary from './SkillSummary'

type RoleFilter = 'all' | 'candidate' | 'org'

const ROLE_KPIS: Record<RoleFilter, string[]> = {
  all: KPIS.map(k => k.id),
  candidate: ['firstmatch', 'verified', 'ghost', 'nps-c'],
  org: ['resp', 'shortlist', 'fraud', 'nps-o'],
}

const INDUSTRIES = ['All industries', 'Technology and SaaS', 'Fintech and BFSI', 'Retail and FMCG', 'Logistics', 'Healthcare']

export default function Health() {
  const { toast } = useStore()
  const [role, setRole] = useState<RoleFilter>('all')
  const [city, setCity] = useState('All cities')
  const [industry, setIndustry] = useState(INDUSTRIES[0])
  const [period, setPeriod] = useState<'8w' | '4w'>('8w')

  const kpis = useMemo(() => {
    const cityRow = CITIES.find(c => c.city === city)
    const indFactor = 1 + (INDUSTRIES.indexOf(industry) % 3) * 0.04
    return KPIS.filter(k => ROLE_KPIS[role].includes(k.id)).map(k => {
      let value = k.value
      if (cityRow && k.id === 'ghost') value = cityRow.ghosting
      else if (cityRow && k.id === 'fraud') value = cityRow.fraud
      else if (cityRow) value = k.value * (k.lowerIsBetter ? (cityRow.ghosting / 4.6) ** 0.35 : (4.6 / cityRow.ghosting) ** 0.25)
      if (industry !== INDUSTRIES[0]) value = value * (k.lowerIsBetter ? indFactor : 1 / indFactor)
      const trend = (period === '4w' ? k.trend.slice(-4) : k.trend).map((t, i, a) => i === a.length - 1 ? value : t * (value / k.value))
      const nums = k.target.match(/\d+(\.\d+)?/g) ?? ['0']
      const target = parseFloat(nums[nums.length - 1])
      const met = k.lowerIsBetter ? value <= target : value >= target
      return { ...k, value, trend, met }
    })
  }, [role, city, industry, period])

  const missed = kpis.filter(k => !k.met)
  const worstCity = [...CITIES].sort((a, b) => b.ghosting - a.ghosting)[0]

  return (
    <>
      <PageHeader
        eyebrow="Admin · ADM-13"
        title="Marketplace health"
        subtitle="Talent-IQ month-12 targets from the BRD, refreshed daily, with SkillIQ's Phase 1 targets alongside. Drill down by role, city and industry."
        actions={<>
          <Badge tone="outline">Updated 13 Dec 2026, 06:00 IST</Badge>
          <button className="btn" onClick={() => toast('Health report for week ending 13 Dec exported as CSV')}><Download />Export</button>
        </>}
      />

      <div className="adm-filters" role="group" aria-label="Filters">
        <Segmented value={role} onChange={setRole} options={[
          { value: 'all', label: 'All roles' }, { value: 'candidate', label: 'Candidates' }, { value: 'org', label: 'Organizations' },
        ]} />
        <select className="select" value={city} onChange={e => setCity(e.target.value)} aria-label="City">
          <option>All cities</option>
          {CITIES.map(c => <option key={c.city}>{c.city}</option>)}
        </select>
        <select className="select" value={industry} onChange={e => setIndustry(e.target.value)} aria-label="Industry">
          {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
        </select>
        <div className="grow" />
        <Segmented value={period} onChange={setPeriod} options={[{ value: '4w', label: '4 weeks' }, { value: '8w', label: '8 weeks' }]} />
      </div>

      {missed.length > 0 && (
        <div className="mb-16">
          <AIExplain>
            {missed.length} of {kpis.length} KPIs are below target{city !== 'All cities' ? ` in ${city}` : ''}: {missed.map(m => m.label.toLowerCase()).join(', ')}.
            {' '}{missed.some(m => m.id === 'verified') ? 'Verified profiles lag because 41% of new WhatsApp sign-ups skip the skill test; a 10-minute test prompt after the first match should close the gap.' : 'The largest driver is Delhi NCR, where 3 high-volume employers answer late.'}
          </AIExplain>
        </div>
      )}

      <div className="grid g-4 mb-16">
        {kpis.map(k => (
          <KpiCard key={k.id} label={k.label} objective={k.objective} target={k.target} met={k.met} trend={k.trend} lowerIsBetter={k.lowerIsBetter}
            value={<>{k.fmt ? k.fmt(k.value) : Math.round(k.value * 10) / 10}<span style={{ fontSize: 15, fontWeight: 600, color: 'var(--muted-2)' }}>{k.unit}</span></>} />
        ))}
      </div>

      <SkillSummary />

      <div className="grid g-main-wide mb-16">
        <Card title="Liquidity by launch city" actions={<span className="xs muted">Jobs · candidates · shortlist ≤ 48 h · ghosting</span>}>
          <div className="adm-city xs muted strong" style={{ paddingTop: 0 }}>
            <span>City</span><span>Shortlist ready within 48 h</span><span className="right">Apps/job</span><span className="right">Ghosting</span>
          </div>
          {CITIES.map(c => (
            <div key={c.city} className="adm-city" style={city === c.city ? { background: 'var(--role-soft)', borderRadius: 8, paddingLeft: 8, paddingRight: 8 } : undefined}>
              <div>
                <div className="strong">{c.city}</div>
                <div className="xs muted">{compact(c.jobs)} jobs · {compact(c.candidates)} candidates</div>
              </div>
              <div className="row" style={{ gap: 10 }}>
                <div className="grow"><Progress value={c.shortlist48} color={c.shortlist48 >= 80 ? '#15803d' : c.shortlist48 >= 75 ? '#4f46e5' : '#b45309'} /></div>
                <span className="small strong num" style={{ width: 36 }}>{c.shortlist48}%</span>
              </div>
              <span className="right num">{c.appsPerJob}</span>
              <span className="right num" style={{ color: c.ghosting > 5 ? 'var(--bad)' : 'var(--ok)', fontWeight: 600 }}>{c.ghosting}%</span>
            </div>
          ))}
          <div className="mt-12">
            <AIExplain>{worstCity.city} has the highest ghosting at {worstCity.ghosting}% because 3 high-volume employers update fewer than half their applications by day 7; their ranking penalty starts on day 14.</AIExplain>
          </div>
        </Card>

        <Card title="Liquidity by job family" actions={<Badge tone="outline">Launch families · A-01</Badge>}>
          <HBars data={FAMILIES.map(f => ({ label: f.family, value: f.liquidity, color: f.color, note: `${f.liquidity} · ${compact(f.jobs)} jobs` }))} max={100} />
          <p className="xs muted mt-12">Liquidity index = share of jobs with 5 shortlist-ready candidates in 48 hours, weighted by applications answered.</p>
          <div className="divider" />
          <div className="grid g-3" style={{ gap: 10 }}>
            <div><div className="xs muted row gap-4"><Users width={13} height={13} />Candidates</div><div className="bold num">8,42,310</div><div className="xs muted">of 10,00,000</div></div>
            <div><div className="xs muted row gap-4"><Handshake width={13} height={13} />Partners</div><div className="bold num">318</div><div className="xs muted">of 500</div></div>
            <div><div className="xs muted row gap-4"><GraduationCap width={13} height={13} />Institutions</div><div className="bold num">204</div><div className="xs muted">of 300</div></div>
          </div>
        </Card>
      </div>

      <div className="grid g-main-wide">
        <Card title={<span className="row"><TriangleAlert width={16} color="var(--warn)" />SLA breaches</span>} pad={false}
          actions={<Link to="/app/admin/verification" className="btn btn-sm">Open queues<ArrowRight /></Link>}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Queue</th><th>SLA</th><th className="right">Breaches</th><th>Oldest</th><th>Owner</th></tr></thead>
              <tbody>
                {SLA_BREACHES.map(s => (
                  <tr key={s.queue}>
                    <td className="strong" style={{ fontWeight: 500 }}>{s.queue}</td>
                    <td className="muted small">{s.sla}</td>
                    <td className="right">{s.breaches ? <Badge tone="bad">{s.breaches}</Badge> : <Badge tone="ok">0</Badge>}</td>
                    <td className="num small">{s.oldest}</td>
                    <td className="small muted">{s.owner}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title={<span className="row"><IndianRupee width={16} />Revenue</span>} actions={<Badge tone="ok">NRR {REVENUE.nrr}%</Badge>}>
          <div className="row between">
            <div>
              <div className="xs muted">Monthly recurring revenue</div>
              <div className="bold num" style={{ fontSize: 24 }}>{inr(REVENUE.mrr)}</div>
              <div className="xs"><span className="up">+6.1%</span> <span className="muted">vs last month</span></div>
            </div>
            <Sparkline data={REVENUE.mrrTrend} color="#475569" width={130} height={44} />
          </div>
          <div className="mt-16">
            <div className="row between small mb-8"><span className="muted row gap-4"><Building2 width={13} height={13} />Paying organizations</span><span className="strong num">{REVENUE.paying.toLocaleString('en-IN')} / {REVENUE.payingTarget.toLocaleString('en-IN')}</span></div>
            <Progress value={(REVENUE.paying / REVENUE.payingTarget) * 100} />
          </div>
          <div className="divider" />
          <Donut data={REVENUE.mix} size={104} stroke={14} center={<><span className="bold">5</span><span className="xs muted">streams</span></>} />
          <p className="xs muted mt-12">Candidates never pay to apply or be seen (BR-01). Candidate Pro is coaching only and is not shown in visibility revenue.</p>
        </Card>
      </div>
    </>
  )
}
