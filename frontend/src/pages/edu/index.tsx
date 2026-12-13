import { Navigate, Route, Routes } from 'react-router-dom'
import { EduProvider } from './state'
import EduHome from './Home'
import Students from './Students'
import Drives from './Drives'
import Readiness from './Readiness'
import Credentials from './Credentials'
import Reports from './Reports'
import './edu.css'

export default function EduApp() {
  return (
    <EduProvider>
      <Routes>
        <Route index element={<EduHome />} />
        <Route path="students" element={<Students />} />
        <Route path="drives" element={<Drives />} />
        <Route path="readiness" element={<Readiness />} />
        <Route path="credentials" element={<Credentials />} />
        <Route path="reports" element={<Reports />} />
        <Route path="*" element={<Navigate to="/app/edu" replace />} />
      </Routes>
    </EduProvider>
  )
}
