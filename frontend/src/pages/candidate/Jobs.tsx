import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Bookmark, Briefcase, Building2, CircleCheck, CircleDot, Flag, GraduationCap, Mic, Search, ShieldCheck, Sparkles, Timer, X, Zap,
} from 'lucide-react'
import { AIExplain, Badge, Card, EmptyState, LogoTile, MatchRing, Modal, PageHeader, Segmented } from '../../components/ui'
import { companyById } from '../../data/jobs'
import { daysAgo } from '../../data/format'
import type { Job } from '../../data/types'
import { useStore } from '../../store'
import { ApplyModal, JobRow, SalaryBadge } from './shared'

/** Plain-words search (USR-07): turns a sentence into filters. */
interface Filters { city?: string; mode?: string; skill?: string; minLpa?: number; type?: string; family?: string }

const CITIES = ['Pune', 'Bengaluru', 'Hyderabad', 'Delhi NCR', 'Remote']
const SKILLS = ['React', 'JavaScript', 'TypeScript', 'Python', 'SQL', 'Node.js', 'Java', 'CSS']

function parse(q: string): Filters {
  const s = q.toLowerCase()
  const f: Filters = {}
  const city = CITIES.find(c => s.includes(c.toLowerCase().split(' ')[0]) || (c === 'Bengaluru' && s.includes('bangalore')) || (c === 'Delhi NCR' && /delhi|noida|gurgaon|gurugram/.test(s)))
  if (city && city !== 'Remote') f.city = city
  if (/remote|work from home|wfh/.test(s)) f.mode = 'Remote'
  else if (/hybrid/.test(s)) f.mode = 'Hybrid'
  else if (/on-?site|office/.test(s)) f.mode = 'On-site'
  const skill = SKILLS.find(k => s.includes(k.toLowerCase().replace('.js', '')))
  if (skill) f.skill = skill
  const m = s.match(/(?:above|over|more than|at least|min(?:imum)?|>=?|\+)\s*₹?\s*(\d+(?:\.\d+)?)\s*(?:lpa|lakh|l\b)?/) || s.match(/(\d+(?:\.\d+)?)\s*\+?\s*(?:lpa|lakh)/)
  if (m) f.minLpa = parseFloat(m[1])
  if (/intern/.test(s)) f.type = 'Internship'
  if (/data|analyst/.test(s)) f.family = 'Data'
  if (/sales/.test(s)) f.family = 'Sales'
  return f
}

function matches(j: Job, f: Filters) {
  if (f.city && j.city !== f.city) return false
  if (f.mode === 'Remote' && j.workMode !== 'Remote') return false
  if (f.mode && f.mode !== 'Remote' && j.workMode !== f.mode) return false
  if (f.skill && !j.skills.some(s => s.toLowerCase().startsWith(f.skill!.toLowerCase().replace('.js', '')))) return false
  if (f.minLpa && j.salaryMax < f.minLpa) return false
  if (f.type && j.type !== f.type) return false
  if (f.family && j.family !== f.family) return false
  return true
}

const EXAMPLES = ['React jobs in Pune above 8 LPA', 'remote data analyst', 'internships in Hyderabad', 'hybrid jobs above 12 lakh']

