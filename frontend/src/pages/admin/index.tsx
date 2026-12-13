import { Navigate, Route, Routes } from 'react-router-dom'
import './admin.css'
import Health from './Health'
import Verification from './Verification'
import Trust from './Trust'
import AIGov from './AIGov'
import Finance from './Finance'
import Config from './Config'
import Taxonomy from './Taxonomy'
import Audit from './Audit'
import Privacy from './Privacy'

/** Admin console for Talent-IQ staff: verified, safe, fair and solvent marketplace from one place (ADM-01 to ADM-16). */
export default function AdminApp() {
  return (
    <Routes>
      <Route index element={<Health />} />
      <Route path="verification" element={<Verification />} />
      <Route path="trust" element={<Trust />} />
      <Route path="ai" element={<AIGov />} />
      <Route path="finance" element={<Finance />} />
      <Route path="config" element={<Config />} />
      <Route path="taxonomy" element={<Taxonomy />} />
      <Route path="audit" element={<Audit />} />
      <Route path="privacy" element={<Privacy />} />
      <Route path="*" element={<Navigate to="/app/admin" replace />} />
    </Routes>
  )
}
