import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Globe, Plus, Search, Sparkles, TriangleAlert } from 'lucide-react'
import { Badge, Card, PageHeader, Segmented } from '../../components/ui'
import { useStore } from '../../store'
import { JobStatus, ORG_JOBS, OrgJob } from './data'
import { useOrg } from './state'

const TONE: Record<JobStatus, 'ok' | 'neutral' | 'warn' | 'bad'> = { Live: 'ok', Draft: 'neutral', Paused: 'warn', Closed: 'bad' }

export default function OrgJobs() {
  const nav = useNavigate()
  const { jobs } = useStore()
  const { drafts } = useOrg()
  const [filter, setFilter] = useState<'all' | JobStatus>('all')
  const [q, setQ] = useState('')

  const all: OrgJob[] = useMemo(() => {
    const published = jobs.filter(j => j.isNew && j.companyId === 'kestrel').map<OrgJob>(j => ({
      id: j.id, title: j.title, dept: 'Engineering', city: j.city, mode: j.workMode, salaryMin: j.salaryMin, salaryMax: j.salaryMax,
      status: drafts.includes(j.id) ? 'Draft' : 'Live', applicants: 0, shortlisted: 0, interviews: 0, seats: 1, daysLive: 0,
      manager: 'Rohit Kapoor', recruiter: 'Anita Desai', atRisk: 0, newToday: 0,
    }))
    return [...published, ...ORG_JOBS]
  }, [jobs, drafts])

  const shown = all.filter(j => (filter === 'all' || j.status === filter) && j.title.toLowerCase().includes(q.toLowerCase()))
  const count = (s: JobStatus) => all.filter(j => j.status === s).length

  return (
    <>
      <PageHeader title="Jobs" subtitle="Every job shows a salary range, a verified-employer badge and your Responsiveness Score to candidates."
        actions={<Link to="/app/org/jobs/new" className="btn btn-primary"><Sparkles />New job with AI</Link>} />

      <div className="row between wrap mb-16">
        <Segmented value={filter} onChange={setFilter} options={[
          { value: 'all', label: `All · ${all.length}` },
          { value: 'Live', label: `Live · ${count('Live')}` },
          { value: 'Paused', label: `Paused · ${count('Paused')}` },
          { value: 'Draft', label: `Drafts · ${count('Draft')}` },
        ]} />
        <div className="input-wrap" style={{ width: 280 }}>
          <Search />
          <input className="input" placeholder="Filter jobs" value={q} onChange={e => setQ(e.target.value)} aria-label="Filter jobs" />
        </div>
      </div>

      <Card pad={false} foot={<span className="xs muted">Showing {shown.length} of {all.length} jobs in this demo · Kestrel has 60 open roles. Jobs expire after 30 days unless you confirm they are still open (BR-04).</span>}>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Job</th><th>Status</th><th>Salary</th><th>Applicants</th><th>Shortlisted</th><th>Interviews</th><th>Near limit</th><th>Channels</th><th>Expires</th></tr></thead>
            <tbody>
              {shown.map(j => (
                <tr key={j.id} className="clickable" onClick={() => nav(`/app/org/shortlist?job=${j.id}`)}>
                  <td>
                    <div className="row gap-4"><span className="strong">{j.title}</span>{j.daysLive === 0 && j.status === 'Live' && <Badge tone="role">New</Badge>}</div>
                    <div className="xs muted">{j.dept} · {j.city} · {j.mode} · {j.recruiter}</div>
                  </td>
                  <td><Badge tone={TONE[j.status]}>{j.status}</Badge></td>
                  <td className="num nowrap">₹{j.salaryMin}–{j.salaryMax} LPA</td>
                  <td className="num">{j.applicants.toLocaleString('en-IN')}</td>
                  <td className="num">{j.shortlisted}</td>
                  <td className="num">{j.interviews}</td>
                  <td>{j.atRisk ? <Badge tone="warn" icon={<TriangleAlert />}>{j.atRisk}</Badge> : <span className="faint">—</span>}</td>
                  <td>{j.status === 'Live' ? <span className="row gap-4 xs muted"><Globe width={13} height={13} />3 live</span> : <span className="faint">—</span>}</td>
                  <td className="xs muted nowrap">{j.status === 'Live' ? `in ${30 - j.daysLive} days` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      {shown.length === 0 && <div className="empty"><p>No jobs match. <Link to="/app/org/jobs/new" className="strong" style={{ color: 'var(--role)' }}><Plus width={13} height={13} style={{ display: 'inline' }} /> Create one</Link></p></div>}
    </>
  )
}
