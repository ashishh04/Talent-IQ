import { useEffect, useRef, useState } from 'react'
import { FlaskConical, History, RotateCcw, Save, SlidersHorizontal, ToggleRight } from 'lucide-react'
import { Badge, Callout, Card, PageHeader, ReleaseTag, Tabs, Toggle } from '../../components/ui'
import { useStore } from '../../store'
import { CONFIG, EXPERIMENTS, Flag, FLAGS } from './data'

interface Change { id: number; at: number; who: string; what: string; from: string; to: string; undo: () => void; rolledBack?: boolean }

const ROLLBACK_MS = 5 * 60 * 1000
const fmtTime = (t: number) => new Date(t).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })

export default function Config() {
  const { toast } = useStore()
  const [tab, setTab] = useState<'config' | 'flags' | 'experiments'>('config')
  const [saved, setSaved] = useState<Record<string, string>>(Object.fromEntries(CONFIG.map(c => [c.key, c.value])))
  const [draft, setDraft] = useState<Record<string, string>>(saved)
  const [flags, setFlags] = useState<Flag[]>(FLAGS)
  const [history, setHistory] = useState<Change[]>([])
  const [now, setNow] = useState(Date.now())
  const seq = useRef(1)
  const dragStart = useRef<Record<string, number>>({})

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])

  const dirty = CONFIG.filter(c => draft[c.key] !== saved[c.key])
  const invalid = CONFIG.filter(c => {
    if (c.kind !== 'number') return false
    const v = Number(draft[c.key])
    return draft[c.key] === '' || Number.isNaN(v) || (c.min !== undefined && v < c.min) || (c.max !== undefined && v > c.max)
  })

  const log = (what: string, from: string, to: string, undo: () => void) =>
    setHistory(h => [{ id: seq.current++, at: Date.now(), who: 'Meera Iyer', what, from, to, undo }, ...h])

  const save = () => {
    const before = { ...saved }
    dirty.forEach(c => log(c.label, saved[c.key], draft[c.key], () => {
      setSaved(s => ({ ...s, [c.key]: before[c.key] }))
      setDraft(d => ({ ...d, [c.key]: before[c.key] }))
    }))
    setSaved({ ...draft })
    toast(`${dirty.length} setting${dirty.length > 1 ? 's' : ''} saved and live; rollback available for 5 minutes`)
  }

  const setFlag = (key: string, patch: Partial<Flag>, label: string, from: string, to: string) => {
    const prev = flags.find(f => f.key === key)!
    setFlags(fs => fs.map(f => f.key === key ? { ...f, ...patch } : f))
    log(label, from, to, () => setFlags(fs => fs.map(f => f.key === key ? prev : f)))
  }

  return (
    <>
      <PageHeader eyebrow="Admin · ADM-14 · ADM-15" title="Config & flags"
        subtitle="Business rules, feature flags and experiments change without a code release. Every change is audit-logged and can be rolled back within 5 minutes." />

      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'config', label: 'Business configuration', icon: <SlidersHorizontal width={15} height={15} /> },
        { value: 'flags', label: 'Feature flags', icon: <ToggleRight width={15} height={15} />, count: flags.filter(f => f.on).length },
        { value: 'experiments', label: 'Experiments', icon: <FlaskConical width={15} height={15} />, count: EXPERIMENTS.length },
      ]} />

      <div className="grid g-main">
        <div>
          {tab === 'config' && (
            <Card pad={false} title="Business rules" actions={<span className="xs muted">Changing a brand rule (BR-01 to BR-16) needs leadership approval</span>}
              foot={
                <div className="row between">
                  <span className="small muted">{dirty.length ? `${dirty.length} unsaved change${dirty.length > 1 ? 's' : ''}` : 'No unsaved changes'}</span>
                  <div className="row">
                    <button className="btn btn-sm" disabled={!dirty.length} onClick={() => setDraft(saved)}>Discard</button>
                    <button className="btn btn-sm btn-primary" disabled={!dirty.length || invalid.length > 0} onClick={save}><Save />Save and publish</button>
                  </div>
                </div>
              }>
              {CONFIG.map(c => {
                const bad = invalid.includes(c)
                const isDirty = draft[c.key] !== saved[c.key]
                return (
                  <div key={c.key} className={'adm-cfg' + (isDirty ? ' dirty' : '')}>
                    <div>
                      <div className="row"><span className="strong">{c.label}</span><Badge tone="outline">{c.rule}</Badge></div>
                      <div className="xs muted mt-4">{c.help}</div>
                      <div className="adm-mono faint mt-4">{c.key}</div>
                    </div>
                    <div>
                      {c.kind === 'select' ? (
                        <select className="select" value={draft[c.key]} onChange={e => setDraft(d => ({ ...d, [c.key]: e.target.value }))} aria-label={c.label}>
                          {c.options!.map(o => <option key={o}>{o}</option>)}
                        </select>
                      ) : (
                        <div className="row" style={{ gap: 6 }}>
                          <input className={'input num' + (bad ? ' input-err' : '')} style={{ width: 80 }} inputMode="numeric" value={draft[c.key]} aria-label={c.label}
                            onChange={e => setDraft(d => ({ ...d, [c.key]: e.target.value.replace(/[^\d.]/g, '') }))} />
                          <span className="xs muted">{c.unit}</span>
                        </div>
                      )}
                      {bad && <div className="field-err">Allowed {c.min}–{c.max}</div>}
                    </div>
                    <div className="right">{isDirty ? <Badge tone="warn">Edited</Badge> : <Badge tone="ok">Live</Badge>}</div>
                  </div>
                )
              })}
            </Card>
          )}

          {tab === 'flags' && (
            <Card pad={false} title="Feature flags by release">
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Feature</th><th>Release</th><th style={{ width: 220 }}>Rollout</th><th>Audience</th><th>On</th></tr></thead>
                  <tbody>
                    {flags.map(f => (
                      <tr key={f.key}>
                        <td><div className="strong">{f.name}</div><div className="adm-mono faint">{f.key}</div></td>
                        <td><ReleaseTag r={f.release} /></td>
                        <td>
                          <div className="row" style={{ gap: 10 }}>
                            <input type="range" className="adm-range" min={0} max={100} step={5} value={f.rollout} disabled={!f.on} aria-label={`Rollout for ${f.name}`}
                              onChange={e => setFlags(fs => fs.map(x => x.key === f.key ? { ...x, rollout: Number(e.target.value) } : x))}
                              onPointerDown={() => { dragStart.current[f.key] = f.rollout }}
                              onPointerUp={e => {
                                const v = Number((e.target as HTMLInputElement).value)
                                const was = dragStart.current[f.key] ?? f.rollout
                                if (v !== was) log(`${f.name} rollout`, `${was}%`, `${v}%`, () => setFlags(fs => fs.map(x => x.key === f.key ? { ...x, rollout: was } : x)))
                              }} />
                            <span className="small strong num" style={{ width: 38 }}>{f.rollout}%</span>
                          </div>
                        </td>
                        <td className="small muted">{f.audience}</td>
                        <td><Toggle on={f.on} label={f.name} onChange={v => setFlag(f.key, { on: v }, f.name, f.on ? 'On' : 'Off', v ? 'On' : 'Off')} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {tab === 'experiments' && (
            <Card pad={false} title="Experiments">
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Experiment</th><th>Metric</th><th className="right">Control</th><th className="right">Variant</th><th className="right">Lift</th><th className="right">Confidence</th><th>Status</th></tr></thead>
                  <tbody>
                    {EXPERIMENTS.map(x => (
                      <tr key={x.name}>
                        <td className="strong" style={{ fontWeight: 500 }}>{x.name}</td>
                        <td className="small muted">{x.metric}</td>
                        <td className="right num">{x.a}%</td>
                        <td className="right num">{x.b}%</td>
                        <td className="right num up">{x.lift}</td>
                        <td className="right num">{x.conf}%</td>
                        <td><Badge tone={x.status === 'Shipped' ? 'ok' : x.status === 'Significant' ? 'info' : 'outline'}>{x.status}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{ padding: '12px 20px' }}><Callout tone="info">Experiments never vary brand rules: salary ranges, the Response Guarantee and "candidates never pay" are the same for everyone.</Callout></div>
            </Card>
          )}
        </div>

        <Card title={<span className="row"><History width={16} />Change history</span>} actions={<span className="xs muted">This session</span>}>
          {history.length === 0 && <p className="small muted">No changes yet. Edit a setting or a flag; it appears here with a 5-minute rollback window.</p>}
          {history.map(h => {
            const left = Math.max(0, ROLLBACK_MS - (now - h.at))
            const mm = Math.floor(left / 60000), ss = Math.floor((left % 60000) / 1000)
            return (
              <div key={h.id} className="list-item" style={{ alignItems: 'flex-start' }}>
                <div className="grow">
                  <div className="small strong">{h.what}</div>
                  <div className="xs muted"><span className="adm-mono">{h.from}</span> to <span className="adm-mono">{h.to}</span></div>
                  <div className="xs faint">{h.who} · {fmtTime(h.at)}</div>
                </div>
                {h.rolledBack ? <Badge>Rolled back</Badge> : left > 0 ? (
                  <button className="btn btn-sm" onClick={() => { h.undo(); setHistory(x => x.map(y => y.id === h.id ? { ...y, rolledBack: true } : y)); toast(`Rolled back: ${h.what}`) }}>
                    <RotateCcw />{mm}:{String(ss).padStart(2, '0')}
                  </button>
                ) : <Badge tone="outline">Locked</Badge>}
              </div>
            )
          })}
          <div className="divider" />
          <p className="xs muted">Every change is written to the tamper-evident audit log with actor, time, IP and before and after values.</p>
        </Card>
      </div>
    </>
  )
}
