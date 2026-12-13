import { BarChart3, Briefcase, CalendarClock, CreditCard, GraduationCap, Handshake, House, Search, Timer, Trophy, Users } from 'lucide-react'
import type { NavItem } from '../../layout/roles'

export const ORG_NAV: NavItem[] = [
  { to: '', label: 'Home', icon: House },
  { to: 'jobs', label: 'Jobs', icon: Briefcase },
  { to: 'shortlist', label: 'Shortlist', icon: Users },
  { to: 'hiring-room', label: 'Hiring Room', icon: CalendarClock },
  { to: 'responses', label: 'Response Guarantee', icon: Timer, count: 7 },
  { to: 'offers', label: 'Offers & joining', icon: Trophy },
  { to: 'talent-search', label: 'Talent search', icon: Search },
  { to: 'partners', label: 'Partner Exchange', icon: Handshake, release: 'R2', section: 'Networks' },
  { to: 'campus', label: 'Campus hiring', icon: GraduationCap, release: 'R2' },
  { to: 'analytics', label: 'Analytics', icon: BarChart3, section: 'Insights' },
  { to: 'billing', label: 'Plan & billing', icon: CreditCard },
]
