import { Activity, BadgeCheck, Brain, Coins, House, Network, ScrollText, ShieldAlert, SlidersHorizontal } from 'lucide-react'
import type { NavItem } from '../../layout/roles'

export const ADMIN_NAV: NavItem[] = [
  { to: '', label: 'Marketplace health', icon: House },
  { to: 'verification', label: 'Verification queues', icon: BadgeCheck, count: 10, section: 'Trust' },
  { to: 'trust', label: 'Trust & safety', icon: ShieldAlert, count: 9 },
  { to: 'ai', label: 'AI governance', icon: Brain },
  { to: 'finance', label: 'Finance & escrow', icon: Coins, section: 'Operations' },
  { to: 'config', label: 'Config & flags', icon: SlidersHorizontal },
  { to: 'taxonomy', label: 'Skills taxonomy', icon: Network },
  { to: 'audit', label: 'Audit log', icon: ScrollText, section: 'Compliance' },
  { to: 'privacy', label: 'Privacy operations', icon: Activity },
]
