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
import SkillHealth from './SkillHealth'
import Sources from './Sources'
import Review from './Review'
import Removals from './Removals'
import Ranking from './Ranking'
import SkillTaxonomy from './SkillTaxonomy'

/**
 * Unified admin console for IQ Portal staff. Talent-IQ: a verified, safe, fair and solvent marketplace (ADM-01 to ADM-16).
 * SkillIQ: sources, collection runs, review queues, removals, ranking and taxonomy (FR-M1 to FR-M7).
 */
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
      <Route path="skilliq" element={<SkillHealth />} />
      <Route path="sources" element={<Sources />} />
      <Route path="review" element={<Review />} />
      <Route path="removals" element={<Removals />} />
      <Route path="ranking" element={<Ranking />} />
      <Route path="skill-taxonomy" element={<SkillTaxonomy />} />
      <Route path="*" element={<Navigate to="/app/admin" replace />} />
    </Routes>
  )
}
