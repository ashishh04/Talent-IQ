import { CSSProperties, ReactNode, useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Bell, Check, ChevronsUpDown, Globe, Menu, Search, Sparkles } from 'lucide-react'
import { Avatar, ReleaseTag } from '../components/ui'
import { LANGUAGES, useStore } from '../store'
import type { RoleKey } from '../data/types'
import Assistant from './Assistant'
import { ROLE_ORDER, ROLES } from './roles'
import Logo from '../components/Logo'

const NOTIFS: Record<RoleKey, { t: string; s: string }[]> = {
  candidate: [
    { t: 'Orbitly booked your interview', s: 'Tue 15 Dec · 11:00 · Google Meet' },
    { t: 'New match: 91 at Kestrel Software', s: 'Associate Frontend Engineer · Pune' },
    { t: 'Quanta Analytics viewed your application', s: '3 days left on the Response Guarantee' },
  ],
  org: [
    { t: '7 applications near the 14-day limit', s: 'Backend Engineer II · update by Fri' },
    { t: 'Vertex Talent Partners submitted 2 candidates', s: 'Duplicate check passed' },
    { t: 'Joining risk rose to High', s: 'Offer · Data Engineer · Rohan K.' },
  ],
  partner: [
    { t: 'New mandate invitation from Kestrel Software', s: 'Backend Engineer II · 8.33% fee' },
    { t: 'Karthik Iyer moved to Screening', s: 'Kestrel Software' },
    { t: 'Payout scheduled: ₹1,14,750 net', s: '18 Dec · Nikhil Joshi · Monsoon Payments' },
  ],
  edu: [
    { t: 'Kestrel Software requested a campus drive', s: 'Associate Frontend Engineer · 12 seats' },
    { t: 'Round 2 results published', s: 'Orbitly drive · 38 students advanced' },
    { t: '24 credentials ready to sign', s: 'Semester 7 marksheets' },
  ],
  admin: [
    { t: '9 jobs held for scam review', s: 'Highest risk 0.94 · fee request' },
    { t: 'Drift alert: parser accuracy, Tamil', s: '92% → 87% this week' },
    { t: '6 organizations past 24 h verification SLA', s: 'GSTN lookups pending' },
  ],
}

