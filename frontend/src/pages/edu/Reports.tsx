import { useState } from 'react'
import { Check, Download, FileBarChart, Lock, Send, ShieldCheck } from 'lucide-react'
import { AIExplain, Badge, BarChart, Callout, Card, Donut, PageHeader, Progress, ReleaseTag } from '../../components/ui'
import { useStore } from '../../store'
import { INSTITUTION, REPORT_YEARS } from './data'

const FORMATS = [
  { key: 'NIRF', name: 'NIRF', full: 'National Institutional Ranking Framework', section: 'Graduation Outcomes: placement, higher studies, median salary', due: 'Data capture opens Jan 2027' },
  { key: 'NAAC', name: 'NAAC', full: 'National Assessment and Accreditation Council', section: 'Criterion 5.2.1 placement · 5.2.2 progression to higher education', due: 'AQAR due 31 Dec 2026' },
  { key: 'NBA', name: 'NBA', full: 'National Board of Accreditation', section: 'Criterion 4: placement, higher studies and entrepreneurship', due: 'SAR for CSE and IT, Mar 2027' },
]

const PENDING_CONFIRM = [
  { emp: 'Saffron Retail', n: 6, since: '9 days' },
  { emp: 'Tidewater Logistics', n: 5, since: '4 days' },
  { emp: 'Northstar Insurance', n: 3, since: '2 days' },
]

