import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, Check, Download, IdCard, LayoutGrid, MapPin, Plus, ShieldCheck, Trash, X } from 'lucide-react'
import { Avatar, Badge, Card, Modal, PageHeader, Segmented, Toggle } from '../../components/ui'
import { ALL_SKILLS, CREATOR } from '../../data/skilliq'
import type { Precision } from '../../data/skilliq'
import { useStore } from '../../store'

const PERSONAS = ['Influencer or content creator', 'Podcaster', 'Blogger or creative writer', 'Musician or composer', 'Marketing agent or agency', 'Studio or service business']

/** Member profile (FR-A3, FR-A4) with account export and deletion (FR-A5). */
export default function Profile() {
  const { toast } = useStore()
  const [personas, setPersonas] = useState<string[]>(CREATOR.personas)
  const [offered, setOffered] = useState(['Food styling', 'On-camera hosting', 'Scriptwriter'])
  const [sought, setSought] = useState(['Composer', 'Podcast studio', 'Photographer', 'Copy editor'])
  const [precision, setPrecision] = useState<Precision>('area')
  const [searchable, setSearchable] = useState(true)
  const [summary, setSummary] = useState('Food and travel creator documenting Bengaluru’s street food, one neighbourhood at a time. Weekly YouTube episodes, daily reels and a companion podcast.')
  const [links, setLinks] = useState(['video.example/@monsoonkitchen', 'monsoonkitchen.example'])
  const [add, setAdd] = useState('')
  const [addSought, setAddSought] = useState('')
  const [notify, setNotify] = useState({ inApp: true, email: true, mentionsOnly: false })
  const [del, setDel] = useState(false)
  const [confirm, setConfirm] = useState('')

  return (
    <div>
      <PageHeader title="Profile" subtitle="How you appear to providers you invite, and to other creators if your profile is searchable."
        actions={<button className="btn btn-primary" onClick={() => toast('Profile saved')}><Check />Save profile</button>} />
      <div className="grid g-main">
        <div className="col gap-16">
          <Card>
            <div className="row" style={{ gap: 16, alignItems: 'flex-start' }}>
              <Avatar name={CREATOR.name} color="#db2777" size={64} />
              <div className="grow">
                <div className="row wrap gap-4"><h2 style={{ fontSize: 20 }}>{CREATOR.name}</h2><Badge tone="ok" icon={<BadgeCheck />}>Email verified</Badge><Badge tone="outline" icon={<ShieldCheck />} title="Confirmed at sign-up. SkillIQ has no accounts or listings for anyone under 18.">Age 18+ confirmed · 2 Nov 2026</Badge></div>
                <div className="muted small mt-4">{CREATOR.title} · {CREATOR.handle} · {CREATOR.followers}</div>
                <textarea className="textarea mt-12" value={summary} onChange={e => setSummary(e.target.value)} aria-label="Summary" />
              </div>
            </div>
          </Card>

          <Card title="Personas" actions={<span className="xs muted">Choose one or more. One account can seek and provide.</span>}>
            <div className="row wrap gap-4">
              {PERSONAS.map(p => <button key={p} className={'chip' + (personas.includes(p) ? ' on' : '')} onClick={() => setPersonas(ps => ps.includes(p) ? ps.filter(x => x !== p) : [...ps, p])}>{personas.includes(p) && <Check />}{p}</button>)}
            </div>
          </Card>

          <div className="grid g-2">
            <Card title="Skills I offer">
              <div className="row wrap gap-4">{offered.map(s => <span key={s} className="chip on">{s}<button className="btn btn-ghost btn-icon btn-sm" style={{ width: 18, height: 18 }} aria-label={`Remove ${s}`} onClick={() => setOffered(o => o.filter(x => x !== s))}><X /></button></span>)}</div>
              <form className="row mt-12" onSubmit={e => { e.preventDefault(); if (add.trim()) { setOffered(o => [...o, add.trim()]); setAdd('') } }}>
                <input className="input" style={{ height: 34 }} list="cr-skill-list" value={add} onChange={e => setAdd(e.target.value)} placeholder="Add a skill" />
                <button className="btn btn-sm btn-icon" aria-label="Add skill"><Plus /></button>
              </form>
            </Card>
            <Card title="Skills I look for">
              <div className="row wrap gap-4">{sought.map(s => <span key={s} className="chip on">{s}<button className="btn btn-ghost btn-icon btn-sm" style={{ width: 18, height: 18 }} aria-label={`Remove ${s}`} onClick={() => setSought(o => o.filter(x => x !== s))}><X /></button></span>)}</div>
              <form className="row mt-12" onSubmit={e => { e.preventDefault(); if (addSought.trim()) { setSought(o => [...o, addSought.trim()]); setAddSought('') } }}>
                <input className="input" style={{ height: 34 }} list="cr-skill-list" value={addSought} onChange={e => setAddSought(e.target.value)} placeholder="Add a skill" />
                <button className="btn btn-sm btn-icon" aria-label="Add skill"><Plus /></button>
              </form>
            </Card>
          </div>
          <datalist id="cr-skill-list">{ALL_SKILLS.map(s => <option key={s.name} value={s.name} />)}</datalist>

          <Card title="Location and links">
            <div className="col gap-12">
              <div className="row wrap between">
                <span className="row small"><MapPin width={16} color="var(--role)" /><b>{CREATOR.home}</b></span>
                <Segmented value={precision} onChange={setPrecision} options={[{ value: 'exact', label: 'Exact' }, { value: 'area', label: 'Area' }, { value: 'city', label: 'City only' }]} />
              </div>
              <div className="xs muted">Others see {precision === 'exact' ? 'your exact pin. Only choose this for a business address.' : precision === 'area' ? 'Indiranagar as an approximate area.' : 'Bengaluru only.'} Home addresses are never shown.</div>
              {links.map((l, i) => (
                <div key={i} className="row"><input className="input" style={{ height: 34 }} value={l} onChange={e => setLinks(ls => ls.map((x, j) => j === i ? e.target.value : x))} aria-label="Link" /><button className="btn btn-ghost btn-icon btn-sm" aria-label="Remove link" onClick={() => setLinks(ls => ls.filter((_, j) => j !== i))}><X /></button></div>
              ))}
              <button className="btn btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setLinks(ls => [...ls, ''])}><Plus />Add link</button>
            </div>
          </Card>
        </div>

        <div className="col gap-16">
          <Card title="Visibility">
            <div className="row between"><span className="small"><b>Searchable profile</b><span className="xs muted" style={{ display: 'block' }}>Other creators can find you for the skills you offer</span></span><Toggle on={searchable} onChange={v => { setSearchable(v); toast(v ? 'Your profile now appears in search' : 'Your profile is hidden from search') }} label="Searchable profile" /></div>
          </Card>

          <div className="card card-pad" style={{ background: 'linear-gradient(135deg,#eef2ff,#fdf2f8)', borderColor: '#e0e7ff' }}>
            <div className="row"><LayoutGrid width={18} color="#4338ca" /><span className="strong">One IQ Portal account</span></div>
            <p className="small muted mt-8">The same sign-in works in Talent-IQ. Skills you verify on a Talent-IQ Talent Passport show on SkillIQ with a badge, so providers and creators trust them without a second test.</p>
            <div className="row wrap mt-12">
              <Link to="/app/candidate/passport" className="btn btn-sm"><IdCard />Talent Passport</Link>
              <Link to="/app/candidate" className="btn btn-sm btn-ghost">Open Talent-IQ<ArrowRight /></Link>
            </div>
          </div>

          <Card title="Notifications">
            <div className="col gap-12 small">
              <div className="row between"><span>In-app</span><Toggle on={notify.inApp} onChange={v => setNotify(n => ({ ...n, inApp: v }))} label="In-app notifications" /></div>
              <div className="row between"><span>Email</span><Toggle on={notify.email} onChange={v => setNotify(n => ({ ...n, email: v }))} label="Email notifications" /></div>
              <div className="row between"><span>Only mentions and invitations</span><Toggle on={notify.mentionsOnly} onChange={v => setNotify(n => ({ ...n, mentionsOnly: v }))} label="Only mentions" /></div>
              <div className="xs muted">Mute a single project from its header.</div>
            </div>
          </Card>

          <Card title="Your data">
            <div className="col gap-8">
              <button className="btn btn-sm" style={{ justifyContent: 'flex-start' }} onClick={() => toast('Export requested. A download link arrives by email within 72 hours.')}><Download />Export my data</button>
              <button className="btn btn-sm" style={{ justifyContent: 'flex-start', color: 'var(--bad)' }} onClick={() => setDel(true)}><Trash />Delete my account</button>
              <div className="xs muted">Export and deletion complete within 72 hours. Projects you own move to another member or are archived first.</div>
            </div>
          </Card>
        </div>
      </div>

      <Modal open={del} onClose={() => { setDel(false); setConfirm('') }} title="Delete your account?" subtitle="This removes your profile, shortlists, saved searches and messages within 72 hours."
        footer={<><button className="btn" onClick={() => { setDel(false); setConfirm('') }}>Keep my account</button><button className="btn btn-danger" disabled={confirm !== 'DELETE'} onClick={() => { setDel(false); setConfirm(''); toast('Deletion scheduled. You can cancel it from the email we sent within 72 hours.') }}><Trash />Delete account</button></>}>
        <p className="small muted">Your IQ Portal sign-in also closes in Talent-IQ. Type <b>DELETE</b> to confirm.</p>
        <input className="input mt-12" value={confirm} onChange={e => setConfirm(e.target.value)} aria-label="Type DELETE to confirm" />
      </Modal>
    </div>
  )
}
