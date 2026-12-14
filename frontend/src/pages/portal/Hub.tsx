import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react'
import Logo, { PORTAL_NAME } from '../../components/Logo'
import ProductBar from '../../components/ProductBar'
import { Avatar, ReleaseTag } from '../../components/ui'
import { PRODUCTS, ROLES } from '../../layout/roles'
import type { RoleKey } from '../../data/types'
import '../landing/landing.css'
import './portal.css'

/** Deep links into the most useful screens of each workspace. */
const QUICK: Record<RoleKey, { t: string; to: string }[]> = {
  candidate: [{ t: 'Jobs for you', to: 'jobs' }, { t: 'Talent Passport', to: 'passport' }, { t: 'Applications', to: 'applications' }],
  org: [{ t: 'Post a job', to: 'jobs/new' }, { t: 'AI shortlist', to: 'shortlist' }, { t: 'Response Guarantee', to: 'responses' }],
  partner: [{ t: 'Mandates', to: 'mandates' }, { t: 'Pipeline', to: 'pipeline' }, { t: 'Earnings', to: 'earnings' }],
  edu: [{ t: 'Readiness', to: 'readiness' }, { t: 'Placement drives', to: 'drives' }, { t: 'Reports', to: 'reports' }],
  creator: [{ t: 'Search on the map', to: 'search?q=music%20composer%20near%20me' }, { t: 'Projects', to: 'projects' }, { t: 'Shortlists', to: 'shortlists' }],
  provider: [{ t: 'Claim listing', to: 'claim' }, { t: 'Invitations', to: 'invitations' }, { t: 'Insights', to: 'insights' }],
  admin: [{ t: 'SkillIQ data health', to: 'skilliq' }, { t: 'Sources and runs', to: 'sources' }, { t: 'Removals', to: 'removals' }, { t: 'Scam review', to: 'trust' }],
}

interface Flow { title: string; products: ('talent' | 'skill')[]; color: string; steps: { who: string; t: string; to: string }[] }
const FLOWS: Flow[] = [
  {
    title: 'Invite a composer and watch him join', products: ['skill'], color: '#db2777', steps: [
      { who: 'Ishita', t: 'See the open Composer role and Kabir’s pending invitation', to: '/app/creator/projects/p-monsoon' },
      { who: 'Kabir', t: 'Claim his listing by proving he owns his portfolio', to: '/app/provider/claim' },
      { who: 'Kabir', t: 'Accept the invitation to Monsoon Food Trail', to: '/app/provider/invitations' },
      { who: 'Ishita', t: 'Composer role is filled and Kabir says hello in the discussion', to: '/app/creator/projects/p-monsoon' },
    ],
  },
  {
    title: 'Verified skills carry over', products: ['talent', 'skill'], color: '#7c3aed', steps: [
      { who: 'Kabir', t: 'Link his Talent-IQ Passport to his listing', to: '/app/provider/listing' },
      { who: 'Ishita', t: 'See the Talent-IQ badge on his SkillIQ listing', to: '/app/creator/listing/l-kabir' },
      { who: 'Ishita', t: 'Compare with Tara, already employer-verified', to: '/app/creator/listing/l-tara' },
    ],
  },
  {
    title: 'Remove a listing without an account', products: ['skill'], color: '#475569', steps: [
      { who: 'Anyone', t: 'Ask for Terrace Stage to be removed', to: '/remove?listing=l-terrace' },
      { who: 'Ishita', t: 'It no longer appears in search', to: '/app/creator/search?q=event%20venue' },
      { who: 'Meera', t: 'Approve it; its links go on the suppression list', to: '/app/admin/removals' },
    ],
  },
  {
    title: 'Thin results trigger a fresh collection', products: ['skill'], color: '#0369a1', steps: [
      { who: 'Ishita', t: 'Search for a sitar player and start a collection', to: '/app/creator/search?q=sitar%20player' },
      { who: 'Meera', t: 'Watch the run against approved sources', to: '/app/admin/sources' },
    ],
  },
  {
    title: 'Apply to a job, see it in the shortlist', products: ['talent'], color: '#4f46e5', steps: [
      { who: 'Priya', t: 'Apply to Associate Frontend Engineer at Kestrel', to: '/app/candidate/jobs' },
      { who: 'Anita', t: 'Priya appears in the AI-ranked shortlist', to: '/app/org/shortlist?job=j-kes-fe' },
    ],
  },
  {
    title: 'Publish a verified job, find it as a candidate', products: ['talent'], color: '#0e7490', steps: [
      { who: 'Anita', t: 'Build a job with a mandatory salary range', to: '/app/org/jobs/new' },
      { who: 'Priya', t: 'The new job shows up in her feed', to: '/app/candidate/jobs' },
    ],
  },
]

