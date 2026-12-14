import { lazy, ReactNode, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import AppShell from './layout/AppShell'
import ErrorBoundary from './components/ErrorBoundary'
import PortalLanding from './pages/portal/PortalLanding'
import type { RoleKey } from './data/types'

// The portal landing is eager; every product page and workspace loads on demand (NFR-02).
const TalentLanding = lazy(() => import('./pages/landing/Landing'))
const SkillLanding = lazy(() => import('./pages/skilliq/SkillLanding'))
const Hub = lazy(() => import('./pages/portal/Hub'))
const Onboarding = lazy(() => import('./pages/onboarding/Onboarding'))
const SkillOnboard = lazy(() => import('./pages/skilliq/Onboard'))
const Removal = lazy(() => import('./pages/skilliq/Removal'))
const CandidateApp = lazy(() => import('./pages/candidate'))
const OrgApp = lazy(() => import('./pages/org'))
const PartnerApp = lazy(() => import('./pages/partner'))
const EduApp = lazy(() => import('./pages/edu'))
const CreatorApp = lazy(() => import('./pages/creator'))
const ProviderApp = lazy(() => import('./pages/provider'))
const AdminApp = lazy(() => import('./pages/admin'))

function Loading() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', color: 'var(--muted-2)', gap: 8 }}>
      <LoaderCircle className="spin" width={18} /> Loading…
    </div>
  )
}

function Page({ children }: { children: ReactNode }) {
  const loc = useLocation()
  return <ErrorBoundary resetKey={loc.pathname}><Suspense fallback={<Loading />}>{children}</Suspense></ErrorBoundary>
}

function Workspace({ role, children }: { role: RoleKey; children: ReactNode }) {
  return <AppShell role={role}><Page>{children}</Page></AppShell>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PortalLanding />} />
      <Route path="/talent" element={<Page><TalentLanding /></Page>} />
      <Route path="/skilliq" element={<Page><SkillLanding /></Page>} />
      <Route path="/skilliq/start" element={<Page><SkillOnboard /></Page>} />
      <Route path="/remove" element={<Page><Removal /></Page>} />
      <Route path="/portal" element={<Page><Hub /></Page>} />
      <Route path="/onboarding" element={<Page><Onboarding /></Page>} />
      <Route path="/app/candidate/*" element={<Workspace role="candidate"><CandidateApp /></Workspace>} />
      <Route path="/app/org/*" element={<Workspace role="org"><OrgApp /></Workspace>} />
      <Route path="/app/partner/*" element={<Workspace role="partner"><PartnerApp /></Workspace>} />
      <Route path="/app/edu/*" element={<Workspace role="edu"><EduApp /></Workspace>} />
      <Route path="/app/creator/*" element={<Workspace role="creator"><CreatorApp /></Workspace>} />
      <Route path="/app/provider/*" element={<Workspace role="provider"><ProviderApp /></Workspace>} />
      <Route path="/app/admin/*" element={<Workspace role="admin"><AdminApp /></Workspace>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
