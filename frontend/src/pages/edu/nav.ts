import { Award, CalendarDays, FileBarChart, Flame, House, Users } from 'lucide-react'
import type { NavItem } from '../../layout/roles'

export const EDU_NAV: NavItem[] = [
  { to: '', label: 'Home', icon: House },
  { to: 'students', label: 'Students & roster', icon: Users },
  { to: 'drives', label: 'Placement drives', icon: CalendarDays },
  { to: 'readiness', label: 'Readiness', icon: Flame },
  { to: 'credentials', label: 'Credentials', icon: Award },
  { to: 'reports', label: 'Accreditation reports', icon: FileBarChart },
]
