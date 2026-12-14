import { useMemo, useState } from 'react'
import { IdCard, Link2, Lock, RotateCcw, Save, Unlink, X } from 'lucide-react'
import CityMap from '../../components/CityMap'
import { AIExplain, Callout, Card, Modal, PageHeader, Segmented, Toggle, VerifyBadge } from '../../components/ui'
import { AREAS, CATEGORIES, areaByName, sourceById } from '../../data/skilliq'
import type { Listing, Precision } from '../../data/skilliq'
import { useStore } from '../../store'
import { allSources, ClaimGate, ListingPreview, MY_ID, PRECISION_LABEL, Req, useMe } from './shared'

const CITY_CENTER = { x: 52, y: 38 }
const PHONE = /(\+?\d[\d\s-]{8,}\d)/
const FREE_MAIL = /[\w.+-]+@(gmail|yahoo|outlook|hotmail|proton|icloud|rediffmail)\./i

/** Skills on Kabir's Talent Passport, from the same IQ account (the shared skills graph). */
const PASSPORT = [
  { skill: 'Music production', level: 'assessed' as const, how: 'Adaptive assessment, 12 Oct 2026, score 86' },
  { skill: 'Audio mixing', level: 'assessed' as const, how: 'Adaptive assessment, 3 Sep 2026, score 79' },
  { skill: 'Sound design', level: 'self' as const, how: 'Self-declared. Only verified skills can show on SkillIQ.' },
]

interface Draft {
  skills: string[]; speciality: string; summary: string; area: string; precision: Precision
  contactLabel: string; contactUrl: string; availability: string; remoteOk: boolean; visible: string[]
}
const toDraft = (l: Listing): Draft => ({
  skills: l.skills, speciality: l.speciality ?? '', summary: l.summary, area: areaByName(l.area) ? l.area : 'Indiranagar', precision: l.precision,
  contactLabel: l.contactRoute.label, contactUrl: l.contactRoute.url, availability: l.availability ?? '', remoteOk: l.remoteOk,
  visible: l.sources.map(s => s.sourceId),
})

