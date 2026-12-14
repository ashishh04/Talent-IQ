import { BellRing, Bookmark, Compass, CreditCard, FolderKanban, HardDrive, MailPlus, MessagesSquare, Send, UserRound } from 'lucide-react'
import type { NavItem } from '../../layout/roles'

export const CREATOR_NAV: NavItem[] = [
  { to: '', label: 'Discover', icon: Compass },
  { to: 'shortlists', label: 'Shortlists', icon: Bookmark },
  { to: 'saved', label: 'Saved searches', icon: BellRing },
  { to: 'projects', label: 'Projects', icon: FolderKanban, section: 'Team up' },
  { to: 'invitations', label: 'Invitations', icon: MailPlus },
  { to: 'messages', label: 'Messages', icon: MessagesSquare },
  { to: 'space', label: 'Shared space', icon: HardDrive, release: 'P2', section: 'Create' },
  { to: 'publish', label: 'Publish', icon: Send, release: 'P3' },
  { to: 'profile', label: 'Profile', icon: UserRound, section: 'Account' },
  { to: 'billing', label: 'Plan & billing', icon: CreditCard },
]
