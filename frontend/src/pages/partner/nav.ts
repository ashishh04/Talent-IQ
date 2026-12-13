import { FolderKanban, House, Package, Store, Upload, Users, Wallet } from 'lucide-react'
import type { NavItem } from '../../layout/roles'

export const PARTNER_NAV: NavItem[] = [
  { to: '', label: 'Home', icon: House },
  { to: 'mandates', label: 'Mandate marketplace', icon: Store },
  { to: 'submit', label: 'Submit candidate', icon: Upload },
  { to: 'pipeline', label: 'Pipeline', icon: FolderKanban },
  { to: 'earnings', label: 'Escrow & payouts', icon: Wallet },
  { to: 'team', label: 'Team & Partner Score', icon: Users },
  { to: 'services', label: 'Service catalog', icon: Package },
]
