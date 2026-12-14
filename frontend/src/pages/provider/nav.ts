import { BadgeCheck, ChartColumn, FolderKanban, LayoutDashboard, MailPlus, MessagesSquare, ShieldCheck, Sparkles, Store } from 'lucide-react'
import type { NavItem } from '../../layout/roles'

export const PROVIDER_NAV: NavItem[] = [
  { to: '', label: 'Home', icon: LayoutDashboard },
  { to: 'claim', label: 'Claim listing', icon: BadgeCheck },
  { to: 'listing', label: 'My listing', icon: Store },
  { to: 'invitations', label: 'Invitations', icon: MailPlus, section: 'Work' },
  { to: 'projects', label: 'Projects', icon: FolderKanban },
  { to: 'messages', label: 'Messages', icon: MessagesSquare },
  { to: 'insights', label: 'Insights', icon: ChartColumn, section: 'Grow' },
  { to: 'boost', label: 'Verified & featured', icon: Sparkles, release: 'P2' },
  { to: 'privacy', label: 'Privacy & removal', icon: ShieldCheck, section: 'Account' },
]