export default function Jobs() {
  const [params, setParams] = useSearchParams()
  const { jobs, applications, toast } = useStore()
  const [q, setQ] = useState(params.get('q') ?? '')
  const [filters, setFilters] = useState<Filters>(() => parse(params.get('q') ?? ''))
  const [sort, setSort] = useState<'match' | 'new' | 'pay'>('match')
  const [selId, setSelId] = useState<string | null>(params.get('id'))
  const [applyOpen, setApplyOpen] = useState(false)
  const [reportOpen, setReportOpen] = useState(false)
  const [listening, setListening] = useState(false)

  useEffect(() => {
    const pq = params.get('q')
    if (pq !== null) { setQ(pq); setFilters(parse(pq)) }
    const id = params.get('id')
    if (id) setSelId(id)
  }, [params])

  const list = useMemo(() => {
    const l = jobs.filter(j => matches(j, filters))
    return [...l].sort((a, b) => sort === 'match' ? b.match - a.match : sort === 'new' ? a.postedDaysAgo - b.postedDaysAgo : b.salaryMax - a.salaryMax)
  }, [jobs, filters, sort])

  const sel = list.find(j => j.id === selId) ?? list[0]
  const applied = sel && applications.find(a => a.jobId === sel.id)

  const run = (text: string) => { setQ(text); setFilters(parse(text)); setParams(text ? { q: text } : {}) }
  const chips = Object.entries(filters).filter(([, v]) => v !== undefined) as [keyof Filters, string | number][]
  const chipLabel = (k: keyof Filters, v: string | number) => k === 'minLpa' ? `≥ ₹${v} LPA` : k === 'mode' ? `${v}` : String(v)

  const voice = () => {
    setListening(true)
    setTimeout(() => { setListening(false); run('remote React jobs above 10 LPA') }, 1600)
  }

  return (
    <>
      <PageHeader title="Jobs for you" subtitle="Ranked by Explainable Match Score. Every job shows a salary range, a verified employer and how fast it responds." />

      <form className="cd-nl" onSubmit={e => { e.preventDefault(); run(q) }}>
        <Search />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search in plain words, e.g. “remote React jobs in Pune above 12 LPA”" aria-label="Search jobs" />
        <button type="button" className={'btn btn-icon' + (listening ? ' btn-primary' : '')} onClick={voice} aria-label="Search by voice" title="Search by voice">
          <Mic className={listening ? 'pulse' : ''} />
        </button>
        <button className="btn btn-primary">Search</button>
      </form>

      <div className="row wrap gap-8 mt-12">
        {chips.length > 0 ? (
          <>
            <span className="xs muted row gap-4"><Sparkles width={13} color="var(--role)" />Understood as</span>
            {chips.map(([k, v]) => (
              <button key={k} className="chip on" onClick={() => setFilters(f => ({ ...f, [k]: undefined }))}>
                {chipLabel(k, v)}<X className="x" />
              </button>
            ))}
            <button className="btn btn-ghost btn-sm" onClick={() => run('')}>Clear</button>
          </>
        ) : (
          <>
            <span className="xs muted">Try</span>
            {EXAMPLES.map(e => <button key={e} className="chip" onClick={() => run(e)}>{e}</button>)}
          </>
        )}
        <div className="grow" />
        <Segmented value={sort} onChange={setSort} options={[{ value: 'match', label: 'Best match' }, { value: 'new', label: 'Newest' }, { value: 'pay', label: 'Highest pay' }]} />
      </div>

      <div className="small muted mt-16 mb-12">{list.length} job{list.length === 1 ? '' : 's'} · all from verified employers</div>

      {list.length === 0 ? (
        <Card><EmptyState icon={<Briefcase />} title="No jobs match all of those filters" action={<button className="btn" onClick={() => run('')}>Clear filters</button>}>Remove a filter, or turn on Open-to-Offers so employers can find you.</EmptyState></Card>
      ) : (
        <div className="cd-split">
          <div className="col" style={{ gap: 10 }}>
            {list.map(j => <JobRow key={j.id} job={j} selected={sel?.id === j.id} onClick={() => setSelId(j.id)} />)}
          </div>
          {sel && <Detail job={sel} applied={!!applied} onApply={() => setApplyOpen(true)} onReport={() => setReportOpen(true)} />}
        </div>
      )}

      {sel && <ApplyModal job={sel} open={applyOpen} onClose={() => setApplyOpen(false)} />}
      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report this job" subtitle="Trust and Safety reviews every report within 4 hours."
        footer={<><button className="btn" onClick={() => setReportOpen(false)}>Cancel</button><button className="btn btn-danger" onClick={() => { setReportOpen(false); toast('Report sent. We\'ll update you within 4 hours.') }}><Flag />Send report</button></>}>
        <div className="col" style={{ gap: 8 }}>
          {['Asked me to pay money', 'Fake company or recruiter', 'Salary or role is misleading', 'Discriminatory content', 'Something else'].map((r, i) => (
            <label key={r} className="check"><input type="radio" name="rep" defaultChecked={i === 0} />{r}</label>
          ))}
        </div>
      </Modal>
    </>
  )
}

