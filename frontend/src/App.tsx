import { lazy, ReactNode, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import AppShell from './layout/AppShell'
import ErrorBoundary from './components/ErrorBoundary'
import Landing from './pages/landing/Landing'
import type { RoleKey } from './data/types'

// Each workspace loads on demand, so the landing page stays light (NFR-02).
const Onboarding = lazy(() => import('./pages/onboarding/Onboarding'))
const CandidateApp = lazy(() => import('./pages/candidate'))
const OrgApp = lazy(() => import('./pages/org'))
const PartnerApp = lazy(() => import('./pages/partner'))
const EduApp = lazy(() => import('./pages/edu'))
const AdminApp = lazy(() => import('./pages/admin'))

function Loading() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', color: 'var(--muted-2)', gap: 8 }}>
      <LoaderCircle className="spin" width={18} /> Loading…
    </div>
  )
}

function Workspace({ role, children }: { role: RoleKey; children: ReactNode }) {
  const loc = useLocation()
  return (
    <AppShell role={role}>
      <ErrorBoundary resetKey={loc.pathname}><Suspense fallback={<Loading />}>{children}</Suspense></ErrorBoundary>
    </AppShell>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/onboarding" element={<Suspense fallback={<Loading />}><Onboarding /></Suspense>} />
      <Route path="/app/candidate/*" element={<Workspace role="candidate"><CandidateApp /></Workspace>} />
      <Route path="/app/org/*" element={<Workspace role="org"><OrgApp /></Workspace>} />
      <Route path="/app/partner/*" element={<Workspace role="partner"><PartnerApp /></Workspace>} />
      <Route path="/app/edu/*" element={<Workspace role="edu"><EduApp /></Workspace>} />
      <Route path="/app/admin/*" element={<Workspace role="admin"><AdminApp /></Workspace>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