export default function AppShell({ role, children }: { role: RoleKey; children: ReactNode }) {
  const def = ROLES[role]
  const nav = useNavigate()
  const loc = useLocation()
  const { lang, setLang } = useStore()
  const [roleOpen, setRoleOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [assistOpen, setAssistOpen] = useState(false)
  const [sideOpen, setSideOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setSideOpen(false); setRoleOpen(false); window.scrollTo(0, 0) }, [loc.pathname])
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('[data-pop]')) { setRoleOpen(false); setLangOpen(false); setNotifOpen(false) }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const style = { '--role': def.color, '--role-soft': def.soft, '--role-bright': def.bright } as CSSProperties
  const curLang = LANGUAGES.find(l => l.code === lang)!

  return (
    <div className="shell" style={style}>
      <aside className={'side' + (sideOpen ? ' open' : '')}>
        <NavLink to="/" className="brandmark" aria-label="Talent-IQ home"><Logo size={28} dark /> Talent-IQ</NavLink>
        <div className="row" style={{ padding: '0 8px' }}>
          <span className="badge" style={{ background: 'rgba(255,255,255,.08)', color: def.bright }}>{def.label} workspace</span>
          {def.release !== 'MVP' && <ReleaseTag r={def.release} />}
        </div>
        <nav aria-label={`${def.label} navigation`}>
          {def.nav.map(item => {
            const Icon = item.icon
            return (
              <div key={item.to}>
                {item.section && <div className="nav-label">{item.section}</div>}
                <NavLink to={item.to ? `${def.base}/${item.to}` : def.base} end={!item.to}>
                  <Icon />{item.label}
                  {item.count !== undefined ? <span className="nav-count">{item.count}</span> : item.release && item.release !== def.release && <ReleaseTag r={item.release} />}
                </NavLink>
              </div>
            )
          })}
        </nav>
        <div className="side-foot" data-pop ref={menuRef} style={{ position: 'relative' }}>
          {roleOpen && (
            <div className="role-menu" role="menu">
              <div className="head">Switch role · one account</div>
              {ROLE_ORDER.map(k => {
                const r = ROLES[k]
                return (
                  <button key={k} className={k === role ? 'on' : ''} onClick={() => { setRoleOpen(false); nav(r.base) }} role="menuitem">
                    <Avatar name={r.persona.replace('Dr. ', '')} color={r.color} size={30} />
                    <span className="grow">
                      <span className="strong small" style={{ display: 'block' }}>{r.label}</span>
                      <span className="xs muted">{r.persona} · {r.org}</span>
                    </span>
                    {k === role && <Check width={16} color={r.color} />}
                  </button>
                )
              })}
              <div className="xs muted" style={{ padding: '6px 10px 4px' }}>Data never crosses role contexts (BR-13).</div>
            </div>
          )}
          <button className="role-btn" onClick={() => setRoleOpen(o => !o)} aria-haspopup="menu" aria-expanded={roleOpen}>
            <Avatar name={def.persona.replace('Dr. ', '')} color={def.color} size={34} />
            <span className="grow" style={{ minWidth: 0 }}>
              <span className="truncate" style={{ display: 'block', fontWeight: 600, fontSize: 13 }}>{def.persona}</span>
              <span className="truncate xs" style={{ display: 'block', color: '#94a3b8' }}>{def.personaTitle}</span>
            </span>
            <ChevronsUpDown width={16} color="#94a3b8" />
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <button className="btn btn-ghost btn-icon menu-btn" onClick={() => setSideOpen(o => !o)} aria-label="Menu"><Menu /></button>
          <div className="search input-wrap">
            <Search />
            <input className="input" placeholder={role === 'candidate' ? 'Try “remote React jobs in Pune above 8 LPA”' : 'Search in plain words…'} aria-label="Search"
              onKeyDown={e => {
                if (e.key === 'Enter' && role === 'candidate') nav(`/app/candidate/jobs?q=${encodeURIComponent((e.target as HTMLInputElement).value)}`)
              }} />
          </div>
          <div className="grow" />
          <div data-pop style={{ position: 'relative' }}>
            <button className="btn btn-ghost" onClick={() => setLangOpen(o => !o)} aria-haspopup="menu" aria-label="Language">
              <Globe /><span className="small">{curLang.native}</span>
            </button>
            {langOpen && (
              <div className="lang-menu" role="menu" style={{ maxHeight: 360, overflowY: 'auto' }}>
                {LANGUAGES.map(l => (
                  <button key={l.code} className={l.code === lang ? 'on' : ''} onClick={() => { setLang(l.code); setLangOpen(false) }}>
                    <span>{l.native} <span className="muted xs">· {l.label}</span></span>
                    {l.release !== 'MVP' ? <ReleaseTag r="R2" /> : l.code === lang ? <Check width={14} /> : null}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div data-pop style={{ position: 'relative' }}>
            <button className="btn btn-ghost btn-icon" onClick={() => setNotifOpen(o => !o)} aria-label="Notifications" style={{ position: 'relative' }}>
              <Bell /><span className="notif-dot" />
            </button>
            {notifOpen && (
              <div className="lang-menu" style={{ width: 320 }}>
                <div className="xs muted strong" style={{ padding: '6px 10px' }}>NOTIFICATIONS · quiet hours 21:00–08:00</div>
                {NOTIFS[role].map(n => (
                  <div key={n.t} style={{ padding: '8px 10px', borderRadius: 8 }}>
                    <div className="small strong">{n.t}</div>
                    <div className="xs muted">{n.s}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button className="btn btn-dark" onClick={() => setAssistOpen(true)}><Sparkles />Ask</button>
        </header>
        <main className="content" id="main">{children}</main>
      </div>
      {assistOpen && <Assistant role={def} onClose={() => setAssistOpen(false)} />}
    </div>
  )
}
