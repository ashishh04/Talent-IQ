import { CSSProperties, ReactNode, useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Bell, Check, ChevronsUpDown, Globe, LayoutGrid, Menu, Search, Sparkles } from 'lucide-react'
import { Avatar, ReleaseTag } from '../components/ui'
import { LANGUAGES, useStore } from '../store'
import type { Product, RoleKey } from '../data/types'
import Assistant from './Assistant'
import { PRODUCTS, ROLES } from './roles'
import Logo, { PORTAL_NAME, PRODUCT_NAME } from '../components/Logo'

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
  creator: [
    { t: 'Kabir Menon viewed your invitation', s: 'Composer · Monsoon Food Trail' },
    { t: '2 new composers match a saved search', s: '“music composer near me” · weekly alert' },
    { t: 'Zoya Siddiqui mentioned you', s: 'Monsoon Food Trail · discussion' },
  ],
  provider: [
    { t: 'Ishita Rao invited you to a project', s: 'Composer · Monsoon Food Trail' },
    { t: 'You appeared in 312 searches this month', s: 'Up 18% on November' },
    { t: 'Buzzline Collective sent an invitation', s: 'Café chain launch reels · Composer' },
  ],
  admin: [
    { t: '9 jobs held for scam review', s: 'Talent-IQ · highest risk 0.94 · fee request' },
    { t: 'Removal RM-1041 is at 48 of 72 hours', s: 'SkillIQ · privacy request · listing hidden' },
    { t: 'Video platform API at 93% of budget', s: 'SkillIQ · source pauses at 100%' },
  ],
}

const PRODUCT_HOME: Record<Product, string> = { talent: '/talent', skill: '/skilliq', platform: '/' }

export default function AppShell({ role, children }: { role: RoleKey; children: ReactNode }) {
  const def = ROLES[role]
  const nav = useNavigate()
  const loc = useLocation()
  const { lang, setLang } = useStore()
  const [roleOpen, setRoleOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [appsOpen, setAppsOpen] = useState(false)
  const [assistOpen, setAssistOpen] = useState(false)
  const [sideOpen, setSideOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => { setSideOpen(false); setRoleOpen(false); window.scrollTo(0, 0) }, [loc.pathname])
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('[data-pop]')) { setRoleOpen(false); setLangOpen(false); setNotifOpen(false); setAppsOpen(false) }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  const style = { '--role': def.color, '--role-soft': def.soft, '--role-bright': def.bright } as CSSProperties
  const curLang = LANGUAGES.find(l => l.code === lang)!
  const go = (to: string) => { setAppsOpen(false); setRoleOpen(false); nav(to) }

  return (
    <div className="shell" style={style}>
      <aside className={'side' + (sideOpen ? ' open' : '')}>
        <NavLink to={PRODUCT_HOME[def.product]} className="brandmark" aria-label={`${PRODUCT_NAME[def.product]} home`}>
          <Logo size={28} product={def.product} /> {PRODUCT_NAME[def.product]}
        </NavLink>
        <div className="row" style={{ padding: '0 8px' }}>
          <span className="badge" style={{ background: 'rgba(255,255,255,.08)', color: def.bright }}>{def.label} workspace</span>
          {def.release !== 'MVP' && def.release !== 'P1' && <ReleaseTag r={def.release} />}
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
              <div className="head">Switch workspace · one {PORTAL_NAME} account</div>
              {PRODUCTS.map(p => (
                <div key={p.key}>
                  <div className="role-group"><Logo size={14} product={p.key} />{p.name}<span>· {p.tagline}</span></div>
                  {p.roles.map(k => {
                    const r = ROLES[k]
                    return (
                      <button key={k} className={k === role ? 'on' : ''} onClick={() => go(r.base)} role="menuitem">
                        <Avatar name={r.persona.replace('Dr. ', '')} color={r.color} size={28} />
                        <span className="grow">
                          <span className="strong small" style={{ display: 'block' }}>{r.label}</span>
                          <span className="xs muted">{r.persona} · {r.org}</span>
                        </span>
                        {k === role && <Check width={16} color={r.color} />}
                      </button>
                    )
                  })}
                </div>
              ))}
              <button className="role-all" onClick={() => go('/portal')} role="menuitem"><LayoutGrid width={16} />All workspaces</button>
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
            <input className="input" aria-label="Search"
              placeholder={role === 'candidate' ? 'Try “remote React jobs in Pune above 8 LPA”' : role === 'creator' ? 'Try “music composer near me”' : 'Search in plain words…'}
              onKeyDown={e => {
                if (e.key !== 'Enter') return
                const q = encodeURIComponent((e.target as HTMLInputElement).value)
                if (role === 'candidate') nav(`/app/candidate/jobs?q=${q}`)
                if (role === 'creator') nav(`/app/creator/search?q=${q}`)
              }} />
          </div>
          <div className="grow" />
          <div data-pop style={{ position: 'relative' }}>
            <button className="btn btn-ghost btn-icon" onClick={() => setAppsOpen(o => !o)} aria-haspopup="menu" aria-label={`${PORTAL_NAME} apps`} title={`${PORTAL_NAME} apps`}><LayoutGrid /></button>
            {appsOpen && (
              <div className="lang-menu apps-menu" role="menu">
                <div className="xs muted strong" style={{ padding: '6px 10px' }}>{PORTAL_NAME.toUpperCase()} · ONE ACCOUNT, ONE SKILLS GRAPH</div>
                <button onClick={() => go('/')}>
                  <span className="row gap-8"><Logo size={24} product="platform" /><span><span className="small strong" style={{ display: 'block' }}>{PORTAL_NAME} home</span><span className="xs muted">Both products in one place</span></span></span>
                </button>
                <button onClick={() => go('/app/candidate')}>
                  <span className="row gap-8"><Logo size={24} product="talent" /><span><span className="small strong" style={{ display: 'block' }}>Talent-IQ</span><span className="xs muted">Verified hiring</span></span></span>
                  {def.product === 'talent' && <Check width={14} />}
                </button>
                <button onClick={() => go('/app/creator')}>
                  <span className="row gap-8"><Logo size={24} product="skill" /><span><span className="small strong" style={{ display: 'block' }}>SkillIQ</span><span className="xs muted">Find collaborators nearby</span></span></span>
                  {def.product === 'skill' && <Check width={14} />}
                </button>
                <button onClick={() => go('/portal')}>
                  <span className="row gap-8"><span className="apps-all"><LayoutGrid width={14} /></span><span className="small strong">All workspaces</span></span>
                </button>
              </div>
            )}
          </div>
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
