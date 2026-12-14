import { useMemo, useState } from 'react'
import { Ban, CircleCheck, Database, LoaderCircle, Pause, Play, Plus, Radar, RefreshCw, ShieldCheck } from 'lucide-react'
import { Badge, Callout, Card, Modal, PageHeader, Progress, ReleaseTag, Segmented, Stat } from '../../components/ui'
import { inr } from '../../data/format'
import { SOURCES } from '../../data/skilliq'
import type { SourceDef, SourceKind, SourceStatus } from '../../data/skilliq'
import { useStore } from '../../store'
import { useSkill } from '../../skillStore'
import { FREQS, REFRESH_TIERS, RUNS } from './skilliqData'
import type { Run } from './skilliqData'

const STATUS_TONE: Record<SourceStatus, 'ok' | 'warn' | 'bad' | 'outline'> = { Approved: 'ok', 'Pending review': 'warn', Rejected: 'bad', Paused: 'outline' }
const RUN_TONE: Record<Run['status'], 'ok' | 'info' | 'bad' | 'dark' | 'warn'> = { Done: 'ok', Running: 'info', Failed: 'bad', Blocked: 'dark', Quarantined: 'warn' }
const KINDS: SourceKind[] = ['Official API', 'Public page', 'Maps and places', 'Provider-submitted']

type RunFilter = 'all' | 'Scheduled' | 'On-demand' | 'problems'