function Detail({ job, applied, onApply, onReport }: { job: Job; applied: boolean; onApply: () => void; onReport: () => void }) {
  const c = companyById(job.companyId)
  const { toggleSave, savedJobIds } = useStore()
  return (
    <div className="card cd-detail rise" key={job.id}>
      <div style={{ padding: 22 }}>
        <div className="row between" style={{ alignItems: 'flex-start' }}>
          <div className="row gap-12">
            <LogoTile name={c.name} color={c.color} size={52} />
            <div>
              <h2 style={{ fontSize: 19 }}>{job.title}</h2>
              <div className="muted small">{c.name} · {c.industry} · {c.size}</div>
            </div>
          </div>
          <MatchRing score={job.match} size={72} stroke={7} />
        </div>
        <div className="row wrap gap-4 mt-12">
          <SalaryBadge job={job} />
          <Badge icon={<Building2 />}>{job.city} · {job.workMode}</Badge>
          <Badge icon={<Briefcase />}>{job.type} · {job.experience}</Badge>
          <Badge tone="ok" icon={<ShieldCheck />}>Verified by GST and domain</Badge>
        </div>

        <div className="grid g-2 mt-16" style={{ gap: 12 }}>
          <div className="card" style={{ padding: 14, background: '#f7fdf9', borderColor: '#d1fadf' }}>
            <div className="xs bold mb-8" style={{ color: '#15803d', letterSpacing: '.06em' }}>TOP 3 REASONS YOU FIT</div>
            {job.reasons.map(r => <div key={r} className="cd-reason"><CircleCheck color="#15803d" />{r}</div>)}
          </div>
          <div className="card" style={{ padding: 14, background: '#fffbf5', borderColor: '#fde7c7' }}>
            <div className="xs bold mb-8" style={{ color: '#b45309', letterSpacing: '.06em' }}>TOP 3 GAPS</div>
            {job.gaps.map(r => <div key={r} className="cd-reason"><CircleDot color="#b45309" />{r}</div>)}
          </div>
        </div>
        <div className="mt-12"><AIExplain>Score {job.match} weighs verified skills most, then experience and preferences. Gender, age, religion and college name are never used.</AIExplain></div>

        <div className="row gap-8 mt-16">
          {applied ? (
            <button className="btn btn-block" disabled><CircleCheck />Applied — track it in Applications</button>
          ) : (
            <button className="btn btn-primary btn-lg grow" onClick={onApply}><Zap />Apply in one tap</button>
          )}
          <button className="btn btn-lg btn-icon" onClick={() => toggleSave(job.id)} aria-label="Save job"><Bookmark fill={savedJobIds.includes(job.id) ? 'currentColor' : 'none'} /></button>
        </div>

        <div className="divider" style={{ margin: '20px 0' }} />
        <div className="strong mb-8">About the role</div>
        <p className="muted">{job.summary}</p>
        <div className="strong mt-16 mb-8">Skills</div>
        <div className="row wrap gap-4">{job.skills.map(s => <span key={s} className="chip" style={{ height: 26 }}>{s}</span>)}</div>

        <div className="grid g-3 mt-16" style={{ gap: 10 }}>
          <div className="card" style={{ padding: 12 }}><div className="xs muted">Responds within 7 days</div><div className="bold" style={{ fontSize: 18 }}>{c.responsiveness}%</div></div>
          <div className="card" style={{ padding: 12 }}><div className="xs muted">Applicants so far</div><div className="bold" style={{ fontSize: 18 }}>{job.applicants}</div></div>
          <div className="card" style={{ padding: 12 }}><div className="xs muted">Posted</div><div className="bold" style={{ fontSize: 18 }}>{daysAgo(job.postedDaysAgo)}</div></div>
        </div>

        <div className="callout callout-info mt-16"><GraduationCap /><div><b>Close a gap:</b> “{job.gaps[0]}”. A matching 4-hour course from a partner institute updates your Passport within 24 hours of completion.</div></div>
        <div className="row between mt-16">
          <span className="xs muted row gap-4"><Timer width={13} />Expires in {30 - job.postedDaysAgo} days unless the employer confirms it's still open</span>
          <button className="btn btn-ghost btn-sm" onClick={onReport}><Flag />Report</button>
        </div>
      </div>
    </div>
  )
}
