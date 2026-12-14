import { Link, useNavigate } from 'react-router-dom'
import { BellRing, Play, Search, Trash } from 'lucide-react'
import { Badge, EmptyState, PageHeader, Segmented } from '../../components/ui'
import { useSkill } from '../../skillStore'
import { useStore } from '../../store'

/** Saved searches that can be rerun, with an optional daily or weekly alert (FR-S12). */
export default function Saved() {
  const nav = useNavigate()
  const { savedSearches, setAlert, deleteSearch, plan } = useSkill()
  const { toast } = useStore()
  const rerun = (q: string, place: string, r: number) =>
    nav(`/app/creator/search?${new URLSearchParams({ q, r: String(r), ...(place.startsWith('Near') ? {} : { place }) })}`)

  return (
    <div>
      <PageHeader title="Saved searches" subtitle="Rerun a search in one click, or get told when new listings match it."
        actions={<Link to="/app/creator" className="btn btn-primary"><Search />New search</Link>} />
      {savedSearches.length === 0 ? (
        <EmptyState icon={<BellRing />} title="No saved searches" action={<Link to="/app/creator" className="btn btn-primary">Search</Link>}>Use Save search on any results page.</EmptyState>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Search</th><th>Place</th><th>Radius</th><th>New</th><th>Alert</th><th /></tr></thead>
              <tbody>
                {savedSearches.map(s => (
                  <tr key={s.id}>
                    <td><span className="strong">“{s.query}”</span></td>
                    <td className="small">{s.place}</td>
                    <td className="small">{s.radiusKm} km</td>
                    <td>{s.newCount > 0 ? <Badge tone="role">{s.newCount} new</Badge> : <span className="xs muted">None</span>}</td>
                    <td>
                      <Segmented value={s.alert} onChange={v => { setAlert(s.id, v); toast(v === 'Off' ? 'Alert turned off' : <>You’ll get a <b>{v.toLowerCase()}</b> email when new listings match</>) }}
                        options={[{ value: 'Off', label: 'Off' }, { value: 'Daily', label: 'Daily' }, { value: 'Weekly', label: 'Weekly' }]} />
                    </td>
                    <td>
                      <div className="row" style={{ justifyContent: 'flex-end' }}>
                        <button className="btn btn-sm btn-primary" onClick={() => rerun(s.query, s.place, s.radiusKm)}><Play />Rerun</button>
                        <button className="btn btn-sm btn-ghost btn-icon" aria-label="Delete saved search" onClick={() => { deleteSearch(s.id); toast('Saved search deleted') }}><Trash /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card-foot xs muted">Each rerun counts as one search on your {plan} plan. Alerts check stored listings and never start a fresh collection on their own.</div>
        </div>
      )}
    </div>
  )
}
