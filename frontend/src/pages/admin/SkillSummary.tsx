import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Badge, Card, Sparkline } from '../../components/ui'
import Logo from '../../components/Logo'
import { useSkill } from '../../skillStore'
import { SKILL_KPIS } from './skilliqData'

const PICK = ['success', 'quality', 'contact', 'north']

/** One SkillIQ card on the shared health page, so the console reads as one platform. */
export default function SkillSummary() {
  const { removals, hidden } = useSkill()
  const open = removals.filter(r => r.state === 'Hidden, in review')
  const oldest = open.reduce((a, r) => Math.max(a, r.hoursOpen), 0)
  const kpis = SKILL_KPIS.filter(k => PICK.includes(k.id))
  return (
    <Card className="mb-16" title={<span className="row gap-8"><Logo size={18} product="skill" />SkillIQ · Bengaluru alpha</span>}
      actions={<Link to="/app/admin/skilliq" className="btn btn-sm">Data health<ArrowRight /></Link>}>
      <div className="sq-summary">
        {kpis.map(k => (
          <div key={k.id}>
            <div className="xs muted">{k.label}</div>
            <div className="row between">
              <span className="bold num" style={{ fontSize: 20 }}>{k.value}</span>
              <Sparkline data={k.trend} color={k.met ? '#15803d' : '#b45309'} width={64} height={24} />
            </div>
            <div className="xs muted">Target {k.target} · <span style={{ color: k.met ? 'var(--ok)' : 'var(--warn)', fontWeight: 600 }}>{k.met ? 'on target' : 'below'}</span></div>
          </div>
        ))}
        <div>
          <div className="xs muted">Removal requests open</div>
          <div className="row gap-8"><span className="bold num" style={{ fontSize: 20 }}>{open.length}</span>{open.length > 0 && <Badge tone={oldest >= 54 ? 'bad' : 'warn'}>oldest {oldest} h of 72</Badge>}</div>
          <div className="xs muted">{hidden.length} listing{hidden.length === 1 ? '' : 's'} hidden meanwhile</div>
        </div>
      </div>
    </Card>
  )
}
