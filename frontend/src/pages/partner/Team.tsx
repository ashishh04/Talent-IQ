import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Star, UserPlus } from 'lucide-react'
import { AIExplain, Avatar, Badge, BarChart, Card, Modal, PageHeader, Progress, Sparkline } from '../../components/ui'
import { useStore } from '../../store'
import { AGENCY, RECRUITERS, SCORE_HISTORY, SCORE_PARTS } from './data'

type SortKey = 'name' | 'submissions' | 's2i' | 'i2o' | 'joins' | 'responseH'

export default function Team() {
  const { toast } = useStore()
  const [sort, setSort] = useState<SortKey>('s2i')
  const [asc, setAsc] = useState(false)
  const [invite, setInvite] = useState(false)
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('Partner Recruiter')

  const rows = useMemo(() => {
    const r = RECRUITERS.map(x => ({ ...x, s2i: Math.round((x.interviews / x.submissions) * 100), i2o: Math.round((x.offers / x.interviews) * 100) }))
    return r.sort((a, b) => {
      const va = a[sort], vb = b[sort]
      const c = typeof va === 'string' ? (va as string).localeCompare(vb as string) : (va as number) - (vb as number)
      return asc ? c : -c
    })
  }, [sort, asc])

  const th = (k: SortKey, label: string, right = true) => (
    <th className={right ? 'right' : ''}>
      <button className="btn btn-ghost btn-sm" style={{ padding: 0, height: 'auto', fontSize: 11.5, textTransform: 'uppercase', color: sort === k ? 'var(--ink)' : undefined }}
        onClick={() => { if (sort === k) setAsc(a => !a); else { setSort(k); setAsc(k === 'name' || k === 'responseH') } }}>
        {label}{sort === k && (asc ? <ArrowUp /> : <ArrowDown />)}
      </button>
    </th>
  )

  const weeks = ['18 Oct', '25 Oct', '1 Nov', '8 Nov', '15 Nov', '22 Nov', '29 Nov', '6 Dec', '13 Dec']

  return (
    <>
      <PageHeader title="Team and Partner Score" subtitle="Your score is recomputed every Monday and shown to organizations when they choose partners."
        actions={<button className="btn btn-primary" onClick={() => setInvite(true)}><UserPlus />Invite recruiter</button>} />

      <div className="grid g-main-wide mb-16">
        <Card title="Partner Score" actions={<Badge tone="ok">Top 8% of partners</Badge>}>
          <div className="row gap-24 wrap">
            <div>
              <div className="row gap-8"><span className="ptr-score-big">{AGENCY.partnerScore}</span><span className="muted">/ 5</span></div>
              <div className="row gap-4 mt-8">{[1, 2, 3, 4, 5].map(i => <Star key={i} width={16} fill={i <= Math.floor(AGENCY.partnerScore) ? '#b45309' : i - AGENCY.partnerScore < 1 ? '#fcd34d' : 'none'} color="#b45309" />)}</div>
              <div className="xs muted mt-8">{AGENCY.verifiedPlacements} verified placements</div>
            </div>
            <div className="grow" style={{ minWidth: 240 }}>
              <BarChart data={SCORE_HISTORY.map((v, i) => ({ label: weeks[i], value: v }))} color="#b45309" height={150} format={v => v.toFixed(1)} highlightLast />
            </div>
          </div>
        </Card>
        <Card title="What makes up the score">
          <div className="col" style={{ gap: 14 }}>
            {SCORE_PARTS.map(p => (
              <div key={p.key}>
                <div className="row between small" style={{ marginBottom: 5 }}>
                  <span className="strong" style={{ fontWeight: 500 }}>{p.label} <span className="xs muted">· weight {p.weight}%</span></span>
                  <span className="num strong">{p.display}</span>
                </div>
                <Progress value={p.value} color="#b45309" />
                <div className="xs muted-2 mt-4">{p.benchmark}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mb-16">
        <AIExplain>Your score rose from 4.4 to 4.6 in three weeks because joining rate climbed to 91% after Pre-boarding engagement calls became standard on every offer.</AIExplain>
      </div>

      <Card title="Recruiter performance · last 90 days" pad={false} actions={<span className="xs muted">{AGENCY.recruiters} recruiters · Partner Owner view</span>}>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                {th('name', 'Recruiter', false)}
                <th>Desk</th>
                {th('submissions', 'Submissions')}
                {th('s2i', 'Sub → interview')}
                {th('i2o', 'Interview → offer')}
                {th('joins', 'Joins')}
                {th('responseH', 'Median response')}
                <th>Trend</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.name}>
                  <td><div className="row"><Avatar name={r.name} color={r.color} size={28} /><span className="strong small">{r.name}</span></div></td>
                  <td className="small muted">{r.desk}</td>
                  <td className="right num">{r.submissions}</td>
                  <td className="right num"><span className={r.s2i >= 48 ? 'up' : r.s2i < 35 ? 'down' : ''}>{r.s2i}%</span></td>
                  <td className="right num">{r.i2o}%</td>
                  <td className="right num">{r.joins} / {r.offers}</td>
                  <td className="right num"><span className={r.responseH > 10 ? 'down' : ''}>{r.responseH} h</span></td>
                  <td><Sparkline data={[r.s2i - 8, r.s2i - 5, r.s2i - 6, r.s2i - 2, r.s2i]} color={r.s2i >= 40 ? '#15803d' : '#b91c1c'} width={70} height={24} fill={false} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={invite} onClose={() => setInvite(false)} title="Invite a recruiter" subtitle="They join Vertex Talent Partners with the access you choose."
        footer={<><button className="btn" onClick={() => setInvite(false)}>Cancel</button><button className="btn btn-primary" disabled={!/\S+@\S+\.\S+/.test(email)} onClick={() => { setInvite(false); toast(`Invitation sent to ${email} as ${role}`); setEmail('') }}>Send invite</button></>}>
        <div className="col gap-12">
          <div><label className="label" htmlFor="em">Work email</label><input id="em" className="input" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@vertextalent.in" /></div>
          <div>
            <label className="label" htmlFor="rl">Sub-role</label>
            <select id="rl" className="select" value={role} onChange={e => setRole(e.target.value)}>
              <option>Partner Recruiter</option><option>Partner Finance</option><option>Partner Owner</option>
            </select>
            <div className="field-hint">Recruiters see their own pipeline and the shared private pool. Finance sees payouts and invoices only.</div>
          </div>
        </div>
      </Modal>
    </>
  )
}
