import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Ban, CircleCheck, EyeOff, Flag, Pencil, Search, ShieldX, Trash, Undo2, UserX, X } from 'lucide-react'
import { Badge, Callout, Card, EmptyState, PageHeader, Progress, ReleaseTag, Stat, Tabs } from '../../components/ui'
import { useStore } from '../../store'
import { useSkill } from '../../skillStore'
import type { Report } from '../../data/skilliq'
import { SlaTimer } from './parts'

type Tab = 'removals' | 'reports' | 'suppression'

const REPORT_TONE: Record<Report['state'], 'warn' | 'outline' | 'info' | 'dark' | 'bad'> = { Open: 'warn', Dismissed: 'outline', Edited: 'info', Hidden: 'dark', Suspended: 'bad' }

/** Removal requests, reports and the suppression list (FR-M4, FR-M5, FR-D11, CR-6, CR-7). */
export default function Removals() {
  const { toast } = useStore()
  const { removals, resolveRemoval, reports, actOnReport, listings, setHidden, suppressed } = useSkill()
  const [tab, setTab] = useState<Tab>('removals')
  const [probe, setProbe] = useState('')
  const [probeResult, setProbeResult] = useState<null | boolean>(null)

  const open = removals.filter(r => r.state === 'Hidden, in review')
  const openReports = reports.filter(r => r.state === 'Open')

  const act = (r: Report, state: Report['state']) => {
    actOnReport(r.id, state)
    if (state === 'Hidden' && r.kind === 'Listing') {
      const l = listings.find(x => x.name.toLowerCase() === r.target.toLowerCase())
      if (l) setHidden(l.id, true)
      toast(l ? `${r.target} hidden from search while the report is resolved` : `${r.target} marked hidden`)
      return
    }
    toast(state === 'Dismissed' ? `${r.id} dismissed with no change`
      : state === 'Edited' ? `Correction queued for ${r.target}; the provider is notified if the listing is claimed`
        : `${r.target} suspended. Pending invitations from this member are withdrawn.`)
  }

  const runProbe = () => {
    const v = probe.trim().toLowerCase()
    if (!v) return
    setProbeResult(suppressed.some(s => v.includes(s.toLowerCase()) || s.toLowerCase().includes(v)))
  }

  return (
    <>
      <PageHeader
        eyebrow={<span className="row gap-4">Admin · SkillIQ <ReleaseTag r="P1" /></span>}
        title="Removals, reports and suppression"
        subtitle="Anyone can ask for a listing to be removed without an account. The listing is hidden the moment the request arrives, and a completed removal can never be recreated by later collection."
      />

      <div className="grid g-4 mb-16">
        <Stat icon={<EyeOff />} label="Removal requests open" value={open.length} hint="listings already hidden" />
        <Stat icon={<CircleCheck />} label="Completed within 72 h" value="100%" hint="last 30 days · target 100%" />
        <Stat icon={<Flag />} label="Reports open" value={openReports.length} hint="listings and members" />
        <Stat icon={<ShieldX />} label="Suppression entries" value={suppressed.length} hint="checked on every write" />
      </div>

      <Tabs value={tab} onChange={setTab} tabs={[
        { value: 'removals', label: 'Removal requests', count: open.length },
        { value: 'reports', label: 'Reports', count: openReports.length },
        { value: 'suppression', label: 'Suppression list', count: suppressed.length },
      ]} />

      <div className="mt-16">
        {tab === 'removals' && (
          <Card pad={false}>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Request</th><th>Listing</th><th>Requester</th><th>Reason</th><th style={{ minWidth: 170 }}>72-hour limit</th><th>State</th><th /></tr></thead>
                <tbody>
                  {removals.map(r => {
                    const live = r.state === 'Hidden, in review'
                    return (
                      <tr key={r.id}>
                        <td className="nowrap"><div className="adm-mono">{r.id}</div><div className="xs muted">{r.submitted}</div></td>
                        <td><div className="small strong">{r.listingName}</div><div className="xs muted">{r.relation}</div></td>
                        <td className="small muted">{r.requester === 'Withheld' ? 'Withheld' : r.requester.replace(/^(.).*(@.*)$/, '$1•••$2')}</td>
                        <td className="small" style={{ maxWidth: 220 }}>{r.reason}</td>
                        <td>
                          {live ? (
                            <>
                              <Progress value={r.hoursOpen / 72 * 100} thin color={r.hoursOpen >= 54 ? '#b91c1c' : r.hoursOpen >= 36 ? '#b45309' : '#0e7490'} />
                              <div className="mt-4"><SlaTimer elapsed={r.hoursOpen} limit={72} /></div>
                            </>
                          ) : <span className="xs muted">Closed</span>}
                        </td>
                        <td><Badge tone={live ? 'warn' : r.state === 'Completed' ? 'ok' : 'outline'}>{r.state}</Badge></td>
                        <td className="nowrap">
                          {live && (
                            <div className="row gap-4" style={{ justifyContent: 'flex-end' }}>
                              <button className="btn btn-sm btn-primary" onClick={() => { resolveRemoval(r.id, true); toast(`${r.id} completed: listing deleted and its links added to the suppression list. The requester is told.`) }}><Trash />Approve and delete</button>
                              <button className="btn btn-sm" onClick={() => { resolveRemoval(r.id, false); toast(`${r.id} rejected: the listing is visible again and the requester gets the reason.`) }}><Undo2 />Reject</button>
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <div className="card-foot row between wrap gap-8">
              <span className="xs muted">Requests arrive from the public form, from a listing’s report link, and from providers removing their own listing.</span>
              <Link to="/remove" className="btn btn-sm">Open the public form</Link>
            </div>
          </Card>
        )}

        {tab === 'reports' && (openReports.length === 0 && reports.length === 0 ? <Card><EmptyState icon={<Flag />} title="No reports" /></Card> : (
          <Card pad={false}>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Report</th><th>Target</th><th>Reason</th><th>From</th><th>State</th><th /></tr></thead>
                <tbody>
                  {reports.map(r => (
                    <tr key={r.id}>
                      <td className="nowrap"><div className="adm-mono">{r.id}</div><div className="xs muted">{r.time}</div></td>
                      <td><div className="small strong">{r.target}</div><div className="xs muted">{r.kind}</div></td>
                      <td className="small" style={{ maxWidth: 260 }}>
                        {r.reason}
                        {/merged/i.test(r.reason) && <div className="mt-4"><Link to="/app/admin/review" className="xs strong">Open the merge review</Link></div>}
                      </td>
                      <td className="small muted">{r.by}</td>
                      <td><Badge tone={REPORT_TONE[r.state]}>{r.state}</Badge></td>
                      <td className="nowrap">
                        {r.state === 'Open' && (
                          <div className="row gap-4" style={{ justifyContent: 'flex-end' }}>
                            <button className="btn btn-sm" onClick={() => act(r, 'Dismissed')}><X />Dismiss</button>
                            {r.kind === 'Listing' && <button className="btn btn-sm" onClick={() => act(r, 'Edited')}><Pencil />Edit</button>}
                            {r.kind === 'Listing' && <button className="btn btn-sm" onClick={() => act(r, 'Hidden')}><EyeOff />Hide</button>}
                            {r.kind === 'Member' && <button className="btn btn-sm" onClick={() => act(r, 'Suspended')}><UserX />Suspend</button>}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="card-foot xs muted">Every action is logged. Invitation spam reports also lower the sender’s daily invitation limit.</div>
          </Card>
        ))}

        {tab === 'suppression' && (
          <div className="grid g-main-wide">
            <Card title="Suppression list" pad={false}>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Identifier</th><th>Type</th></tr></thead>
                  <tbody>
                    {suppressed.map((s, i) => (
                      <tr key={s + i}>
                        <td className="adm-mono">{s}</td>
                        <td className="small muted">{s.includes('/') ? 'Source link' : s.includes('.') ? 'Domain' : 'Name and place'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="card-foot xs muted">Removed identifiers stay here so later collection cannot bring a listing back.</div>
            </Card>
            <Card title="Test an identifier">
              <p className="small muted">The collector checks every write against this list. Paste a link to see what would happen.</p>
              <div className="row gap-8 mt-12">
                <div className="input-wrap grow">
                  <Search />
                  <input className="input" placeholder="maps.example/place/northside-drums" value={probe} onChange={e => { setProbe(e.target.value); setProbeResult(null) }}
                    onKeyDown={e => { if (e.key === 'Enter') runProbe() }} aria-label="Identifier to test" />
                </div>
                <button className="btn" onClick={runProbe}>Check</button>
              </div>
              {probeResult !== null && (
                <div className="mt-12">
                  {probeResult
                    ? <Callout tone="bad" icon={<Ban />}>Blocked. This identifier is on the suppression list, so no listing will be created from it.</Callout>
                    : <Callout tone="ok">Allowed. Nothing on the suppression list matches this identifier.</Callout>}
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </>
  )
}