function downloadCsv(name: string, rows: (string | number)[][]) {
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  const a = document.createElement('a'); a.href = url; a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function Reports() {
  const { toast } = useStore()
  const [year, setYear] = useState(REPORT_YEARS[REPORT_YEARS.length - 1].year)
  const [busy, setBusy] = useState<string | null>(null)
  const [done, setDone] = useState<string[]>([])
  const [nudged, setNudged] = useState<string[]>([])
  const y = REPORT_YEARS.find(r => r.year === year)!

  const exportReport = (key: string) => {
    setBusy(key)
    setTimeout(() => {
      setBusy(null); setDone(d => [...d, key + year])
      downloadCsv(`${INSTITUTION.aishe}_${key}_${year.replace('–', '-')}.csv`, [
        ['Institution', 'AISHE code', 'Academic year', 'Eligible', 'Placed', 'Placement %', 'Median salary (LPA)', 'Higher studies', 'Entrepreneurs', 'Offers verified with employer'],
        [INSTITUTION.name, INSTITUTION.aishe, y.year, y.eligible, y.placed, ((y.placed / y.eligible) * 100).toFixed(1), y.median, y.higher, y.entre, year === '2025–26' ? '398 of 412' : `${y.placed} of ${y.placed}`],
      ])
      toast(`${key} report for ${year} exported`)
    }, 1100)
  }

  return (
    <>
      <PageHeader title="Accreditation reports" subtitle="One-click exports in NAAC, NIRF and NBA formats. Every offer is checked against the employer's own record before it counts."
        actions={<select className="select" style={{ width: 150 }} value={year} onChange={e => setYear(e.target.value)} aria-label="Academic year">{REPORT_YEARS.map(r => <option key={r.year}>{r.year}</option>)}</select>} />

      <div className="grid g-3 mb-16">
        {FORMATS.map(f => (
          <Card key={f.key}>
            <div className="row between">
              <span className="logo-tile" style={{ width: 44, height: 44, background: 'var(--role-soft)', color: 'var(--role)', fontSize: 13 }}>{f.name}</span>
              {done.includes(f.key + year) ? <Badge tone="ok" icon={<Check />}>Exported</Badge> : <Badge>{year}</Badge>}
            </div>
            <div className="strong mt-12">{f.full}</div>
            <div className="xs muted mt-4">{f.section}</div>
            <div className="xs muted-2 mt-8">{f.due}</div>
            <button className="btn btn-primary btn-block mt-16" onClick={() => exportReport(f.key)} disabled={busy !== null}>
              {busy === f.key ? <><span className="spin" style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block' }} />Preparing…</> : <><Download />Export {f.name} format</>}
            </button>
          </Card>
        ))}
      </div>

      <div className="grid g-main mb-16">
        <Card title={`Placement outcomes · ${year}`} pad={false}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Academic year</th><th className="right">Eligible</th><th className="right">Placed</th><th style={{ width: 160 }}>Placement %</th><th className="right">Median</th><th className="right">Highest</th><th className="right">Higher studies</th><th className="right">Entrepreneurs</th></tr></thead>
              <tbody>
                {REPORT_YEARS.map(r => (
                  <tr key={r.year} style={r.year === year ? { background: 'var(--role-soft)' } : undefined}>
                    <td className="strong small">{r.year}</td>
                    <td className="right num small">{r.eligible}</td>
                    <td className="right num small">{r.placed}</td>
                    <td><div className="row gap-8"><div className="grow"><Progress value={(r.placed / r.eligible) * 100} thin /></div><span className="xs num strong">{((r.placed / r.eligible) * 100).toFixed(1)}%</span></div></td>
                    <td className="right num small">₹{r.median} LPA</td>
                    <td className="right num small">₹{r.highest} LPA</td>
                    <td className="right num small">{r.higher}</td>
                    <td className="right num small">{r.entre}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ padding: '12px 20px' }}>
            <AIExplain>The placement rate rose 7.8 points in two years while the median offer grew 21%, so the gain is not coming only from lower-paid volume roles.</AIExplain>
          </div>
        </Card>

        <Card title="Offers verified with employers" actions={<Badge tone="ok" icon={<ShieldCheck />}>EDU-08</Badge>}>
          <div className="row between"><span className="small">2025–26 offers verified</span><span className="strong num">398 of 412</span></div>
          <div className="mt-8"><Progress value={(398 / 412) * 100} /></div>
          <p className="xs muted mt-8">Each offer is matched to the employer's Talent-IQ offer record or HRIS joining confirmation. Unverified offers are excluded from exports until confirmed.</p>
          <div className="section-title mt-16 mb-8">Waiting for employer confirmation</div>
          <div className="list">
            {PENDING_CONFIRM.map(p => (
              <div key={p.emp} className="list-item">
                <div className="grow"><div className="small strong">{p.emp}</div><div className="xs muted">{p.n} offers · waiting {p.since}</div></div>
                <button className="btn btn-sm" disabled={nudged.includes(p.emp)} onClick={() => { setNudged(n => [...n, p.emp]); toast(`Confirmation reminder sent to ${p.emp}`) }}>
                  {nudged.includes(p.emp) ? <><Check />Sent</> : <><Send />Nudge</>}
                </button>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title={<span className="row gap-8">Alumni outcomes <ReleaseTag r="R3" /></span>} actions={<Badge tone="dark" icon={<Lock />}>Aggregate only unless alumni consent</Badge>}>
        <div className="grid g-3" style={{ gap: 24 }}>
          <div>
            <div className="edu-big">1,186</div>
            <div className="small muted mt-4">of 2,410 alumni (2021–2025) consented to share outcomes</div>
            <div className="mt-12"><Progress value={(1186 / 2410) * 100} /></div>
            <p className="xs muted mt-12">Individual alumni appear by name only with their consent. Everything else is reported in groups of 30 or more.</p>
          </div>
          <div>
            <div className="section-title mb-12">Median salary by years since graduation</div>
            <BarChart data={[{ label: 'Year 0', value: 6.1 }, { label: 'Year 1', value: 7.4 }, { label: 'Year 2', value: 9.2 }, { label: 'Year 3', value: 12.8 }]} color="#15803d" height={170} format={v => `₹${v}L`} />
          </div>
          <div>
            <div className="section-title mb-12">Where alumni work</div>
            <Donut size={128} data={[
              { label: 'Software and SaaS', value: 41, color: '#15803d' },
              { label: 'BFSI', value: 19, color: '#0e7490' },
              { label: 'Manufacturing', value: 16, color: '#b45309' },
              { label: 'Higher studies', value: 11, color: '#4f46e5' },
              { label: 'Other', value: 13, color: '#94a3b8' },
            ]} center={<><span className="bold">1,186</span><span className="xs muted">alumni</span></>} />
          </div>
        </div>
      </Card>

      <div className="mt-16">
        <Callout tone="info" icon={<FileBarChart />}>Exports use the latest verified data at the moment you click. A copy of every export is kept for 8 years with an audit trail of who generated it.</Callout>
      </div>
    </>
  )
}
