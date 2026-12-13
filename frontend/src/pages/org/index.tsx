import { Navigate, Route, Routes } from 'react-router-dom'
import { OrgProvider } from './state'
import OrgHome from './Home'
import OrgJobs from './Jobs'
import JobBuilder from './JobBuilder'
import Shortlist from './Shortlist'
import HiringRoom from './HiringRoom'
import Responses from './Responses'
import Offers from './Offers'
import TalentSearch from './TalentSearch'
import Partners from './Partners'
import Campus from './Campus'
import Analytics from './Analytics'
import Billing from './Billing'
import './org.css'

export default function OrgApp() {
  return (
    <OrgProvider>
      <Routes>
        <Route index element={<OrgHome />} />
        <Route path="jobs" element={<OrgJobs />} />
        <Route path="jobs/new" element={<JobBuilder />} />
        <Route path="shortlist" element={<Shortlist />} />
        <Route path="hiring-room" element={<HiringRoom />} />
        <Route path="responses" element={<Responses />} />
        <Route path="offers" element={<Offers />} />
        <Route path="talent-search" element={<TalentSearch />} />
        <Route path="partners" element={<Partners />} />
        <Route path="campus" element={<Campus />} />
        <Route path="analytics" element={<Analytics />} />
        <Route path="billing" element={<Billing />} />
        <Route path="*" element={<Navigate to="/app/org" replace />} />
      </Routes>
    </OrgProvider>
  )
}
