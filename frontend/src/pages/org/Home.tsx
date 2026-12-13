import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Briefcase, CalendarClock, ClipboardCheck, Clock, Gauge, Plus, ShieldCheck, Timer, TriangleAlert, Trophy, Users, WandSparkles } from 'lucide-react'
import { AIExplain, Badge, Card, Funnel, GuaranteeClock, PageHeader, Sparkline, Stat, VerifiedEmployer } from '../../components/ui'
import { useStore } from '../../store'
import { FUNNEL_90D, KESTREL, ORG_JOBS, RESPONSIVENESS_TREND } from './data'
import { useOrg } from './state'

export default function OrgHome() {
  const nav = useNavigate()
  const { rgApps } = useOrg()
  const { applications } = useStore()
  const late = rgApps.filter(a => a.day >= 10 && a.status !== 'Closed' && a.status !== 'Shortlisted' && a.status !== 'Interview')
  const priyaApplied = applications.some(a => a.jobId === 'j-kes-fe')
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const actions = [
    { icon: <Timer />, t: `${late.length} applications near the 14-day limit`, s: 'Update or close with a reason before they auto-close and lower your score.', to: 'responses' },
    { icon: <Users />, t: `Review ${priyaApplied ? 13 : 12} new AI-ranked candidates`, s: 'Backend Engineer II and Associate Frontend Engineer, ranked with reasons.', to: 'shortlist' },
    { icon: <ClipboardCheck />, t: '1 scorecard overdue in the Hiring Room', s: 'Rohit Kapoor · Arjun Mehta · hiring manager round.', to: 'hiring-room' },
    { icon: <TriangleAlert />, t: 'Joining risk is High for Rohan Kulkarni', s: 'Offer-to-Join Shield suggests a manager call and 3 backups.', to: 'offers' },
    { icon: <WandSparkles />, t: 'Draft a verified job in 30 seconds', s: 'From a title or a 2-line brief, with salary range and bias check.', to: 'jobs/new' },
  ]

  const attention = ORG_JOBS.filter(j => j.status === 'Live').sort((a, b) => b.atRisk - a.atRisk).slice(0, 5)

  return (
    <>
      <PageHeader
        eyebrow={<span className="row gap-4">Kestrel Software · {KESTREL.city} · {KESTREL.openRoles} open roles</span>}
        title={`${greet}, Anita`}
        subtitle="Your next best actions are ranked by impact on time to hire and on the promise every candidate gets: an answer within 14 days."
        actions={<><VerifiedEmployer /><Link to="jobs/new" className="btn btn-primary"><Plus />New job</Link></>}
      />

      <div className="grid mb-16" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
        {actions.map(a => (
          <button key={a.t} className="nba" onClick={() => nav(a.to)}>
            <span className="ico">{a.icon}</span>
            <span><h4>{a.t}</h4><p>{a.s}</p></span>
          </button>
        ))}
      </div>

      <div className="grid g-4 mb-16">
        <Stat icon={<Clock />} label="Time to shortlist (median)" value="31 h" delta="−17 h" hint="target ≤ 48 h" />
        <div className="card stat">
          <div className="k"><Gauge />Responsiveness Score</div>
          <div className="row between">
            <div className="v">{KESTREL.responsiveness}%</div>
            <Sparkline data={RESPONSIVENESS_TREND} color="#0e7490" width={96} height={34} />
          </div>
          <div className="d"><span className="up">+8 pts</span> · in 90 days · ranks your jobs higher</div>
        </div>
        <Stat icon={<Trophy />} label="Offer-to-join rate" value="88%" delta="+6 pts" hint="target ≥ 85%" />
        <Stat icon={<Briefcase />} label="Open jobs" value={KESTREL.openRoles} hint="142 seats · 7 jobs need attention" />
      </div>

      <div className="grid g-main-wide">
        <div className="col gap-16">
          <Card title="Hiring funnel · last 90 days" actions={<Link to="analytics" className="btn btn-ghost btn-sm">Analytics<ArrowRight /></Link>}>
            <Funnel stages={FUNNEL_90D} color="#0e7490" />
            <div className="mt-16">
              <AIExplain>Shortlist-to-interview is 43%, above the 40% target, because 71% of shortlisted candidates now carry at least one verified skill.</AIExplain>
            </div>
          </Card>

          <Card title="Jobs needing attention" pad={false} actions={<Link to="jobs" className="btn btn-ghost btn-sm">All jobs<ArrowRight /></Link>}>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Job</th><th>Applicants</th><th>New today</th><th>Near 14-day limit</th><th>Seats</th></tr></thead>
                <tbody>
                  {attention.map(j => (
                    <tr key={j.id} className="clickable" onClick={() => nav(`shortlist?job=${j.id}`)}>
                      <td><div className="strong">{j.title}</div><div className="xs muted">{j.city} · {j.mode} · ₹{j.salaryMin}–{j.salaryMax} LPA</div></td>
                      <td className="num">{j.applicants.toLocaleString('en-IN')}</td>
                      <td className="num">{j.id === 'j-kes-fe' && priyaApplied ? j.newToday + 1 : j.newToday}</td>
                      <td>{j.atRisk ? <Badge tone="warn" icon={<TriangleAlert />}>{j.atRisk} applications</Badge> : <Badge tone="ok">On track</Badge>}</td>
                      <td className="num">{j.seats}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="col gap-16">
          <Card title="Response Guarantee alerts" actions={<Link to="responses" className="btn btn-soft btn-sm">Resolve</Link>}>
            <p className="small muted mb-12">Applications at day 10 or later with no status change. Each closes automatically on day 14 with a reason (BR-03).</p>
            <div className="list">
              {late.slice(0, 5).map(a => (
                <div key={a.id} className="list-item">
                  <GuaranteeClock day={a.day} size={38} />
                  <div className="grow">
                    <div className="small strong">{a.name}</div>
                    <div className="xs muted truncate">{a.job} · {a.status}</div>
                  </div>
                  <Badge tone={14 - a.day <= 2 ? 'bad' : 'warn'}>Day {a.day}</Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Upcoming interviews">
            <div className="list">
              {[
                { who: 'Sneha Kulkarni', what: 'System design · Imran Qureshi', when: 'Mon 14 Dec, 11:00' },
                { who: 'Karthik Iyer', what: 'Coding · Lakshmi Menon', when: 'Tue 15 Dec, 15:30' },
                { who: 'Ishita Bose', what: 'Recruiter screen · Kabir Shah', when: 'Tue 15 Dec, 17:00' },
              ].map(i => (
                <div key={i.who} className="list-item">
                  <span className="logo-tile" style={{ width: 34, height: 34, background: 'var(--role-soft)', color: 'var(--role)' }}><CalendarClock width={16} height={16} /></span>
                  <div className="grow">
                    <div className="small strong">{i.who}</div>
                    <div className="xs muted">{i.what}</div>
                  </div>
                  <span className="xs muted nowrap">{i.when}</span>
                </div>
              ))}
            </div>
          </Card>

          <div className="callout callout-ok">
            <ShieldCheck />
            <div><b>Verified employer.</b> GST {KESTREL.gst} and work-email domain kestrelsoftware.in confirmed. Your verified badge shows on all 60 jobs.</div>
          </div>
        </div>
      </div>
    </>
  )
}