export default function Hub() {
  const loc = useLocation()
  useEffect(() => {
    if (loc.hash) document.getElementById(loc.hash.slice(1))?.scrollIntoView({ behavior: 'smooth' })
    else window.scrollTo(0, 0)
  }, [loc.hash])

  return (
    <div className="hub">
      <ProductBar />
      <div className="hub-wrap">
        <div className="hub-top">
          <div>
            <div className="row gap-8 muted small"><Logo size={18} product="platform" />{PORTAL_NAME}</div>
            <h1>Choose a workspace</h1>
            <p className="muted" style={{ maxWidth: 640 }}>Every workspace runs on the same account and the same skills graph. Switch any time from the menu at the bottom of the sidebar.</p>
          </div>
          <div className="hub-acct">
            <KeyRound width={18} color="#475569" />
            <div>
              <div className="small strong">One {PORTAL_NAME} account</div>
              <div className="xs muted hub-go" style={{ fontWeight: 400 }}><ShieldCheck width={12} />Data never crosses role contexts without consent</div>
            </div>
          </div>
        </div>

        {PRODUCTS.map(p => (
          <section key={p.key} className="hub-group">
            <div className="hub-group-h"><Logo size={22} product={p.key} /><b>{p.name}</b><span className="muted small">{p.tagline}</span>
              {p.key !== 'platform' && <Link to={p.key === 'talent' ? '/talent' : '/skilliq'} className="small hub-go" style={{ marginLeft: 'auto', color: p.color }}>About {p.name} <ArrowRight width={13} /></Link>}
            </div>
            <div className="hub-cards">
              {p.roles.map(k => {
                const r = ROLES[k]
                return (
                  <div key={k} className="hub-card" style={{ ['--c' as string]: r.color }}>
                    <div className="row gap-8">
                      <Avatar name={r.persona.replace('Dr. ', '')} color={r.color} size={38} />
                      <div className="grow" style={{ minWidth: 0 }}>
                        <div className="strong">{r.label}</div>
                        <div className="xs muted truncate">{r.persona} · {r.personaTitle}</div>
                      </div>
                      {r.release !== 'MVP' && r.release !== 'P1' && <ReleaseTag r={r.release} />}
                    </div>
                    <div className="promise">{r.promise}</div>
                    <div className="hub-links">{QUICK[k].map(q => <Link key={q.t} to={`${r.base}/${q.to}`}>{q.t}</Link>)}</div>
                    <Link to={r.base} className="btn btn-sm" style={{ justifyContent: 'center', borderColor: r.color, color: r.color }}>Open {r.label.toLowerCase()} workspace <ArrowRight /></Link>
                  </div>
                )
              })}
            </div>
          </section>
        ))}

        <section className="hub-group" id="flows">
          <div className="hub-group-h"><b>Guided flows</b><span className="muted small">Each step happens in a different workspace, and the change carries across.</span></div>
          <div className="hub-flows">
            {FLOWS.map(f => (
              <div key={f.title} className="hub-flow" style={{ ['--c' as string]: f.color }}>
                <div className="row between gap-8">
                  <div className="strong">{f.title}</div>
                  <div className="hub-prod-tags">{f.products.map(p => <Logo key={p} size={18} product={p} />)}</div>
                </div>
                <ol>
                  {f.steps.map((s, i) => (
                    <li key={i}>
                      <span className="grow"><span className="muted">{s.who}:</span> {s.t}</span>
                      <Link to={s.to} className="small hub-go">Go <ArrowRight width={13} /></Link>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
