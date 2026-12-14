import { Navigate, Route, Routes } from 'react-router-dom'
import { ProviderStateProvider } from './state'
import Home from './Home'
import Claim from './Claim'
import ListingEditor from './Listing'
import Invitations from './Invitations'
import Projects from './Projects'
import Messages from './Messages'
import Insights from './Insights'
import Boost from './Boost'
import Privacy from './Privacy'
import './provider.css'

/** SkillIQ provider workspace: Kabir Menon, a composer whose collected listing starts unclaimed. */
export default function ProviderApp() {
  return (
    <ProviderStateProvider>
      <Routes>
        <Route index element={<Home />} />
        <Route path="claim" element={<Claim />} />
        <Route path="listing" element={<ListingEditor />} />
        <Route path="invitations" element={<Invitations />} />
        <Route path="projects" element={<Projects />} />
        <Route path="messages" element={<Messages />} />
        <Route path="insights" element={<Insights />} />
        <Route path="boost" element={<Boost />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="*" element={<Navigate to="/app/provider" replace />} />
      </Routes>
    </ProviderStateProvider>
  )
}
