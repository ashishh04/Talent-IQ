import type { LucideIcon } from 'lucide-react'
import type { Product, Release, RoleKey } from '../data/types'
import { CANDIDATE_NAV } from '../pages/candidate/nav'
import { ORG_NAV } from '../pages/org/nav'
import { PARTNER_NAV } from '../pages/partner/nav'
import { EDU_NAV } from '../pages/edu/nav'
import { ADMIN_NAV } from '../pages/admin/nav'
import { CREATOR_NAV } from '../pages/creator/nav'
import { PROVIDER_NAV } from '../pages/provider/nav'

export interface NavItem {
  /** Path relative to the role root, '' for home. */
  to: string
  label: string
  icon: LucideIcon
  release?: Release
  count?: number
  /** Optional section heading shown above this item. */
  section?: string
}

export interface RoleDef {
  key: RoleKey
  /** Which product the workspace belongs to. Admin is platform-wide and serves both. */
  product: Product
  label: string
  base: string
  color: string
  soft: string
  bright: string
  persona: string
  personaTitle: string
  org: string
  release: Release
  promise: string
  nav: NavItem[]
  /** Suggested prompts for the role's conversational assistant (PLT-05). */
  assistant: string[]
}

export const ROLES: Record<RoleKey, RoleDef> = {
  candidate: {
    key: 'candidate', product: 'talent', label: 'Candidate', base: '/app/candidate', color: '#4f46e5', soft: '#eef2ff', bright: '#a5b4fc',
    persona: 'Priya Sharma', personaTitle: 'Final-year B.Tech student', org: 'Sahyadri Institute of Technology', release: 'MVP',
    promise: 'Profile built and 10 explained matches in under 2 minutes',
    nav: CANDIDATE_NAV,
    assistant: ['Find remote React jobs in Pune above 8 LPA', 'Why is my match for Orbitly 87?', 'Prepare me for my Orbitly interview', 'Which skill should I verify next?'],
  },
  org: {
    key: 'org', product: 'talent', label: 'Organization', base: '/app/org', color: '#0e7490', soft: '#ecfeff', bright: '#67e8f9',
    persona: 'Anita Desai', personaTitle: 'Talent Acquisition Lead', org: 'Kestrel Software', release: 'MVP',
    promise: 'Verified, salary-transparent job live in under 10 minutes',
    nav: ORG_NAV,
    assistant: ['Draft a JD for a Senior Data Engineer in Pune', 'Which applications breach the 10-day SLA?', 'Summarize feedback for Arjun Mehta', 'Who is at risk of not joining?'],
  },
  partner: {
    key: 'partner', product: 'talent', label: 'Partner', base: '/app/partner', color: '#b45309', soft: '#fff7ed', bright: '#fcd34d',
    persona: 'Vikram Malhotra', personaTitle: 'Founder, 12-recruiter agency', org: 'Vertex Talent Partners', release: 'R2',
    promise: 'First mandate accepted the day KYC clears',
    nav: PARTNER_NAV,
    assistant: ['Show mandates for Java roles in Pune', 'When is my next payout?', 'Check if Rahul Verma is a duplicate', 'How is my Partner Score calculated?'],
  },
  edu: {
    key: 'edu', product: 'talent', label: 'Education', base: '/app/edu', color: '#15803d', soft: '#ecfdf3', bright: '#86efac',
    persona: 'Dr. Suresh Rao', personaTitle: 'Training & Placement Officer', org: 'Sahyadri Institute of Technology', release: 'R2',
    promise: 'Roster imported and first drive published in one sitting',
    nav: EDU_NAV,
    assistant: ['Which students are not placement-ready?', 'Invite fintech employers to our March drive', 'Export the NIRF placement report', 'Top skill gaps for CSE 2027'],
  },
  admin: {
    key: 'admin', product: 'platform', label: 'Admin', base: '/app/admin', color: '#475569', soft: '#f1f5f9', bright: '#cbd5e1',
    persona: 'Meera Iyer', personaTitle: 'Trust & Safety Lead', org: 'IQ Portal', release: 'MVP',
    promise: 'Every queue, risk, source and payout for both products on one console',
    nav: ADMIN_NAV,
    assistant: ['Show high-risk jobs held today', 'Which removal requests are near 72 hours?', 'Which sources are over budget?', 'Ghosting rate by city this week'],
  },
  creator: {
    key: 'creator', product: 'skill', label: 'Creator', base: '/app/creator', color: '#db2777', soft: '#fdf2f8', bright: '#f9a8d4',
    persona: 'Ishita Rao', personaTitle: 'Food and travel creator', org: 'Monsoon Kitchen Diaries', release: 'P1',
    promise: 'A useful shortlist for any skill nearby in under 5 minutes',
    nav: CREATOR_NAV,
    assistant: ['Find a music composer near me', 'Which roles are still open on Monsoon Food Trail?', 'Podcast studio in Koramangala this weekend', 'How many searches do I have left?'],
  },
  provider: {
    key: 'provider', product: 'skill', label: 'Provider', base: '/app/provider', color: '#7c3aed', soft: '#f5f3ff', bright: '#c4b5fd',
    persona: 'Kabir Menon', personaTitle: 'Composer and sound designer', org: 'Independent · Indiranagar', release: 'P1',
    promise: 'Claim, correct or remove your listing in one step each',
    nav: PROVIDER_NAV,
    assistant: ['How do I claim my listing?', 'How often did I appear in searches?', 'Show my pending invitations', 'How do I remove my listing?'],
  },
}

export const ROLE_ORDER: RoleKey[] = ['candidate', 'org', 'partner', 'edu', 'creator', 'provider', 'admin']

export const PRODUCTS: { key: Product; name: string; tagline: string; roles: RoleKey[]; color: string }[] = [
  { key: 'talent', name: 'Talent-IQ', tagline: 'Verified hiring', roles: ['candidate', 'org', 'partner', 'edu'], color: '#4f46e5' },
  { key: 'skill', name: 'SkillIQ', tagline: 'Find collaborators nearby', roles: ['creator', 'provider'], color: '#db2777' },
  { key: 'platform', name: 'Platform', tagline: 'Runs both products', roles: ['admin'], color: '#475569' },
]
