import { Navigate, Route, Routes } from 'react-router-dom'
import Discover from './Discover'
import Results from './Results'
import ListingDetail from './ListingDetail'
import Shortlists from './Shortlists'
import Saved from './Saved'
import Projects from './Projects'
import Project from './Project'
import Invitations from './Invitations'
import Messages from './Messages'
import Space from './Space'
import Publish from './Publish'
import Profile from './Profile'
import Billing from './Billing'
import './creator.css'

/** SkillIQ creator (seeker) workspace: discover, shortlist, team up, and previews of shared space and publishing. */
export default function CreatorApp() {
  return (
    <Routes>
      <Route index element={<Discover />} />
      <Route path="search" element={<Results />} />
      <Route path="listing/:id" element={<ListingDetail />} />
      <Route path="shortlists" element={<Shortlists />} />
      <Route path="saved" element={<Saved />} />
      <Route path="projects" element={<Projects />} />
      <Route path="projects/:id" element={<Project />} />
      <Route path="invitations" element={<Invitations />} />
      <Route path="messages" element={<Messages />} />
      <Route path="space" element={<Space />} />
      <Route path="publish" element={<Publish />} />
      <Route path="profile" element={<Profile />} />
      <Route path="billing" element={<Billing />} />
      <Route path="*" element={<Navigate to="/app/creator" replace />} />
    </Routes>
  )
}
