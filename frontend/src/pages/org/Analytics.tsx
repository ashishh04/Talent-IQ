import { useState } from 'react'
import { Clock, Download, IndianRupee, Timer, Trophy } from 'lucide-react'
import { AIExplain, BarChart, Card, Funnel, HBars, PageHeader, Segmented, Stat } from '../../components/ui'
import { inr } from '../../data/format'
import { useStore } from '../../store'
import { FUNNEL_90D, RECRUITERS, SOURCES, TIME_TO_HIRE } from './data'

function downloadCsv() {
  const rows = [
    ['Section', 'Metric', 'Value'],
    ...FUNNEL_90D.map(s => ['Funnel (90 days)', s.label, String(s.value)]),
    ...TIME_TO_HIRE.map(t => ['Time to hire (days)', t.label, String(t.value)]),
    ...SOURCES.map(s => ['Source quality', s.source, `hires ${s.hires}; cost per hire ${s.cph}; 90-day retention ${s.retention}%`]),
    ...RECRUITERS.map(r => ['Recruiter productivity', r.name, `reqs ${r.reqs}; hires ${r.hires}; time to shortlist ${r.tts} h; response ${r.response}%`]),
  ]
  const csv = rows.map(r => r.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url; a.download = 'kestrel-hiring-analytics.csv'; a.click()
  URL.revokeObjectURL(url)
}

export default function Analytics() {
  const { toast } = useStore()
  const [range, setRange] = useState<'30' | '90' | '365'>('90')
  const scale = range === '30' ? 0.34 : range === '365' ? 3.9 : 1
  const funnel = FUNNEL_90D.map(s => ({ ...s, value: Math.round(s.value * scale) }))
  const diversity = [
    { stage: 'Applied', w: 34, m: 64, x: 2 },
    { stage: 'Shortlisted', w: 33, m: 65, x: 2 },
    { stage: 'Interviewed', w: 32, m: 66, x: 2 },
    { stage: 'Hired', w: 31, m: 67, x: 2 },
  ]

  return (
    <>
      <PageHeader eyebrow="ORG-19" title="Hiring analytics" subtitle="Refreshed every 15 minutes. Diversity data is opt-in and shown only in aggregate."
        actions={<>
          <Segmented value={range} onChange={setRange} options={[{ value: '30', label: '30 days' }, { value: '90', label: '90 days' }, { value: '365', label: '12 months' }]} />
          <button className="btn" onClick={() => { downloadCsv(); toast('CSV exported') }}><Download />Export CSV</button>
        </>} />

      <div className="grid g-4 mb-16">
        <Stat icon={<Clock />} label="Time to shortlist (median)" value="31 h" delta="−17 h vs baseline" hint="target ≤ 48 h" />
        <Stat icon={<Timer />} label="Time to hire (median)" value="24 days" delta="−31%" hint="baseline 35 days" />
        <Stat icon={<IndianRupee />} label="Cost per hire" value={inr(38400)} delta="−22%" hint="all sources" />
        <Stat icon={<Trophy />} label="Offer-to-join" value="88%" delta="+6 pts" hint="target ≥ 85%" />
      </div>

      <div className="grid g-2 mb-16">
        <Card title="Funnel">
          <Funnel stages={funnel} color="#0e7490" />
        </Card>
        <Card title="Time to hire by month (days)">
          <BarChart data={TIME_TO_HIRE} color="#0e7490" highlightLast height={210} />
          <div className="mt-12"><AIExplain>Time to hire fell 31% since July, mostly because verified shortlists cut the screening stage from 9 days to 3.</AIExplain></div>
        </Card>
      </div>

      <Card title="Source quality" pad={false} className="mb-16">
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Source</th><th>Applications</th><th>Shortlist rate</th><th>Interview rate</th><th>Hires</th><th>Cost per hire</th><th>90-day retention</th></tr></thead>
            <tbody>
              {SOURCES.map(s => (
                <tr key={s.source}>
                  <td className="strong">{s.source}</td>
                  <td className="num">{Math.round(s.apps * scale).toLocaleString('en-IN')}</td>
                  <td className="num">{s.shortlist}%</td>
                  <td className="num">{s.interview}%</td>
                  <td className="num">{Math.round(s.hires * scale)}</td>
                  <td className="num">{inr(s.cph)}</td>
                  <td className="num">{s.retention}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid g-2">
        <Card title="Recruiter productivity" pad={false}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Recruiter</th><th>Open reqs</th><th>Hires</th><th>Time to shortlist</th><th>Answered ≤ 7 days</th></tr></thead>
              <tbody>
                {RECRUITERS.map(r => (
                  <tr key={r.name}>
                    <td className="strong">{r.name}</td>
                    <td className="num">{r.reqs}</td>
                    <td className="num">{r.hires}</td>
                    <td className="num">{r.tts} h</td>
                    <td className="num">{r.response}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Gender representation · opt-in, aggregate">
          <HBars data={diversity.map(d => ({ label: d.stage, value: d.w, note: `${d.w}% women · ${d.m}% men · ${d.x}% another identity` }))} color="#0e7490" max={100} />
          <div className="mt-16"><AIExplain>Adverse impact ratio from application to hire is 0.87 for women, above the 0.8 alert line; 68% of applicants opted in, and groups under 30 people are never shown.</AIExplain></div>
        </Card>
      </div>
    </>
  )
}
