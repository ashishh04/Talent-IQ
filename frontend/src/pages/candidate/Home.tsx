import { useNavigate } from 'react-router-dom'
import { ArrowRight, BadgeCheck, CalendarClock, EyeOff, FileCheck2, Sparkles, Zap } from 'lucide-react'
import { AIExplain, Card, GuaranteeClock, Progress, ReleaseTag } from '../../components/ui'
import { companyById } from '../../data/jobs'
import { PRIYA } from '../../data/persona'
import Logo from '../../components/Logo'
import { useStore } from '../../store'
import { JobRow, Section } from './shared'

export default function Home() {
  const nav = useNavigate()
  const { jobs, applications, priorityLeft } = useStore()
  const top = [...jobs].sort((a, b) => b.match - a.match).slice(0, 4)
  const open = applications.filter(a => a.status !== 'Closed' && a.status !== 'Hired')
  const answered = applications.filter(a => a.history.length > 1).length

  const actions = [
    { icon: CalendarClock, t: 'Prepare for Orbitly, Tue 11:00', d: 'Run a 15-minute mock interview on React state and payments edge cases.', to: 'copilot' },
    { icon: BadgeCheck, t: 'Verify SQL in 15 minutes', d: 'It appears in 4 of your top 10 matches. Lifts Quanta from 78 to about 86.', to: 'passport' },
    { icon: Zap, t: `Use a Priority Apply (${priorityLeft} left)`, d: 'Kestrel Software\'s Associate Frontend role is a 91 match, posted yesterday.', to: 'jobs' },
    { icon: FileCheck2, t: 'Quanta viewed your application', d: '3 days left on its Response Guarantee. No action needed.', to: 'applications' },
    { icon: EyeOff, t: 'Turn on Open-to-Offers', d: 'Let verified employers pitch you anonymously, with salary.', to: 'offers', r: 'R2' as const },
  ]

  return (
    <>
      <div className="cd-hero mb-16">
        <div className="row between wrap gap-16" style={{ position: 'relative', zIndex: 1 }}>
          <div>
            <div className="xs" style={{ letterSpacing: '.1em', fontWeight: 700, color: '#a5b4fc' }}>GOOD MORNING</div>
            <h1 className="mt-4">Hi Priya, 3 new matches since yesterday.</h1>
            <p className="mt-4" style={{ color: '#c7d2fe' }}>{PRIYA.headline} · {PRIYA.college}</p>
          </div>
          <div className="row gap-12 wrap">
            <div className="glass"><div className="xs">Profile strength</div><div className="v">{PRIYA.profileStrength}%</div></div>
            <div className="glass"><div className="xs">Open applications</div><div className="v">{open.length}</div></div>
            <div className="glass"><div className="xs">Answered so far</div><div className="v">{answered}/{applications.length}</div></div>
            <div className="glass"><div className="xs">Priority left</div><div className="v">{priorityLeft}/3</div></div>
          </div>
        </div>
      </div>

      <div className="grid g-main">
        <div style={{ minWidth: 0 }}>
          <h2 className="section-title mb-12">Next best actions</h2>
          <div className="grid g-2" style={{ gap: 10 }}>
            {actions.map(a => (
              <button key={a.t} className="nba" onClick={() => nav(a.to)}>
                <span className="ico"><a.icon /></span>
                <span className="grow"><h4 className="row gap-8">{a.t}{a.r && <ReleaseTag r={a.r} />}</h4><p>{a.d}</p></span>
              </button>
            ))}
          </div>

          <Section title="Top matches for you" action={<button className="btn btn-sm btn-ghost" onClick={() => nav('jobs')}>See all {jobs.length} <ArrowRight /></button>}>
            <div className="col" style={{ gap: 10 }}>
              {top.map(j => <JobRow key={j.id} job={j} onClick={() => nav(`jobs?id=${j.id}`)} />)}
            </div>
          </Section>
        </div>

        <div className="col gap-16">
          <Card title="Response Guarantee" actions={<button className="btn btn-sm btn-ghost" onClick={() => nav('applications')}>Tracker</button>}>
            <div className="col" style={{ gap: 12 }}>
              {applications.slice(0, 4).map(a => {
                const job = jobs.find(j => j.id === a.jobId)!
                const c = companyById(job.companyId)
                return (
                  <div key={a.id} className="row gap-12">
                    {a.status === 'Closed' ? <span className="badge">Closed</span> : <GuaranteeClock day={a.day} size={40} />}
                    <div className="grow" style={{ minWidth: 0 }}>
                      <div className="small strong truncate">{c.name}</div>
                      <div className="xs muted truncate">{a.status} · {a.history[a.history.length - 1].note}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          <Card title="Talent Passport">
            <div className="row between small mb-8"><span className="muted">Verified items</span><span className="strong">5 of 8 skills</span></div>
            <Progress value={62} />
            <div className="xs muted mt-8">62% verified. Verified skills carry more weight in employer shortlists.</div>
            <div className="mt-12"><AIExplain>Verifying SQL next raises 4 of your top 10 match scores, because each of those jobs lists SQL.</AIExplain></div>
            <button className="btn btn-soft btn-block mt-12" onClick={() => nav('passport')}><Sparkles />Open Passport</button>
          </Card>

          <Card>
            <div className="row gap-8"><Logo size={22} product="skill" /><span className="small strong">Freelance on the side?</span></div>
            <div className="xs muted mt-8">Your verified React and UI design skills carry over to SkillIQ, where creators nearby look for collaborators. Same account, same Passport.</div>
            <button className="btn btn-sm btn-block mt-12" onClick={() => nav('/skilliq')}>See SkillIQ <ArrowRight /></button>
          </Card>
        </div>
      </div>
    </>
  )
}
