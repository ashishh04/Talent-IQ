import { Navigate, Route, Routes } from 'react-router-dom'
import { PartnerProvider } from './state'
import PartnerHome from './Home'
import Mandates from './Mandates'
import Submit from './Submit'
import Pipeline from './Pipeline'
import Earnings from './Earnings'
import Team from './Team'
import Services from './Services'
import './partner.css'

export default function PartnerApp() {
  return (
    <PartnerProvider>
      <Routes>
        <Route index element={<PartnerHome />} />
        <Route path="mandates" element={<Mandates />} />
        <Route path="submit" element={<Submit />} />
        <Route path="pipeline" element={<Pipeline />} />
        <Route path="earnings" element={<Earnings />} />
        <Route path="team" element={<Team />} />
        <Route path="services" element={<Services />} />
        <Route path="*" element={<Navigate to="/app/partner" replace />} />
      </Routes>
    </PartnerProvider>
  )
}
