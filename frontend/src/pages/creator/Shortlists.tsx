import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Bookmark, Plus, Search, Trash, X } from 'lucide-react'
import { Badge, EmptyState, Modal, PageHeader } from '../../components/ui'
import { distKm, HOME } from '../../data/skilliq'
import { useSkill } from '../../skillStore'
import { useStore } from '../../store'
import { TypeTile, useListingActions, VerifiedAge } from './shared'

/** Shortlists with a private note per listing (FR-S11). A listing can sit in several lists. */
export default function Shortlists() {
  const nav = useNavigate()
  const { shortlists, listing, hidden, createShortlist, toggleShortlist, setNote, deleteShortlist } = useSkill()
  const { toast } = useStore()
  const actions = useListingActions()
  const [cur, setCur] = useState(shortlists[0]?.id ?? '')
  const [name, setName] = useState('')
  const [confirmDel, setConfirmDel] = useState(false)
  const list = shortlists.find(s => s.id === cur) ?? shortlists[0]

  return (
    <div>
      <PageHeader title="Shortlists" subtitle="Keep candidates for a need or a project. Notes are private to you." />
      <div className="cr-sl">
        <div className="card" style={{ padding: 8 }}>
          <div className="cr-listnav col" style={{ gap: 2 }}>
            {shortlists.map(s => (
              <button key={s.id} className={list?.id === s.id ? 'on' : ''} onClick={() => setCur(s.id)}>
                <Bookmark width={16} /><span className="grow truncate">{s.name}</span><span className="xs muted">{s.items.length}</span>
              </button>
            ))}
          </div>
          <div className="divider" style={{ margin: '8px 4px' }} />
          <form className="row" style={{ padding: 4 }} onSubmit={e => { e.preventDefault(); if (!name.trim()) return; const id = createShortlist(name.trim()); setCur(id); setName(''); toast(<>Created <b>{name.trim()}</b></>) }}>
            <input className="input" style={{ height: 34 }} placeholder="New shortlist" value={name} onChange={e => setName(e.target.value)} />
            <button className="btn btn-sm btn-icon" aria-label="Create shortlist" disabled={!name.trim()}><Plus /></button>
          </form>
        </div>

        {!list ? (
          <EmptyState icon={<Bookmark />} title="No shortlists yet" action={<Link to="/app/creator" className="btn btn-primary"><Search />Start a search</Link>}>Save listings from search results to compare them here.</EmptyState>
        ) : (
          <div className="card">
            <div className="card-head">
              <h3>{list.name} <span className="muted small">· {list.items.length} saved</span></h3>
              <div className="row">
                <Link to="/app/creator" className="btn btn-sm"><Search />Add from search</Link>
                <button className="btn btn-sm btn-ghost" onClick={() => setConfirmDel(true)} aria-label="Delete shortlist"><Trash /></button>
              </div>
            </div>
            {list.items.length === 0 ? (
              <EmptyState icon={<Bookmark />} title="This list is empty">Use Save on any search result to add it here.</EmptyState>
            ) : (
              <div className="list" style={{ padding: '4px 20px 12px' }}>
                {list.items.map(i => {
                  const l = listing(i.listingId)
                  if (!l) return null
                  const gone = hidden.includes(l.id)
                  return (
                    <div key={i.listingId} className="list-item" style={{ alignItems: 'flex-start', opacity: gone ? 0.55 : 1 }}>
                      <TypeTile l={l} size={40} />
                      <div className="grow col" style={{ gap: 6 }}>
                        <div className="row wrap gap-4">
                          <button className="btn btn-ghost btn-sm strong" style={{ padding: 0, height: 'auto', fontSize: 14 }} onClick={() => nav(`/app/creator/listing/${l.id}`)} disabled={gone}>{l.name}</button>
                          {l.claimed && <Badge tone="role">Claimed</Badge>}
                          {gone && <Badge tone="bad">Removed by request</Badge>}
                        </div>
                        <div className="xs muted">{l.skills.join(', ')} · {l.area} · {distKm(l, HOME)} km</div>
                        <div className="row wrap gap-4"><VerifiedAge days={l.verifiedDays} /></div>
                        <input className="input cr-note" placeholder="Private note" value={i.note} onChange={e => setNote(list.id, l.id, e.target.value)} />
                        {!gone && <div className="cr-actions" style={{ marginTop: 2 }}>{actions.buttons(l, { compact: true, inviteLabel: 'Invite to project' })}</div>}
                      </div>
                      <button className="btn btn-ghost btn-icon btn-sm" aria-label={`Remove ${l.name}`} onClick={() => { toggleShortlist(list.id, l.id); toast(<>Removed <b>{l.name}</b></>, () => toggleShortlist(list.id, l.id)) }}><X /></button>
                    </div>
                  )
                })}
              </div>
            )}
            <div className="card-foot row between small">
              <span className="muted">Turn a shortlist into a team: invite each person to a project role.</span>
              <Link to="/app/creator/projects" className="btn btn-sm btn-soft">Projects<ArrowRight /></Link>
            </div>
          </div>
        )}
      </div>

      <Modal open={confirmDel} onClose={() => setConfirmDel(false)} title={`Delete “${list?.name}”?`} subtitle="The listings themselves are not affected."
        footer={<><button className="btn" onClick={() => setConfirmDel(false)}>Cancel</button><button className="btn btn-danger" onClick={() => { if (list) { deleteShortlist(list.id); toast('Shortlist deleted'); setCur(shortlists.find(s => s.id !== list.id)?.id ?? '') } setConfirmDel(false) }}><Trash />Delete</button></>}>
        <p className="small muted">Notes in this list are deleted with it.</p>
      </Modal>
      {actions.modals}
    </div>
  )
}