/** Approved-source register and collection run history (FR-M1, FR-D1 to FR-D4, FR-D14, CR-1, CR-2). */
export default function Sources() {
  const { toast } = useStore()
  const { job } = useSkill()
  const [sources, setSources] = useState<SourceDef[]>(SOURCES)
  const [runs, setRuns] = useState<Run[]>(RUNS)
  const [filter, setFilter] = useState<RunFilter>('all')
  const [tiers, setTiers] = useState(REFRESH_TIERS)
  const [approve, setApprove] = useState<SourceDef | null>(null)
  const [checks, setChecks] = useState({ terms: false, robots: false, legal: false })
  const [legalRef, setLegalRef] = useState('')
  const [addOpen, setAddOpen] = useState(false)
  const [draft, setDraft] = useState({ name: '', kind: 'Official API' as SourceKind, url: '', method: '' })

  const name = (id: string) => sources.find(s => s.id === id)?.name ?? id
  const spend = sources.reduce((a, s) => a + s.spent, 0)
  const budget = sources.reduce((a, s) => a + s.budget, 0)
  const shown = useMemo(() => runs.filter(r => filter === 'all' ? true : filter === 'problems' ? ['Failed', 'Blocked', 'Quarantined'].includes(r.status) : r.trigger === filter), [runs, filter])

  const setStatus = (id: string, status: SourceStatus) => setSources(ss => ss.map(s => s.id === id ? { ...s, status } : s))
  const nextId = () => `RUN-${8815 + runs.length - RUNS.length}`

  const runNow = (s: SourceDef) => {
    const id = nextId()
    if (s.status !== 'Approved') {
      setRuns(rs => [{ id, sourceId: s.id, trigger: 'Manual', market: 'Bengaluru', category: 'All categories', started: 'Just now', status: 'Blocked', fetched: 0, added: 0, updated: 0, retired: 0, quarantined: 0, note: 'Source is not on the approved register' }, ...rs])
      toast(`Blocked: ${s.name} is not on the approved register. Nothing was collected and the attempt is logged.`)
      return
    }
    setRuns(rs => [{ id, sourceId: s.id, trigger: 'Manual', market: 'Bengaluru', category: 'All categories', started: 'Just now', status: 'Running', fetched: 0, added: 0, updated: 0, retired: 0, quarantined: 0 }, ...rs])
    setTimeout(() => setRuns(rs => rs.map(r => r.id === id ? { ...r, status: 'Done', fetched: 312, added: 5, updated: 41, retired: 1 } : r)), 1600)
    toast(`${id} started on ${s.name}, within its ${s.rateLimit} rate limit`)
  }

  const doApprove = () => {
    if (!approve) return
    setStatus(approve.id, 'Approved')
    setSources(ss => ss.map(s => s.id === approve.id ? { ...s, terms: `Approved under ${legalRef || 'legal review'}; terms and robots recorded`, method: 'Public page collector', rateLimit: '0.5 req/s', budget: 5000 } : s))
    toast(`${approve.name} approved and added to the register. The decision is in the audit log.`)
    setApprove(null); setChecks({ terms: false, robots: false, legal: false }); setLegalRef('')
  }

  const addSource = () => {
    const id = 'new-' + Date.now()
    setSources(ss => [...ss, {
      id, name: draft.name.trim(), kind: draft.kind, status: 'Pending review', method: draft.method.trim() || 'To be confirmed by legal review',
      terms: `Proposed: ${draft.url.trim() || 'no URL given'}. No collection until approved.`, rateLimit: 'n/a', owner: 'Legal', budget: 0, spent: 0, refresh: 'n/a', listings: 0, lastRun: 'Never',
    }])
    toast(`${draft.name.trim()} added as Pending review. New sources are configuration, not a rebuild.`)
    setAddOpen(false); setDraft({ name: '', kind: 'Official API', url: '', method: '' })
  }

  return (
    <>
      <PageHeader
        eyebrow={<span className="row gap-4">Admin · SkillIQ <ReleaseTag r="P1" /></span>}
        title="Sources and collection runs"
        subtitle="Only approved sources run. Official APIs and licensed data come before page collection, and only publicly visible information is collected: no logins and no access-control bypass."
        actions={<button className="btn btn-primary" onClick={() => setAddOpen(true)}><Plus />Propose a source</button>}
      />

      <div className="grid g-4 mb-16">
        <Stat icon={<ShieldCheck />} label="Approved sources" value={sources.filter(s => s.status === 'Approved').length} hint="each with terms and method recorded" />
        <Stat icon={<Database />} label="Pending legal review" value={sources.filter(s => s.status === 'Pending review').length} hint="no collection until approved" />
        <Stat icon={<Ban />} label="Rejected" value={sources.filter(s => s.status === 'Rejected').length} hint="terms forbid automated collection" />
        <Stat label="Collection spend this month" value={inr(spend)} hint={`of ${inr(budget)} budget`} />
      </div>

      {job && (
        <div className="card card-pad mb-16 sq-job">
          <div className="row between wrap gap-12">
            <div className="row gap-12">
              <span className="sq-job-ic">{job.state === 'done' ? <CircleCheck /> : <Radar className={job.state === 'running' ? 'spin-slow' : ''} />}</span>
              <div>
                <div className="strong">On-demand collection · {job.skill}</div>
                <div className="xs muted">Triggered by a creator search with thin results · {job.sources.join(' · ')}</div>
              </div>
            </div>
            <div className="row gap-8">
              <Badge tone={job.state === 'done' ? 'ok' : job.state === 'failed' ? 'bad' : 'info'} icon={job.state === 'running' || job.state === 'queued' ? <LoaderCircle className="spin" /> : undefined}>{job.state}</Badge>
              <span className="small strong num">{job.found} new listing{job.found === 1 ? '' : 's'}</span>
            </div>
          </div>
        </div>
      )}

      {sources.some(s => s.budget > 0 && s.spent / s.budget >= 0.85) && (
        <div className="mb-16">
          <Callout tone="warn">
            {sources.filter(s => s.budget > 0 && s.spent / s.budget >= 0.85).map(s => s.name).join(', ')} {sources.filter(s => s.budget > 0 && s.spent / s.budget >= 0.85).length === 1 ? 'is' : 'are'} above 85% of the monthly request budget.
            A source pauses automatically at 100% and the data team is alerted.
          </Callout>
        </div>
      )}

      <Card title="Approved-source register" pad={false} actions={<span className="xs muted" title="FR-D1, CR-1">A collector cannot run against a source that is not approved</span>}>
        <div className="table-wrap">
          <table className="table">
            <thead><tr><th>Source</th><th>Status</th><th>Method and terms</th><th>Rate limit</th><th>Refresh</th><th className="right">Listings</th><th style={{ minWidth: 150 }}>Budget used</th><th>Owner</th><th /></tr></thead>
            <tbody>
              {sources.map(s => {
                const used = s.budget ? Math.round(s.spent / s.budget * 100) : 0
                return (
                  <tr key={s.id}>
                    <td>
                      <div className="small strong">{s.name}</div>
                      <div className="xs muted">{s.kind} · last run {s.lastRun}</div>
                    </td>
                    <td><Badge tone={STATUS_TONE[s.status]}>{s.status}</Badge></td>
                    <td style={{ maxWidth: 280 }}>
                      <div className="small">{s.method}</div>
                      <div className="xs muted">{s.terms}</div>
                    </td>
                    <td className="small nowrap">{s.rateLimit}</td>
                    <td className="small nowrap">{s.refresh}</td>
                    <td className="right num small">{s.listings.toLocaleString('en-IN')}</td>
                    <td>
                      {s.budget ? (
                        <>
                          <Progress value={used} thin color={used >= 85 ? '#b45309' : '#0e7490'} />
                          <div className="xs muted mt-4 num">{used}% · {inr(s.spent)} of {inr(s.budget)}</div>
                        </>
                      ) : <span className="xs muted">No budget</span>}
                    </td>
                    <td className="small muted nowrap">{s.owner}</td>
                    <td className="nowrap">
                      <div className="row gap-4" style={{ justifyContent: 'flex-end' }}>
                        {s.status === 'Approved' && s.kind !== 'Provider-submitted' && <>
                          <button className="btn btn-sm" onClick={() => runNow(s)}><RefreshCw />Run now</button>
                          <button className="btn btn-sm" onClick={() => { setStatus(s.id, 'Paused'); toast(`${s.name} paused. Scheduled runs are skipped until resumed.`) }}><Pause />Pause</button>
                        </>}
                        {s.status === 'Paused' && <button className="btn btn-sm" onClick={() => { setStatus(s.id, 'Approved'); toast(`${s.name} resumed`) }}><Play />Resume</button>}
                        {s.status === 'Pending review' && <>
                          <button className="btn btn-sm" onClick={() => runNow(s)} title="Shows that the guard blocks it"><RefreshCw />Test run</button>
                          <button className="btn btn-sm btn-primary" onClick={() => setApprove(s)}><ShieldCheck />Approve</button>
                        </>}
                        {s.status === 'Rejected' && <button className="btn btn-sm" onClick={() => runNow(s)} title="Shows that the guard blocks it"><Ban />Test run</button>}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid g-main-wide mt-16">
        <Card title="Run history" pad={false} actions={
          <Segmented value={filter} onChange={setFilter} options={[
            { value: 'all', label: 'All' }, { value: 'Scheduled', label: 'Scheduled' }, { value: 'On-demand', label: 'On-demand' }, { value: 'problems', label: 'Needs attention' },
          ]} />
        }>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Run</th><th>Source</th><th>Trigger</th><th>Status</th><th className="right">Fetched</th><th className="right">New</th><th className="right">Updated</th><th className="right">Retired</th><th className="right">Held</th></tr></thead>
              <tbody>
                {shown.map(r => (
                  <tr key={r.id}>
                    <td className="nowrap"><div className="adm-mono">{r.id}</div><div className="xs muted">{r.started}</div></td>
                    <td><div className="small">{name(r.sourceId)}</div><div className="xs muted">{r.market} · {r.category}</div>{r.note && <div className="xs muted">{r.note}</div>}</td>
                    <td className="small">{r.trigger}</td>
                    <td><Badge tone={RUN_TONE[r.status]} icon={r.status === 'Running' ? <LoaderCircle className="spin" /> : undefined}>{r.status}</Badge></td>
                    <td className="right num small">{r.fetched.toLocaleString('en-IN')}</td>
                    <td className="right num small">{r.added}</td>
                    <td className="right num small">{r.updated}</td>
                    <td className="right num small">{r.retired}</td>
                    <td className="right num small">{r.quarantined}</td>
                  </tr>
                ))}
                {shown.length === 0 && <tr><td colSpan={9} className="center muted" style={{ padding: 24 }}>No runs match this filter.</td></tr>}
              </tbody>
            </table>
          </div>
          <div className="card-foot xs muted">Every field of every listing traces to a raw record from one of these runs. Raw records are archived before parsing.</div>
        </Card>

        <Card title="Refresh tiers" actions={<span className="xs muted" title="FR-D3, BR-2.5">Editable without a rebuild</span>}>
          <div className="col" style={{ gap: 12 }}>
            {tiers.map((t, i) => (
              <div key={t.tier} className="sq-tier">
                <div className="grow">
                  <div className="small strong">{t.tier}</div>
                  <div className="xs muted">{t.what}{t.listings ? ` · ${t.listings.toLocaleString('en-IN')} listings` : ''}</div>
                </div>
                <select className="select" style={{ width: 130, height: 34 }} value={t.freq} aria-label={`${t.tier} frequency`}
                  onChange={e => setTiers(ts => ts.map((x, j) => j === i ? { ...x, freq: e.target.value } : x))}>
                  {FREQS.map(f => <option key={f}>{f}</option>)}
                </select>
              </div>
            ))}
          </div>
          <button className="btn btn-block mt-16" onClick={() => toast('Refresh tiers saved. The change is logged in the audit trail.')}>Save tiers</button>
          <p className="xs muted mt-12">Listings missing from every source for the retire period leave search results. Verified dates older than 30 days are marked on the card.</p>
        </Card>
      </div>

      <Modal open={!!approve} onClose={() => setApprove(null)} title={`Approve ${approve?.name ?? ''}`}
        subtitle="Each source is approved before use, with its terms, robots directives and permitted method recorded."
        footer={<>
          <button className="btn" onClick={() => setApprove(null)}>Cancel</button>
          <button className="btn btn-primary" disabled={!checks.terms || !checks.robots || !checks.legal || legalRef.trim().length < 4} onClick={doApprove}><ShieldCheck />Approve source</button>
        </>}>
        <div className="col" style={{ gap: 10 }}>
          {([
            ['terms', 'Terms of use reviewed and allow this method'],
            ['robots', 'robots directives recorded; rate limit set below the site’s stated limit'],
            ['legal', 'Legal sign-off for the Bengaluru market, with personal-data basis recorded'],
          ] as const).map(([k, label]) => (
            <label key={k} className="row gap-8 small" style={{ alignItems: 'flex-start' }}>
              <input type="checkbox" checked={checks[k]} onChange={e => setChecks(c => ({ ...c, [k]: e.target.checked }))} style={{ marginTop: 3 }} />{label}
            </label>
          ))}
          <div>
            <label className="label" htmlFor="legalref">Legal review reference</label>
            <input id="legalref" className="input" placeholder="For example: LEG-2026-114" value={legalRef} onChange={e => setLegalRef(e.target.value)} />
          </div>
        </div>
      </Modal>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Propose a source" subtitle="Sources are added by configuration. A new source starts as Pending review and collects nothing until legal approves it."
        footer={<>
          <button className="btn" onClick={() => setAddOpen(false)}>Cancel</button>
          <button className="btn btn-primary" disabled={draft.name.trim().length < 3} onClick={addSource}><Plus />Add as pending</button>
        </>}>
        <label className="label" htmlFor="sname">Name</label>
        <input id="sname" className="input mb-12" placeholder="For example: Regional music school directory" value={draft.name} onChange={e => setDraft(d => ({ ...d, name: e.target.value }))} />
        <label className="label" htmlFor="skind">Connector type</label>
        <select id="skind" className="select mb-12" value={draft.kind} onChange={e => setDraft(d => ({ ...d, kind: e.target.value as SourceKind }))}>
          {KINDS.map(k => <option key={k}>{k}</option>)}
        </select>
        <label className="label" htmlFor="surl">Address</label>
        <input id="surl" className="input mb-12" placeholder="musicschools.example" value={draft.url} onChange={e => setDraft(d => ({ ...d, url: e.target.value }))} />
        <label className="label" htmlFor="smethod">Proposed method</label>
        <input id="smethod" className="input" placeholder="Official API, licensed feed or public page collector" value={draft.method} onChange={e => setDraft(d => ({ ...d, method: e.target.value }))} />
        <div className="field-hint">Sources that forbid automated collection are used only through an official API, or not at all.</div>
      </Modal>
    </>
  )
}
