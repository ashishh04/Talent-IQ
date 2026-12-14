import { Activity, BadgeCheck, Brain, Coins, Database, Gauge, House, Layers, ListChecks, Network, ScrollText, ShieldAlert, ShieldX, SlidersHorizontal, SlidersVertical } from 'lucide-react'
import type { NavItem } from '../../layout/roles'

/** One console for both products: Talent-IQ queues first, then SkillIQ, then shared compliance. */
export const ADMIN_NAV: NavItem[] = [
  { to: '', label: 'Marketplace health', icon: House },
  { to: 'verification', label: 'Verification queues', icon: BadgeCheck, count: 10, section: 'Talent-IQ trust' },
  { to: 'trust', label: 'Trust & safety', icon: ShieldAlert, count: 9 },
  { to: 'ai', label: 'AI governance', icon: Brain },
  { to: 'finance', label: 'Finance & escrow', icon: Coins, section: 'Talent-IQ operations' },
  { to: 'config', label: 'Config & flags', icon: SlidersHorizontal },
  { to: 'taxonomy', label: 'Talent-IQ taxonomy', icon: Network },
  { to: 'skilliq', label: 'Data health', icon: Gauge, release: 'P1', section: 'SkillIQ' },
  { to: 'sources', label: 'Sources & runs', icon: Database, release: 'P1' },
  { to: 'review', label: 'Review queues', icon: ListChecks, count: 9 },
  { to: 'removals', label: 'Removals & reports', icon: ShieldX, count: 5 },
  { to: 'ranking', label: 'Ranking & plans', icon: SlidersVertical, release: 'P1' },
  { to: 'skill-taxonomy', label: 'SkillIQ taxonomy', icon: Layers, release: 'P1' },
  { to: 'audit', label: 'Audit log', icon: ScrollText, section: 'Compliance · both products' },
  { to: 'privacy', label: 'Privacy operations', icon: Activity },
]
