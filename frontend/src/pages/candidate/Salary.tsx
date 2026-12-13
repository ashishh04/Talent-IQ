import { useState } from 'react'
import { IndianRupee, Info, TrendingUp } from 'lucide-react'
import { AIExplain, BarChart, Card, PageHeader, ReleaseTag, Segmented, Stat } from '../../components/ui'
import { PAY_BANDS } from '../../data/jobs'

export default function Salary() {
  const [city, setCity] = useState<'Pune' | 'Bengaluru'>('Pune')
  const band = PAY_BANDS.find(b => b.city === city && b.role.startsWith('Frontend'))!
  const scale = (v: number) => ((v - 4) / 16) * 100

  return (
    <>
      <PageHeader eyebrow={<span className="row gap-8">Salary Truth <ReleaseTag r="R2" /></span>} title="What your skills are worth"
        subtitle="Market pay bands from verified offers on Talent-IQ. A band shows only when at least 30 data points back it."
        actions={<Segmented value={city} onChange={setCity} options={[{ value: 'Pune', label: 'Pune' }, { value: 'Bengaluru', label: 'Bengaluru' }]} />} />

      <div className="grid g-4 mb-16">
        <Stat label="Median for you" value={`₹${band.p50} LPA`} hint={`Frontend, 0–2 yrs, ${city}`} icon={<IndianRupee />} />
        <Stat label="25th–75th percentile" value={`₹${band.p25}–${band.p75}`} hint="LPA, fixed pay" />
        <Stat label="Data points" value={band.n.toLocaleString('en-IN')} hint="Verified offers, last 12 months" />
        <Stat label="Your expectation" value="₹8–12 LPA" hint="Within the market band" good delta="Fair" />
      </div>

      <div className="grid g-main-wide">
        <Card title={`Frontend Engineer, 0–2 years · ${city}`}>
          <div style={{ position: 'relative', height: 70, marginTop: 20 }}>
            <div style={{ position: 'absolute', top: 24, left: 0, right: 0, height: 22, background: '#eef2f6', borderRadius: 11 }} />
            <div style={{ position: 'absolute', top: 24, left: `${scale(band.p25)}%`, width: `${scale(band.p75) - scale(band.p25)}%`, height: 22, background: 'var(--brand-200)', borderRadius: 11 }} />
            <div style={{ position: 'absolute', top: 16, left: `${scale(band.p50)}%`, width: 3, height: 38, background: 'var(--brand-700)', borderRadius: 2 }} />
            <div className="xs strong" style={{ position: 'absolute', top: 0, left: `${scale(band.p50)}%`, transform: 'translateX(-50%)', color: 'var(--brand-700)' }}>Median ₹{band.p50} L</div>
            <div style={{ position: 'absolute', top: 18, left: `${scale(8)}%`, width: `${scale(12) - scale(8)}%`, height: 34, border: '2px dashed #15803d', borderRadius: 12 }} />
            <div className="xs" style={{ position: 'absolute', top: 56, left: `${scale(8)}%`, color: '#15803d', fontWeight: 600 }}>Your range</div>
          </div>
          <div className="row between xs muted mt-8"><span>₹4 L</span><span>₹8 L</span><span>₹12 L</span><span>₹16 L</span><span>₹20 L</span></div>
          <div className="mt-16"><AIExplain>Verified React and an employer-attested internship put you near the median. Verifying TypeScript moves similar profiles toward the 75th percentile.</AIExplain></div>
        </Card>
        <Card title="Pay by verified skill" actions={<TrendingUp width={16} color="var(--muted)" />}>
          <BarChart format={v => `₹${v}`} data={[
            { label: 'React', value: 11.2 }, { label: 'TypeScript', value: 12.1 }, { label: 'Node.js', value: 11.6 }, { label: 'SQL', value: 9.8 }, { label: 'Python', value: 10.4 },
          ]} />
          <div className="xs muted mt-8">Median fixed pay (LPA) for 0–2 years with the skill verified, {city}.</div>
        </Card>
      </div>

      <Card title="Comparable roles" className="mt-16" pad={false}>
        <table className="table">
          <thead><tr><th>Role</th><th>City</th><th>25th</th><th>Median</th><th>75th</th><th>Data points</th></tr></thead>
          <tbody>
            {PAY_BANDS.map(b => (
              <tr key={b.role + b.city}><td className="strong">{b.role}</td><td>{b.city}</td><td className="num">₹{b.p25} L</td><td className="num strong">₹{b.p50} L</td><td className="num">₹{b.p75} L</td><td className="num muted">{b.n}</td></tr>
            ))}
          </tbody>
        </table>
        <div className="card-foot xs muted row gap-4"><Info width={13} />Bands come from offers accepted on Talent-IQ and salary ranges on live jobs. No individual's pay is ever shown.</div>
      </Card>
    </>
  )
}