export default function ListingEditor() {
  const { me, updateListing } = useMe()
  const { toast } = useStore()
  const [draft, setDraft] = useState<Draft>(() => toDraft(me))
  const [passportOpen, setPassportOpen] = useState(false)
  const [pick, setPick] = useState('Music production')
  const locked = !me.claimed
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft(d => ({ ...d, [k]: v }))

  const sources = allSources(me)
  const errors: Partial<Record<keyof Draft, string>> = {}
  if (!draft.skills.length) errors.skills = 'Add at least one skill.'
  if (draft.summary.length > 280) errors.summary = 'Keep it under 280 characters.'
  if (!draft.contactUrl.trim()) errors.contactUrl = 'Add the page where you accept enquiries.'
  else if (PHONE.test(draft.contactUrl)) errors.contactUrl = 'Phone numbers are never stored. Link a page where you accept enquiries instead.'
  else if (FREE_MAIL.test(draft.contactUrl)) errors.contactUrl = 'Private email addresses are never stored. Link a page or an address at your business domain.'
  if (!draft.visible.length) errors.visible = 'Keep at least one source visible. Every result shows where it came from.'

  const preview: Listing = useMemo(() => {
    const a = areaByName(draft.area)
    const pos = draft.precision === 'city' ? CITY_CENTER : a ? { x: a.x + 1, y: a.y - 2 } : { x: me.x, y: me.y }
    return {
      ...me, skills: draft.skills, speciality: draft.speciality || undefined, summary: draft.summary,
      area: draft.precision === 'city' ? 'Bengaluru' : draft.area, precision: draft.precision, x: pos.x, y: pos.y,
      contactRoute: { label: draft.contactLabel, url: draft.contactUrl }, availability: draft.availability || undefined, remoteOk: draft.remoteOk,
      sources: sources.filter(s => draft.visible.includes(s.sourceId)),
    }
  }, [draft, me, sources])

  const dirty = JSON.stringify(toDraft(preview)) !== JSON.stringify(toDraft(me))
  const valid = Object.keys(errors).length === 0

  const save = () => {
    const prev = me
    updateListing(MY_ID, {
      skills: preview.skills, speciality: preview.speciality, summary: preview.summary, area: preview.area, x: preview.x, y: preview.y,
      precision: preview.precision, contactRoute: preview.contactRoute, availability: preview.availability, remoteOk: preview.remoteOk,
      sources: preview.sources, verifiedDays: 0,
    })
    toast('Listing saved. Creators see your changes now.', () => { updateListing(MY_ID, prev); setDraft(toDraft(prev)) })
  }

  const specialities = CATEGORIES.flatMap(c => c.skills).filter(s => draft.skills.includes(s.name)).flatMap(s => s.specialities)

  return (
    <>
      <PageHeader eyebrow="SkillIQ · Provider" title="My listing"
        subtitle={<>Your edits override anything SkillIQ collected. Changes show in search as soon as you save. <Req id="FR-C6" /></>}
        actions={!locked && <>
          <button className="btn" disabled={!dirty} onClick={() => setDraft(toDraft(me))}><RotateCcw />Discard</button>
          <button className="btn btn-primary" disabled={!dirty || !valid} onClick={save}><Save />Save changes</button>
        </>} />

      {locked && <div className="mb-16"><ClaimGate>This listing was collected from public pages. Claim it to edit any field, choose sources and link your Talent Passport.</ClaimGate></div>}

      <div className="grid g-main-wide">
        <div className="col" style={{ gap: 16 }}>
          <fieldset className="pv-fieldset" disabled={locked}>
            <Card title="Skills and summary">
              <label className="label">Skills <span className="muted xs">(up to 5, from the SkillIQ taxonomy)</span></label>
              <div className="row wrap" style={{ gap: 6 }}>
                {draft.skills.map(s => (
                  <span key={s} className="chip on">{s}<button className="pv-x" aria-label={`Remove ${s}`} onClick={() => set('skills', draft.skills.filter(x => x !== s))}><X width={12} /></button></span>
                ))}
                {draft.skills.length < 5 && (
                  <select className="select pv-add" value="" onChange={e => e.target.value && set('skills', [...draft.skills, e.target.value])} aria-label="Add a skill">
                    <option value="">+ Add a skill</option>
                    {CATEGORIES.map(c => (
                      <optgroup key={c.id} label={c.name}>
                        {c.skills.filter(s => !draft.skills.includes(s.name)).map(s => <option key={s.name} value={s.name}>{s.name}</option>)}
                      </optgroup>
                    ))}
                  </select>
                )}
              </div>
              {errors.skills && <div className="field-err">{errors.skills}</div>}

              <div className="grid g-2 mt-16">
                <div>
                  <label className="label" htmlFor="pv-spec">Speciality</label>
                  <select id="pv-spec" className="select" value={draft.speciality} onChange={e => set('speciality', e.target.value)}>
                    <option value="">None</option>
                    {[...new Set(specialities)].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="pv-avail">Availability</label>
                  <input id="pv-avail" className="input" placeholder="For example: taking work from 6 Jan" value={draft.availability} onChange={e => set('availability', e.target.value)} />
                </div>
              </div>

              <label className="label mt-16" htmlFor="pv-sum">Summary</label>
              <textarea id="pv-sum" className={'textarea' + (errors.summary ? ' input-err' : '')} value={draft.summary} onChange={e => set('summary', e.target.value)} />
              <div className="row between">
                {errors.summary ? <div className="field-err">{errors.summary}</div> : <div className="field-hint">Your words replace the two-line summary AI wrote from your public pages.</div>}
                <span className="xs muted num">{draft.summary.length}/280</span>
              </div>

              <div className="row between mt-16">
                <div><div className="small strong">Remote is fine</div><div className="xs muted">Show me to creators outside my radius for work that needs no presence</div></div>
                <Toggle on={draft.remoteOk} onChange={v => set('remoteOk', v)} label="Remote is fine" />
              </div>
            </Card>
          </fieldset>

          <fieldset className="pv-fieldset" disabled={locked}>
            <Card title="Location">
              <div className="grid g-2">
                <div>
                  <label className="label" htmlFor="pv-area">Area</label>
                  <select id="pv-area" className="select" value={draft.area} onChange={e => set('area', e.target.value)} disabled={locked || draft.precision === 'city'}>
                    {AREAS.map(a => <option key={a.name}>{a.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">How precisely to show it</label>
                  <Segmented value={draft.precision} onChange={v => set('precision', v)}
                    options={(['area', 'city', 'exact'] as Precision[]).filter(p => p !== 'exact' || me.type !== 'Person').map(p => ({ value: p, label: PRECISION_LABEL[p] }))} />
                </div>
              </div>
              <div className="field-hint mt-8 row gap-4"><Lock width={12} />
                {me.type === 'Person'
                  ? 'People are shown as an approximate area, never a pin on a street. Home addresses are never stored.'
                  : 'Exact pins are for business premises such as a studio.'}
              </div>
              <div className="mt-12"><CityMap listings={[preview]} selected={MY_ID} center={{ x: preview.x, y: preview.y }} showHome={false} /></div>
            </Card>
          </fieldset>

          <fieldset className="pv-fieldset" disabled={locked}>
            <Card title="Contact route">
              <p className="small muted">Creators reach you on your own page. SkillIQ links out and never copies your contact details. <Req id="FR-C1" /></p>
              <div className="grid g-2 mt-12">
                <div>
                  <label className="label" htmlFor="pv-cl">Button label</label>
                  <select id="pv-cl" className="select" value={draft.contactLabel} onChange={e => set('contactLabel', e.target.value)}>
                    {['Portfolio contact form', 'Message on SkillIQ', 'Booking page', 'Business enquiry page', 'Marketplace profile'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="pv-cu">Link</label>
                  <input id="pv-cu" className={'input' + (errors.contactUrl ? ' input-err' : '')} value={draft.contactUrl} onChange={e => set('contactUrl', e.target.value)} />
                </div>
              </div>
              {errors.contactUrl && <div className="field-err">{errors.contactUrl}</div>}
            </Card>
          </fieldset>

          <fieldset className="pv-fieldset" disabled={locked}>
            <Card title="Visible sources">
              <p className="small muted">Choose which sources creators see on your listing. At least one stays visible.</p>
              <div className="col mt-12" style={{ gap: 8 }}>
                {sources.map(s => {
                  const src = sourceById(s.sourceId)
                  const on = draft.visible.includes(s.sourceId)
                  return (
                    <div key={s.sourceId} className="row between pv-src">
                      <span className="grow"><span className="strong small" style={{ display: 'block' }}>{src.name}</span><span className="xs muted">{s.url} · {src.kind} · found {s.found}</span></span>
                      <Toggle on={on} label={`Show ${src.name}`} onChange={v => set('visible', v ? [...draft.visible, s.sourceId] : draft.visible.filter(x => x !== s.sourceId))} />
                    </div>
                  )
                })}
              </div>
              {errors.visible && <div className="field-err">{errors.visible}</div>}
            </Card>
          </fieldset>
        </div>

        <div className="col pv-sticky" style={{ gap: 16 }}>
          <Card title="Live preview" actions={dirty ? <span className="badge badge-warn">Unsaved</span> : <span className="badge badge-ok">Saved</span>}>
            <ListingPreview l={preview} />
          </Card>

          <Card title="Talent Passport">
            {me.talentVerified ? (
              <>
                <div className="row wrap" style={{ gap: 6 }}><VerifyBadge level={me.talentVerified.level} /><span className="small strong">{me.talentVerified.skill}</span></div>
                <p className="small muted mt-8">Shown on your SkillIQ listing as “verified on Talent-IQ”. One IQ account, one skills graph.</p>
                <button className="btn btn-sm mt-12" disabled={locked} onClick={() => { updateListing(MY_ID, { talentVerified: undefined }); toast('Talent Passport unlinked from your listing') }}><Unlink />Unlink</button>
              </>
            ) : (
              <>
                <p className="small muted">Your IQ account also has a Talent Passport on Talent-IQ. Show a verified skill on this listing so creators can trust it at a glance.</p>
                <button className="btn btn-soft btn-sm mt-12" disabled={locked} onClick={() => setPassportOpen(true)}><Link2 />Link Talent Passport</button>
              </>
            )}
          </Card>

          <AIExplain>Ranking uses skill match, distance, freshness, completeness, claimed status and rating. Saving resets “verified” to today, which helps freshness.</AIExplain>
        </div>
      </div>

      <Modal open={passportOpen} onClose={() => setPassportOpen(false)} title="Link your Talent Passport" subtitle="Same IQ account. Pick a verified skill to show on your SkillIQ listing."
        footer={<>
          <button className="btn" onClick={() => setPassportOpen(false)}>Cancel</button>
          <button className="btn btn-primary" onClick={() => {
            const p = PASSPORT.find(x => x.skill === pick)!
            updateListing(MY_ID, { talentVerified: { skill: p.skill, level: p.level } })
            setPassportOpen(false)
            toast(`${p.skill} now shows as verified on Talent-IQ`, () => updateListing(MY_ID, { talentVerified: undefined }))
          }}><IdCard />Show on my listing</button>
        </>}>
        <div className="col" style={{ gap: 8 }}>
          {PASSPORT.map(p => (
            <label key={p.skill} className={'pv-radio' + (pick === p.skill ? ' on' : '') + (p.level === 'self' ? ' off' : '')}>
              <input type="radio" name="pp" checked={pick === p.skill} disabled={p.level === 'self'} onChange={() => setPick(p.skill)} />
              <span className="grow"><span className="strong small" style={{ display: 'block' }}>{p.skill}</span><span className="xs muted">{p.how}</span></span>
              <VerifyBadge level={p.level} compact={p.level === 'self'} />
            </label>
          ))}
        </div>
        <div className="mt-12"><Callout tone="info">Only the skill name and its verification level are shared. Your Talent-IQ job search, applications and salary stay private.</Callout></div>
      </Modal>
    </>
  )
}
