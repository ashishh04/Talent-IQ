import { Briefcase, FileCheck2, House, IdCard, IndianRupee, MessageSquare, ShieldCheck, Sparkles, Trophy } from 'lucide-react'
import type { NavItem } from '../../layout/roles'

export const CANDIDATE_NAV: NavItem[] = [
  { to: '', label: 'Home', icon: House },
  { to: 'jobs', label: 'Jobs for you', icon: Briefcase },
  { to: 'applications', label: 'Applications', icon: FileCheck2 },
  { to: 'passport', label: 'Talent Passport', icon: IdCard },
  { to: 'offers', label: 'Offers', icon: Trophy },
  { to: 'messages', label: 'Messages', icon: MessageSquare },
  { to: 'copilot', label: 'Career Copilot', icon: Sparkles, release: 'R2', section: 'Grow' },
  { to: 'salary', label: 'Salary insights', icon: IndianRupee, release: 'R2' },
  { to: 'privacy', label: 'Privacy & consent', icon: ShieldCheck, section: 'Account' },
]
