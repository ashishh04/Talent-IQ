import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Ban, CircleCheck, Download, Eye, EyeOff, RotateCcw, ShieldCheck, Trash, UserX } from 'lucide-react'
import { Badge, Callout, Card, Modal, PageHeader, Toggle } from '../../components/ui'
import { sourceById } from '../../data/skilliq'
import { useStore } from '../../store'
import { usePv } from './state'
import { ME, MY_ID, Req, useMe } from './shared'

const STORED = ['Name as shown on your public pages', 'Skills and a short summary', 'Area and how precisely to show it', 'Links to the sources and your contact route', 'When each source was last checked']
const NEVER = ['Private phone numbers', 'Private email addresses', 'Home addresses', 'Anything behind a login', 'Data about anyone under 18']

export default function Privacy() {
  const { me, isHidden, setHidden, removals, requestRemoval, resolveRemoval, suppressed, unsuppress, myInvites, myProjects } = useMe()
  const { toast } = useStore()
  const { restored, markRestored } = usePv()
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteAsked, setDeleteAsked] = useState(false)

  const myRemoval = removals.find(r => r.listingId === MY_ID)
  const removed = isHidden && myRemoval && myRemoval.state !== 'Rejected' && !restored.includes(myRemoval.id)
  const suppressedHere = me.sources.filter(s => suppressed.includes(s.url))

  // A claimed owner's removal completes at once and adds the sources to the suppression list (FR-C7).
  useEffect(() => {
    if (!pendingId) return
    const r = removals.find(x => x.id === pendingId)
    if (r && r.state === 'Hidden, in review') { resolveRemoval(pendingId, true); setPendingId(null) }
  }, [pendingId, removals, resolveRemoval])

  const remove = () => {
    const id = requestRemoval({
      listingId: MY_ID, listingName: me.name, requester: me.claimed ? `${ME} (claimed owner)` : ME,
      relation: 'I control a source', reason: 'Owner asked for the listing to be removed',
    })
    if (me.claimed) setPendingId(id)
    setConfirmOpen(false)
    setTyped('')
    toast(me.claimed ? `Listing removed (${id}). Later collection will not bring it back.` : `Removal requested (${id}). Your listing is hidden now.`)
  }

  const exportData = () => {
    const data = { exported: new Date().toISOString(), listing: me, invitations: myInvites, projects: myProjects.map(p => ({ id: p.id, title: p.title, role: p.members.find(m => m.listingId === MY_ID)?.roleId })) }
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'skilliq-my-data.json'
    a.click()
    URL.revokeObjectURL(url)
    toast('Your data was exported as skilliq-my-data.json')
  }

  return (
    <>
      <PageHeader eyebrow="SkillIQ · Provider" title="Privacy and removal"
        subtitle={<>Hide your listing or remove it in one step. A removed listing goes on the suppression list, so later collection cannot bring it back. <Req id="FR-C7" /></>} />

      <div className="grid g-main">
        <div className="col" style={{ gap: 16 }}>
          <Card title="Listing visibility" actions={removed ? <Badge tone="bad">Removed</Badge> : isHidden ? <Badge tone="warn">Hidden</Badge> : <Badge tone="ok">Visible in search</Badge>}>
            {removed ? (
              <>
                <Callout tone="ok" icon={<CircleCheck />}>
                  {myRemoval.state === 'Completed'
                    ? <>Removed ({myRemoval.id}). The listing is deleted and {suppressedHere.length || me.sources.length} source link{(suppressedHere.length || me.sources.length) > 1 ? 's are' : ' is'} on the suppression list.</>
                    : <>Removal {myRemoval.id} is in review. Your listing is hidden now, and an administrator completes the request within 72 hours.</>}
                </Callout>
                <div className="tl mt-16">
                  <div className="tl-item done"><span className="tl-dot" /><div className="small strong">Hidden from search</div><div className="xs muted">{myRemoval.submitted}</div></div>
                  <div className={'tl-item ' + (myRemoval.state === 'Completed' ? 'done' : 'now')}><span className="tl-dot" /><div className="small strong">{me.claimed ? 'Confirmed as the claimed owner' : 'Administrator review'}</div><div className="xs muted">{myRemoval.state === 'Completed' ? 'Done' : 'Within 72 hours'}</div></div>
                  <div className={'tl-item ' + (myRemoval.state === 'Completed' ? 'done' : '')}><span className="tl-dot" /><div className="small strong">Deleted and suppressed</div><div className="xs muted">Later collection will not bring it back</div></div>
                </div>
                <div className="pv-demo mt-16">
                  <div className="xs muted grow">Demo only: bring the listing back so you can keep exploring. In the live product, a removal is final.</div>
                  <button className="btn btn-sm" onClick={() => { markRestored(myRemoval.id); unsuppress(me.sources.map(x => x.url)); setHidden(MY_ID, false); toast('Demo restored: your listing is visible again') }}><RotateCcw />Restore demo</button>
                </div>
              </>
            ) : (
              <>
                <div className="row between">
                  <div className="row-top">
                    {isHidden ? <EyeOff width={18} color="var(--warn)" style={{ flex: 'none', marginTop: 2 }} /> : <Eye width={18} color="var(--ok)" style={{ flex: 'none', marginTop: 2 }} />}
                    <div><div className="small strong">Show my listing in search</div><div className="xs muted">Hiding is instant and reversible. Your projects and messages stay as they are.</div></div>
                  </div>
                  <Toggle on={!isHidden} label="Show my listing in search" onChange={v => {
                    setHidden(MY_ID, !v)
                    toast(v ? 'Your listing is visible again' : 'Your listing is hidden from search', () => setHidden(MY_ID, v))
                  }} />
                </div>
                <div className="divider" />
                <div className="row between wrap">
                  <div><div className="small strong">Remove my listing</div><div className="xs muted">{me.claimed ? 'Deletes it at once and suppresses its sources.' : 'Hides it at once. An administrator completes the removal within 72 hours.'}</div></div>
                  <button className="btn btn-danger btn-sm" onClick={() => setConfirmOpen(true)}><Trash />Remove listing</button>
                </div>
              </>
            )}
          </Card>

          <Card title="Your data">
            <div className="row between wrap">
              <div><div className="small strong">Export my data</div><div className="xs muted">Your listing, invitations and project memberships as a JSON file</div></div>
              <button className="btn btn-sm" onClick={exportData}><Download />Export</button>
            </div>
            <div className="divider" />
            <div className="row between wrap">
              <div><div className="small strong">Delete my account</div><div className="xs muted">Deletes your account and listing. Completed within 72 hours. <Req id="FR-A5" /></div></div>
              {deleteAsked ? <Badge tone="warn">Requested · within 72 h</Badge> : <button className="btn btn-sm" onClick={() => setDeleteOpen(true)}><UserX />Request deletion</button>}
            </div>
          </Card>

          <Card title="Sources on your listing">
            <div className="col" style={{ gap: 8 }}>
              {me.sources.map(s => (
                <div key={s.sourceId} className="row between pv-src">
                  <span className="grow"><span className="small strong" style={{ display: 'block' }}>{sourceById(s.sourceId).name}</span><span className="xs muted">{s.url} · {sourceById(s.sourceId).method}</span></span>
                  {suppressed.includes(s.url) ? <Badge tone="bad" icon={<Ban />}>Suppressed</Badge> : <Badge tone="outline">Linked</Badge>}
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="col" style={{ gap: 16 }}>
          <Card title="What SkillIQ keeps">
            <div className="col small" style={{ gap: 7 }}>
              {STORED.map(s => <div key={s} className="row-top"><CircleCheck width={15} color="var(--ok)" style={{ flex: 'none', marginTop: 2 }} />{s}</div>)}
            </div>
            <div className="xs muted mt-8">Only the minimum needed to search and rank. Everything else stays on your own pages. <Req id="CR-4" /></div>
          </Card>
          <Card title="What SkillIQ never stores">
            <div className="col small" style={{ gap: 7 }}>
              {NEVER.map(s => <div key={s} className="row-top"><Ban width={15} color="var(--bad)" style={{ flex: 'none', marginTop: 2 }} />{s}</div>)}
            </div>
            <div className="xs muted mt-8">Dropped at collection, before anything is saved. <Req id="CR-5" /></div>
          </Card>
          <Callout tone="info" icon={<ShieldCheck />}>Not a member? Anyone can ask for a listing to be removed with the <Link to={`/remove?listing=${MY_ID}`} className="strong" style={{ textDecoration: 'underline' }}>public removal form</Link>. No account needed.</Callout>
        </div>
      </div>

      <Modal open={confirmOpen} onClose={() => { setConfirmOpen(false); setTyped('') }} title="Remove your listing?"
        subtitle={me.claimed ? 'This deletes the listing at once. Its source links go on the suppression list, so later collection will not recreate it.' : 'Your listing is hidden at once. An administrator completes the removal within 72 hours.'}
        footer={<>
          <button className="btn" onClick={() => { setConfirmOpen(false); setTyped('') }}>Keep my listing</button>
          <button className="btn btn-danger" disabled={typed.trim().toLowerCase() !== 'remove'} onClick={remove}><Trash />Remove listing</button>
        </>}>
        <Callout tone="warn">Creators will no longer find you in search. Projects you joined keep your past messages. If you only want a break, hide the listing instead.</Callout>
        <label className="label mt-16" htmlFor="pv-confirm">Type <b>remove</b> to confirm</label>
        <input id="pv-confirm" className="input" value={typed} onChange={e => setTyped(e.target.value)} autoComplete="off" />
      </Modal>

      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Delete your IQ account?"
        subtitle="Your SkillIQ listing and your Talent-IQ profile share one account. Deleting it removes both within 72 hours."
        footer={<>
          <button className="btn" onClick={() => setDeleteOpen(false)}>Cancel</button>
          <button className="btn btn-danger" onClick={() => { setDeleteAsked(true); setDeleteOpen(false); toast('Deletion requested. We will confirm by email within 72 hours.') }}>Request deletion</button>
        </>}>
        <p className="small muted">You can export your data first. Ratings you gave stay anonymous; ratings about you are deleted.</p>
      </Modal>
    </>
  )
}
