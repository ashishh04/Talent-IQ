import { Navigate, Route, Routes } from 'react-router-dom'
import Home from './Home'
import Jobs from './Jobs'
import Applications from './Applications'
import Passport from './Passport'
import Offers from './Offers'
import Messages from './Messages'
import Copilot from './Copilot'
import Salary from './Salary'
import Privacy from './Privacy'
import './candidate.css'

export default function CandidateApp() {
  return (
    <Routes>
      <Route index element={<Home />} />
      <Route path="jobs" element={<Jobs />} />
      <Route path="applications" element={<Applications />} />
      <Route path="passport" element={<Passport />} />
      <Route path="offers" element={<Offers />} />
      <Route path="messages" element={<Messages />} />
      <Route path="copilot" element={<Copilot />} />
      <Route path="salary" element={<Salary />} />
      <Route path="privacy" element={<Privacy />} />
      <Route path="*" element={<Navigate to="/app/candidate" replace />} />
    </Routes>
  )
}
