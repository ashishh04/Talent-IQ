import { useState } from 'react'
import { Gavel, Scale } from 'lucide-react'
import { AIExplain, Badge, Card, Modal, Progress } from '../../components/ui'
import { inr } from '../../data/format'
import { useStore } from '../../store'
import { DISPUTES, Dispute } from './data'

/** Dispute workspace for fees, replacements and reviews (ADM-10, PTR-08): decided within 10 business days. */
export default function Disputes() {
  const { toast } = useStore()
  const [selId, setSelId] = useState(DISPUTES[0].id)
  const [decided, setDecided] = useState<Record<string, string>>({})
  const [open, setOpen] = useState(false)
  const [outcome, setOutcome] = useState('')
  const [rationale, setRationale] = useState('')
  const sel = DISPUTES.find(d => d.id === selId)!

  const outcomes = (d: Dispute) => d.type === 'Ownership'
    ? [`${d.parties[0]} owns the candidate`, `${d.parties[1]} owns the candidate`, 'Split fee 50/50']
    : ['Replacement within 30 days', 'Full refund from escrow', 'Partial refund 50%']

  return (
    <div className="adm-split">
      <Card pad={false} title="Open cases">
        {DISPUTES.map(d => (
          <button key={d.id} className={'adm-queue-item' + (d.id === selId ? ' on' : '')} onClick={() => setSelId(d.id)} aria-pressed={d.id === selId}>
            <Scale width={18} color="var(--muted)" />
            <div className="grow" style={{ minWidth: 0 }}>
              <div className="small strong truncate">{d.title}</div>
              <div className="xs muted">{d.id} · {d.type} · {d.parties.join(' vs ')}</div>
            </div>
            {decided[d.id] ? <Badge tone="ok">Decided</Badge> : <span className="xs muted nowrap">Day {d.dayOf} of 10</span>}
          </button>
        ))}
      </Card>

      <Card title={<span>{sel.id} · {sel.type}</span>} actions={sel.amount ? <Badge tone="outline">{inr(sel.amount)} in escrow</Badge> : undefined}
        foot={decided[sel.id]
          ? <div className="small"><b>Decision:</b> {decided[sel.id]}</div>
          : <div className="row" style={{ justifyContent: 'flex-end' }}><button className="btn btn-primary btn-sm" onClick={() => { setOutcome(outcomes(sel)[0]); setOpen(true) }}><Gavel />Record decision</button></div>}>
        <div className="strong mb-8">{sel.title}</div>
        <div className="row between xs muted mb-8"><span>Business days used</span><span className="num">{sel.dayOf} of 10</span></div>
        <Progress value={sel.dayOf * 10} color={sel.dayOf >= 8 ? '#b91c1c' : sel.dayOf >= 6 ? '#b45309' : undefined} thin />
        <div className="adm-sides mt-16">
          <div className="adm-side">
            <h5>{sel.parties[0]}</h5>
            <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{sel.claimA.map(c => <li key={c}>{c}</li>)}</ul>
          </div>
          <div className="adm-side">
            <h5>{sel.parties[1]}</h5>
            <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{sel.claimB.map(c => <li key={c}>{c}</li>)}</ul>
          </div>
        </div>
        <div className="label mt-16">Case timeline</div>
        <div className="tl">
          {sel.timeline.map((t, i) => (
            <div key={t.when} className={'tl-item ' + (i < sel.timeline.length - 1 ? 'done' : 'now')}>
              <span className="tl-dot" />
              <div className="xs muted">{t.when}</div>
              <div className="small">{t.what}</div>
            </div>
          ))}
        </div>
        <div className="mt-16"><AIExplain>{sel.ai}</AIExplain></div>
      </Card>

      <Modal open={open} onClose={() => setOpen(false)} title={`Decide ${sel.id}`} subtitle="Both parties receive the decision with reasons. Escrow moves automatically."
        footer={<>
          <button className="btn" onClick={() => setOpen(false)}>Cancel</button>
          <button className="btn btn-primary" disabled={!rationale.trim()} onClick={() => {
            setDecided(d => ({ ...d, [sel.id]: outcome }))
            setOpen(false); setRationale('')
            toast(<>Decision recorded for <b>{sel.id}</b></>, () => setDecided(d => { const c = { ...d }; delete c[sel.id]; return c }))
          }}><Gavel />Record decision</button>
        </>}>
        <div className="label">Outcome</div>
        <div className="col mb-12" style={{ gap: 8 }}>
          {outcomes(sel).map(o => (
            <label key={o} className="check"><input type="radio" name="outcome" checked={outcome === o} onChange={() => setOutcome(o)} />{o}</label>
          ))}
        </div>
        <label className="label" htmlFor="rationale">Rationale</label>
        <textarea id="rationale" className="textarea" value={rationale} onChange={e => setRationale(e.target.value)} placeholder="Cite the rule and the evidence, for example BR-06: first valid consented submission" />
      </Modal>
    </div>
  )
}
