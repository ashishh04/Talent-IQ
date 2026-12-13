import { useMemo, useState } from 'react'
import { BookOpen, Mic, Target } from 'lucide-react'
import { AIExplain, Avatar, BarChart, Card, PageHeader, Progress, ReleaseTag, Stat } from '../../components/ui'
import { useStore } from '../../store'
import { COURSES, DEMAND, HEAT, Program, PROGRAM_SIZE, PROGRAMS, SKILLS, SkillName } from './data'
import { useEdu } from './state'

function cellStyle(v: number) {
  if (v < 20) return { background: '#fee2e2', color: '#991b1b' }
  const a = 0.12 + (v / 100) * 0.85
  return { background: `rgba(21, 128, 61, ${a.toFixed(2)})`, color: v >= 50 ? '#fff' : '#14532d' }
}

export default function Readiness() {
  const { toast } = useStore()
  const { students } = useEdu()
  const [sel, setSel] = useState<{ p: Program; s: number }>({ p: 'B.Tech CSE', s: 1 })
  const [assigned, setAssigned] = useState<string[]>([])

  const skill = SKILLS[sel.s] as SkillName
  const v = HEAT[sel.p][sel.s]
  const below = Math.round(PROGRAM_SIZE[sel.p] * (1 - v / 100))
  const course = COURSES[skill]
  const key = `${sel.p}|${skill}`

  const overall = useMemo(() => SKILLS.map((s, i) => {
    const total = PROGRAMS.reduce((a, p) => a + PROGRAM_SIZE[p], 0)
    const verified = Math.round(PROGRAMS.reduce((a, p) => a + HEAT[p][i] * PROGRAM_SIZE[p], 0) / total)
    return { skill: s as SkillName, verified, demand: DEMAND[s as SkillName], gap: DEMAND[s as SkillName] - verified }
  }).sort((a, b) => b.gap - a.gap), [])

  const assign = () => {
    setAssigned(a => [...a, key])
    toast(<>Assigned “{course.title}” to {below} {sel.p} students. Completion updates their Talent Passport within 24 h.</>, () => setAssigned(a => a.filter(x => x !== key)))
  }

  const lowest = students.filter(s => s.batch === 2027).sort((a, b) => a.readiness - b.readiness).slice(0, 6)

  return (
    <>
      <PageHeader title="Placement readiness" subtitle="Readiness combines verified assessments, Talent Passport strength and mock-interview scores. Refreshed daily." />

      <div className="grid g-4 mb-16">
        <Stat label="Batch 2027 average readiness" value="68" delta="+7" hint="since August" />
        <Stat label="Ready (score ≥ 60)" value="478" hint="of 620 final-year students" />
        <Stat label="Below 60" value="142" hint="Largest gap: SQL" good={false} />
        <Stat label="Mock interviews this month" value="1,206" delta="+38%" hint="Career Copilot" />
      </div>

      <div className="grid g-main mb-16">
        <Card title="Cohort heatmap · % of students verified at the job-ready bar" pad>
          <div className="table-wrap">
            <div className="edu-heat" role="grid" aria-label="Readiness by program and skill">
              <div />
              {SKILLS.map(s => <div key={s} className="hd">{s.replace("Communication", "Communi\u00ADcation")}</div>)}
              {PROGRAMS.map(p => (
                <div key={p} style={{ display: 'contents' }} role="row">
                  <div className="rl">{p}</div>
                  {HEAT[p].map((val, i) => (
                    <button key={i} className={'cell' + (sel.p === p && sel.s === i ? ' sel' : '')} style={{ ...cellStyle(val), height: 38, borderRadius: 7, fontSize: 12, fontWeight: 700 }}
                      onClick={() => setSel({ p, s: i })} aria-label={`${p}, ${SKILLS[i]}: ${val}%`}>
                      {val}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="row xs muted mt-12" style={{ gap: 14 }}>
            <span className="row gap-4"><span style={{ width: 12, height: 12, borderRadius: 3, background: '#fee2e2' }} />Below 20%</span>
            <span className="row gap-4"><span style={{ width: 12, height: 12, borderRadius: 3, background: 'rgba(21,128,61,.35)' }} />20–50%</span>
            <span className="row gap-4"><span style={{ width: 12, height: 12, borderRadius: 3, background: 'rgba(21,128,61,.85)' }} />50%+</span>
            <span style={{ marginLeft: 'auto' }}>Click a cell to act on it</span>
          </div>
        </Card>

        <Card title={`${sel.p} · ${skill}`}>
          <div className="row gap-16">
            <div><div className="edu-big">{v}%</div><div className="xs muted mt-4">verified</div></div>
            <div><div className="edu-big" style={{ color: 'var(--warn)' }}>{below}</div><div className="xs muted mt-4">students below the bar</div></div>
          </div>
          <div className="mt-16 small">
            <div className="row between mb-8" style={{ marginBottom: 4 }}><span className="muted">Asked in matching live jobs</span><b>{DEMAND[skill]}%</b></div>
            <Progress value={DEMAND[skill]} color="#0e7490" thin />
            <div className="row between mt-12" style={{ marginBottom: 4 }}><span className="muted">Students verified</span><b>{v}%</b></div>
            <Progress value={v} thin />
          </div>
          <div className="mt-16"><AIExplain>{DEMAND[skill] - v > 10 ? `Employers ask for ${skill} ${DEMAND[skill] - v} points more often than ${sel.p} students can prove it, so this is a priority gap.` : DEMAND[skill] - v > 0 ? `${sel.p} students trail employer demand for ${skill} by ${DEMAND[skill] - v} points, a small gap that regular practice can close.` : `${sel.p} students already meet employer demand for ${skill}; keep it in regular practice.`}</AIExplain></div>
          <div className="card card-pad mt-16" style={{ background: 'var(--surface-2)' }}>
            <div className="row gap-8"><BookOpen width={16} color="#15803d" /><span className="small strong">{course.title}</span></div>
            <div className="xs muted mt-4">{course.provider} · {course.hours} hours</div>
            <div className="row mt-12 gap-8" style={{ flexWrap: "wrap" }}>
              <button className="btn btn-primary btn-sm" disabled={assigned.includes(key)} onClick={assign}>{assigned.includes(key) ? 'Assigned' : `Assign to ${below} students`}</button>
              <button className="btn btn-sm" onClick={() => toast(`Mock interviews on ${skill} scheduled for ${below} students next week`)}><Mic />Mock interviews</button>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid g-2">
        <Card title="Students needing support · batch 2027">
          <div className="list">
            {lowest.map(s => (
              <div key={s.id} className="list-item">
                <Avatar name={s.name} color={s.color} size={32} />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="small strong">{s.name}</div>
                  <div className="xs muted">{s.program} · CGPA {s.cgpa} · {s.backlogs} backlog{s.backlogs === 1 ? '' : 's'}</div>
                </div>
                <div style={{ width: 90 }}><Progress value={s.readiness} thin color={s.readiness < 50 ? '#b91c1c' : '#b45309'} /></div>
                <span className="small num strong" style={{ width: 24 }}>{s.readiness}</span>
                <button className="btn btn-sm" onClick={() => toast(`Faculty mentor assigned to ${s.name} with a 4-week plan`)}><Target />Plan</button>
              </div>
            ))}
          </div>
        </Card>

        <Card title={<span className="row gap-8">Curriculum gap insights <ReleaseTag r="R3" /></span>} actions={<span className="xs muted">Live job demand vs verified students · monthly</span>}>
          <div className="col" style={{ gap: 12 }}>
            {overall.slice(0, 6).map(o => (
              <div key={o.skill}>
                <div className="row between small" style={{ marginBottom: 4 }}><span className="strong" style={{ fontWeight: 500 }}>{o.skill}</span><span className="xs muted num">demand {o.demand}% · verified {o.verified}% · gap <b className={o.gap > 20 ? 'down' : ''}>{o.gap > 0 ? '+' : ''}{o.gap}</b></span></div>
                <div style={{ position: 'relative', height: 10, borderRadius: 999, background: '#eef2f6' }}>
                  <span style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${o.demand}%`, background: '#99f6e4', borderRadius: 999 }} />
                  <span style={{ position: 'absolute', left: 0, top: 2, bottom: 2, width: `${o.verified}%`, background: '#15803d', borderRadius: 999 }} />
                </div>
              </div>
            ))}
          </div>
          <div className="row xs muted mt-12" style={{ gap: 14 }}>
            <span className="row gap-4"><span style={{ width: 12, height: 8, borderRadius: 3, background: '#99f6e4' }} />Job demand</span>
            <span className="row gap-4"><span style={{ width: 12, height: 8, borderRadius: 3, background: '#15803d' }} />Students verified</span>
          </div>
          <div className="mt-12"><AIExplain>{overall[0].skill} has the widest gap: {overall[0].demand}% of matching jobs ask for it, but only {overall[0].verified}% of final-year students have it verified. A one-credit elective would close most of it.</AIExplain></div>
        </Card>
      </div>
    </>
  )
}
