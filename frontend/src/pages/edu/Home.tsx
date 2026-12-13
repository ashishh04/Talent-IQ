import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Award, Building2, CalendarDays, Flame, IndianRupee, Inbox, TrendingUp, UserCheck } from 'lucide-react'
import { AIExplain, Badge, BarChart, Card, HBars, LogoTile, PageHeader, Progress, Stat } from '../../components/ui'
import { companyById } from '../../data/jobs'
import { BATCH_2027, INSTITUTION, PENDING_SIGN, PROGRAM_SIZE, PROGRAMS } from './data'
import { useEdu } from './state'

const PLACED_BY_PROGRAM = { 'B.Tech CSE': 92, 'B.Tech IT': 51, 'B.Tech E&TC': 28, 'B.Tech Mechanical': 21, 'B.Tech Civil': 6, MCA: 16 }

export default function EduHome() {
  const nav = useNavigate()
  const { drives, requests, students } = useEdu()
  const upcoming = drives.filter(d => d.status !== 'Completed')
  const pendingLinks = students.filter(s => s.link !== 'linked').length + 37
  const guardianPending = students.filter(s => s.guardian === 'pending').length

  const actions = [
    requests.length > 0 && { icon: <Inbox />, t: `${requests.length} drive requests from employers`, s: `${companyById(requests[0].companyId).name} wants ${requests[0].seats} seats for ${requests[0].role}.`, to: 'drives?tab=requests' },
    { icon: <Award />, t: `Sign ${PENDING_SIGN[0].count} Semester 7 marksheets`, s: 'Exam Cell approved results on 11 Dec. Students see them on their Talent Passport within minutes.', to: 'credentials' },
    { icon: <Flame />, t: '142 final-year students below readiness 60', s: 'SQL is the largest gap. Assign the 12-hour SQL course to the cohort in one step.', to: 'readiness' },
    { icon: <CalendarDays />, t: 'Orbitly HR round on 16 Dec', s: '38 students advanced. Confirm slots so reminders go out 24 h and 1 h before.', to: 'drives' },
    { icon: <UserCheck />, t: `${pendingLinks} students yet to link their account`, s: `${guardianPending} of them are under 18 and need guardian consent first.`, to: 'students' },
  ].filter(Boolean) as { icon: ReactNode; t: string; s: string; to: string }[]

  const readyPct = Math.round(((BATCH_2027.finalYear - 142) / BATCH_2027.finalYear) * 100)

  return (
    <>
      <PageHeader
        eyebrow={`${INSTITUTION.name} · AISHE ${INSTITUTION.aishe}`}
        title="Good morning, Dr. Rao"
        subtitle="Placement season 2026–27 at a glance: drives, readiness and outcomes, without spreadsheets."
        actions={<>
          <Link to="/app/edu/reports" className="btn">Export NIRF report</Link>
          <Link to="/app/edu/drives?new=1" className="btn btn-primary"><CalendarDays />Create drive</Link>
        </>}
      />

      <div className="grid g-4 mb-16">
        <Stat icon={<TrendingUp />} label="Placement rate 2025–26" value="76.6%" delta="+4.2 pts" hint="412 of 538 eligible" />
        <Stat icon={<IndianRupee />} label="Median offer 2025–26" value="₹6.8 LPA" delta="+11%" hint="Highest ₹21 LPA" />
        <Stat icon={<Building2 />} label="Employers engaged this season" value="64" delta="+18" hint="vs last season · 22 new via Talent-IQ" />
        <Stat icon={<Flame />} label="Batch 2027 placement-ready" value={`${readyPct}%`} hint="Readiness score ≥ 60" />
      </div>

      <div className="grid g-main">
        <div className="col gap-16">
          <Card title="Next best actions" actions={<span className="xs muted">Ranked by impact</span>}>
            <div className="col" style={{ gap: 10 }}>
              {actions.slice(0, 5).map(a => (
                <button key={a.t} className="nba" onClick={() => nav(`/app/edu/${a.to}`)}>
                  <span className="ico">{a.icon}</span>
                  <span className="grow"><h4>{a.t}</h4><p>{a.s}</p></span>
                  <ArrowRight width={16} color="#94a3b8" />
                </button>
              ))}
            </div>
          </Card>

          <Card title="Batch 2027 · live placement progress" actions={<Badge tone="ok">Updates live</Badge>}>
            <div className="row between mb-8">
              <span className="small"><b className="num">{BATCH_2027.placed}</b> of {BATCH_2027.eligible} eligible students placed · {BATCH_2027.offers} offers</span>
              <span className="small muted">Median so far ₹{BATCH_2027.median} LPA · highest ₹{BATCH_2027.highest} LPA</span>
            </div>
            <Progress value={(BATCH_2027.placed / BATCH_2027.eligible) * 100} />
            <div className="grid g-2 mt-24" style={{ gap: 24 }}>
              <div>
                <div className="section-title mb-12">Placed by program</div>
                <HBars data={PROGRAMS.map(p => ({ label: p, value: PLACED_BY_PROGRAM[p], note: `${PLACED_BY_PROGRAM[p]} / ${PROGRAM_SIZE[p]}` }))} color="#15803d" max={180} />
              </div>
              <div>
                <div className="section-title mb-12">Offers by month</div>
                <BarChart data={[{ label: 'Aug', value: 18 }, { label: 'Sep', value: 41 }, { label: 'Oct', value: 63 }, { label: 'Nov', value: 74 }, { label: 'Dec', value: 45 }]} color="#15803d" height={190} highlightLast />
              </div>
            </div>
            <div className="mt-16">
              <AIExplain>Batch 2027 is 6 points ahead of last year at this date, mainly because 22 employers found the campus through Talent-IQ and requested drives directly.</AIExplain>
            </div>
          </Card>
        </div>

        <div className="col gap-16">
          <Card title="Upcoming drives" actions={<Link to="/app/edu/drives" className="btn btn-sm btn-ghost">All drives</Link>}>
            <div className="list">
              {upcoming.map(d => {
                const c = d.companyId ? companyById(d.companyId) : null
                return (
                  <div key={d.id} className="list-item">
                    {c ? <LogoTile name={c.name} color={c.color} size={34} /> : <LogoTile name="Pooled Drive" color="#15803d" size={34} />}
                    <div className="grow" style={{ minWidth: 0 }}>
                      <div className="small strong truncate">{d.title}</div>
                      <div className="xs muted truncate">{d.role} · {d.dates}</div>
                    </div>
                    <Badge tone={d.status === 'In progress' ? 'role' : d.status === 'Registration open' ? 'info' : 'neutral'}>{d.status}</Badge>
                  </div>
                )
              })}
            </div>
          </Card>
          <Card title="Credentials to sign">
            <div className="list">
              {PENDING_SIGN.map(p => (
                <div key={p.title} className="list-item">
                  <Award width={18} color="#15803d" />
                  <div className="grow"><div className="small strong">{p.title}</div><div className="xs muted">{p.note}</div></div>
                  <span className="badge badge-role">{p.count}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
