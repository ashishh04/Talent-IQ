import { CSSProperties, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowRight, BadgeCheck, CircleCheck, EyeOff, Link2, MapPin, Search, ShieldCheck, Trash, X } from 'lucide-react'
import Logo from '../../components/Logo'
import ProductBar from '../../components/ProductBar'
import { Badge, Callout, Segmented } from '../../components/ui'
import { sourceById } from '../../data/skilliq'
import type { Listing, RemovalRequest } from '../../data/skilliq'
import { useSkill } from '../../skillStore'
import './forms.css'

/** Public removal form: anyone, no account (BR-6.1, FR-C11, PRD journey 3.4). */

type Relation = RemovalRequest['relation']
const RELATIONS: { k: Relation; t: string; d: string }[] = [
  { k: 'I control a source', t: 'It is about me or my business', d: 'You run one of the pages the listing was built from' },
  { k: 'Someone else', t: 'It is about someone else', d: 'For example a wrong person, a merged listing or a closed business' },
  { k: 'Legal or privacy request', t: 'Legal or privacy request', d: 'A request under data protection or other law' },
]

const BRAND = { '--role': '#db2777', '--role-soft': '#fdf2f8' } as CSSProperties

export default function Removal() {
  const [params] = useSearchParams()
  const { listings, hidden, requestRemoval, removals } = useSkill()
  const pre = listings.find(l => l.id === params.get('listing'))

  const [mode, setMode] = useState<'name' | 'link'>('name')
  const [query, setQuery] = useState(pre?.name ?? '')
  const [link, setLink] = useState('')
  const [picked, setPicked] = useState<Listing | undefined>(pre)
  const [relation, setRelation] = useState<Relation>('I control a source')
  const [reason, setReason] = useState('')
  const [email, setEmail] = useState('')
  const [accurate, setAccurate] = useState(false)
  const [tried, setTried] = useState(false)
  const [doneId, setDoneId] = useState<string | null>(null)

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2 || picked?.name.toLowerCase() === q) return []
    return listings.filter(l => l.name.toLowerCase().includes(q) || l.skills.some(s => s.toLowerCase().includes(q))).slice(0, 6)
  }, [query, listings, picked])

  const fromLink = (v: string) => {
    setLink(v)
    const u = v.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/$/, '')
    if (u.length < 6) return setPicked(undefined)
    setPicked(listings.find(l => l.contactRoute.url.toLowerCase().includes(u) || l.sources.some(s => s.url.toLowerCase().includes(u) || u.includes(s.url.toLowerCase()))))
  }

  const errors = {
    listing: !picked ? 'Find the listing by name or paste a link to it.' : '',
    reason: relation !== 'I control a source' && reason.trim().length < 8 ? 'Tell us briefly why it should be removed.' : '',
    email: email && !/^\S+@\S+\.\S+$/.test(email) ? 'That email does not look right.' : '',
    accurate: !accurate ? 'Please confirm the information is accurate.' : '',
  }
  const valid = !Object.values(errors).some(Boolean)
  const alreadyHidden = picked && hidden.includes(picked.id)
  const done = removals.find(r => r.id === doneId)

  const submit = () => {
    setTried(true)
    if (!valid || !picked) return
    const id = requestRemoval({
      listingId: picked.id, listingName: picked.name, requester: email.trim() || 'Not given', relation,
      reason: reason.trim() || 'Asked by someone who controls a source',
    })
    setDoneId(id)
    window.scrollTo(0, 0)
  }
  const reset = () => {
    setDoneId(null); setPicked(undefined); setQuery(''); setLink(''); setReason(''); setEmail(''); setAccurate(false); setTried(false)
  }

  return (
    <div style={BRAND} className="sf-page">
      <ProductBar />
      <header className="sf-head">
        <Link to="/skilliq" className="row gap-8 bold"><Logo size={26} product="skill" />SkillIQ</Link>
        <span className="badge badge-outline">No account needed</span>
      </header>

      <main className="sf-wrap">
        <div className="sf-title">
          <h1>{done ? 'Your request is in' : 'Remove a listing'}</h1>
          <p className="muted">{done
            ? 'The listing is already hidden from search. We complete the removal within 72 hours.'
            : 'SkillIQ links to public pages so creators can find people and places nearby. If a listing is about you, or is wrong, ask us to remove it. It is hidden the moment you submit.'}</p>
        </div>

        <div className="sf-grid">
          <section className="card card-pad">
            {done ? (
              <>
                <div className="row gap-12">
                  <span className="sf-done"><CircleCheck /></span>
                  <div>
                    <div className="xs muted">Reference</div>
                    <div className="bold" style={{ fontSize: 20 }}>{done.id}</div>
                  </div>
                  <span className="grow" />
                  <Badge tone="warn" icon={<EyeOff />}>Hidden, in review</Badge>
                </div>
                <div className="sf-sum mt-16">
                  <div><span className="xs muted">Listing</span><div className="small strong">{done.listingName}</div></div>
                  <div><span className="xs muted">Your relation</span><div className="small strong">{done.relation}</div></div>
                  <div><span className="xs muted">Updates to</span><div className="small strong">{done.requester === 'Not given' ? 'No email given' : done.requester}</div></div>
                </div>
                <div className="tl mt-24" style={{ '--role': '#db2777', '--role-soft': '#fdf2f8' } as CSSProperties}>
                  <div className="tl-item done"><span className="tl-dot" /><div className="small strong">Hidden from search</div><div className="xs muted">Now · {done.submitted}</div></div>
                  <div className="tl-item now"><span className="tl-dot" /><div className="small strong">Reviewed by an administrator</div><div className="xs muted">Within 72 hours</div></div>
                  <div className="tl-item"><span className="tl-dot" /><div className="small strong">Deleted and added to the suppression list</div><div className="xs muted">Later collection will not bring it back</div></div>
                  <div className="tl-item"><span className="tl-dot" /><div className="small strong">We tell you it is complete</div><div className="xs muted">{done.requester === 'Not given' ? 'Check back with your reference number' : 'By email'}</div></div>
                </div>
                <div className="row wrap mt-24">
                  <button className="btn" onClick={reset}>Request another removal</button>
                  <Link className="btn btn-primary" to="/skilliq">Back to SkillIQ <ArrowRight /></Link>
                </div>
              </>
            ) : (
              <>
                <div className="sf-sect">
                  <div className="sf-num">1</div>
                  <div className="grow">
                    <div className="row between wrap">
                      <h3>Which listing?</h3>
                      <Segmented value={mode} onChange={v => { setMode(v); setPicked(undefined); setQuery(''); setLink('') }}
                        options={[{ value: 'name' as const, label: 'Search by name' }, { value: 'link' as const, label: 'Paste a link' }]} />
                    </div>
                    {mode === 'name' ? (
                      <div className="sf-combo mt-12">
                        <div className="input-wrap">
                          <Search />
                          <input className={'input' + (tried && errors.listing ? ' input-err' : '')} placeholder="Name of the person, business or studio" value={query}
                            onChange={e => { setQuery(e.target.value); setPicked(undefined) }} aria-label="Listing name" />
                        </div>
                        {matches.length > 0 && (
                          <div className="sf-options" role="listbox">
                            {matches.map(l => (
                              <button key={l.id} role="option" aria-selected={false} onClick={() => { setPicked(l); setQuery(l.name) }}>
                                <span className="small strong">{l.name}</span>
                                <span className="xs muted">{l.type} · {l.skills.join(', ')} · {l.area}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="input-wrap mt-12">
                        <Link2 />
                        <input className={'input' + (tried && errors.listing ? ' input-err' : '')} placeholder="For example kabirmenon.example or a SkillIQ listing link" value={link}
                          onChange={e => fromLink(e.target.value)} aria-label="Link to the listing or one of its sources" />
                      </div>
                    )}
                    {mode === 'link' && link.length >= 6 && !picked && <div className="field-hint">No listing uses that link. Try searching by name.</div>}
                    {tried && errors.listing && <div className="field-err">{errors.listing}</div>}

                    {picked && (
                      <div className="sf-picked mt-12">
                        <div className="grow">
                          <div className="row wrap" style={{ gap: 6 }}>
                            <span className="strong">{picked.name}</span>
                            {picked.claimed && <Badge tone="ok" icon={<BadgeCheck />}>Claimed</Badge>}
                          </div>
                          <div className="xs muted mt-4 row gap-4"><MapPin width={12} />{picked.type} · {picked.area} · {picked.skills.join(', ')}</div>
                          <div className="xs muted mt-4">Built from: {picked.sources.map(s => `${sourceById(s.sourceId).name} (${s.url})`).join('; ')}</div>
                        </div>
                        <button className="btn btn-ghost btn-icon btn-sm" aria-label="Clear" onClick={() => { setPicked(undefined); setQuery(''); setLink('') }}><X /></button>
                      </div>
                    )}
                    {alreadyHidden && <div className="mt-8"><Callout tone="info">This listing is already hidden while a request is reviewed. You can still add yours.</Callout></div>}
                  </div>
                </div>

                <div className="sf-sect">
                  <div className="sf-num">2</div>
                  <div className="grow">
                    <h3>How are you connected to it?</h3>
                    <div className="col mt-12" style={{ gap: 8 }}>
                      {RELATIONS.map(r => (
                        <label key={r.k} className={'sf-radio' + (relation === r.k ? ' on' : '')}>
                          <input type="radio" name="rel" checked={relation === r.k} onChange={() => setRelation(r.k)} />
                          <span><span className="small strong" style={{ display: 'block' }}>{r.t}</span><span className="xs muted">{r.d}</span></span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="sf-sect">
                  <div className="sf-num">3</div>
                  <div className="grow">
                    <h3>Reason {relation === 'I control a source' && <span className="xs muted" style={{ fontWeight: 500 }}>(optional)</span>}</h3>
                    <textarea className={'textarea mt-12' + (tried && errors.reason ? ' input-err' : '')} placeholder="For example: this studio closed in October, or this is not me" value={reason} onChange={e => setReason(e.target.value)} aria-label="Reason" />
                    {tried && errors.reason && <div className="field-err">{errors.reason}</div>}
                  </div>
                </div>

                <div className="sf-sect">
                  <div className="sf-num">4</div>
                  <div className="grow">
                    <h3>Email for updates <span className="xs muted" style={{ fontWeight: 500 }}>(optional)</span></h3>
                    <input className={'input mt-12' + (errors.email ? ' input-err' : '')} type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} aria-label="Email for updates" />
                    {errors.email ? <div className="field-err">{errors.email}</div> : <div className="field-hint">Used only to tell you when the removal is complete, then deleted.</div>}
                  </div>
                </div>

                <label className="sf-check mt-8">
                  <input type="checkbox" checked={accurate} onChange={e => setAccurate(e.target.checked)} />
                  <span className="small">The information I gave is accurate to the best of my knowledge.</span>
                </label>
                {tried && errors.accurate && <div className="field-err">{errors.accurate}</div>}

                <button className="btn btn-primary btn-lg btn-block mt-16" onClick={submit}><Trash />Hide now and request removal</button>
                <p className="xs muted center mt-8">The listing disappears from search as soon as you submit.</p>
              </>
            )}
          </section>

          <aside className="col" style={{ gap: 16 }}>
            <div className="card card-pad">
              <h3>What happens next</h3>
              <div className="col small mt-12" style={{ gap: 10 }}>
                <div className="row-top"><EyeOff width={16} color="var(--role)" style={{ flex: 'none', marginTop: 2 }} />Hidden from search the moment you submit.</div>
                <div className="row-top"><ShieldCheck width={16} color="var(--role)" style={{ flex: 'none', marginTop: 2 }} />An administrator completes it within 72 hours.</div>
                <div className="row-top"><Trash width={16} color="var(--role)" style={{ flex: 'none', marginTop: 2 }} />Its links go on a suppression list, so later collection cannot recreate it.</div>
              </div>
            </div>
            <div className="card card-pad">
              <h3>Is it your listing?</h3>
              <p className="small muted mt-8">If the details are only wrong, you can claim the listing instead and correct it yourself. Claiming is free.</p>
              <Link className="btn btn-sm mt-12" to="/app/provider/claim"><BadgeCheck />Claim instead</Link>
            </div>
            <div className="card card-pad">
              <h3>What SkillIQ never stores</h3>
              <p className="small muted mt-8">Private phone numbers, private email addresses, home addresses, anything behind a login, or anything about people under 18. Every listing links back to the public page it came from.</p>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
