import type { LucideIcon } from 'lucide-react'
import type { Release, RoleKey } from '../data/types'
import { CANDIDATE_NAV } from '../pages/candidate/nav'
import { ORG_NAV } from '../pages/org/nav'
import { PARTNER_NAV } from '../pages/partner/nav'
import { EDU_NAV } from '../pages/edu/nav'
import { ADMIN_NAV } from '../pages/admin/nav'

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
    key: 'candidate', label: 'Candidate', base: '/app/candidate', color: '#4f46e5', soft: '#eef2ff', bright: '#a5b4fc',
    persona: 'Priya Sharma', personaTitle: 'Final-year B.Tech student', org: 'Sahyadri Institute of Technology', release: 'MVP',
    promise: 'Profile built and 10 explained matches in under 2 minutes',
    nav: CANDIDATE_NAV,
    assistant: ['Find remote React jobs in Pune above 8 LPA', 'Why is my match for Orbitly 87?', 'Prepare me for my Orbitly interview', 'Which skill should I verify next?'],
  },
  org: {
    key: 'org', label: 'Organization', base: '/app/org', color: '#0e7490', soft: '#ecfeff', bright: '#67e8f9',
    persona: 'Anita Desai', personaTitle: 'Talent Acquisition Lead', org: 'Kestrel Software', release: 'MVP',
    promise: 'Verified, salary-transparent job live in under 10 minutes',
    nav: ORG_NAV,
    assistant: ['Draft a JD for a Senior Data Engineer in Pune', 'Which applications breach the 10-day SLA?', 'Summarize feedback for Arjun Mehta', 'Who is at risk of not joining?'],
  },
  partner: {
    key: 'partner', label: 'Partner', base: '/app/partner', color: '#b45309', soft: '#fff7ed', bright: '#fcd34d',
    persona: 'Vikram Malhotra', personaTitle: 'Founder, 12-recruiter agency', org: 'Vertex Talent Partners', release: 'R2',
    promise: 'First mandate accepted the day KYC clears',
    nav: PARTNER_NAV,
    assistant: ['Show mandates for Java roles in Pune', 'When is my next payout?', 'Check if Rahul Verma is a duplicate', 'How is my Partner Score calculated?'],
  },
  edu: {
    key: 'edu', label: 'Education', base: '/app/edu', color: '#15803d', soft: '#ecfdf3', bright: '#86efac',
    persona: 'Dr. Suresh Rao', personaTitle: 'Training & Placement Officer', org: 'Sahyadri Institute of Technology', release: 'R2',
    promise: 'Roster imported and first drive published in one sitting',
    nav: EDU_NAV,
    assistant: ['Which students are not placement-ready?', 'Invite fintech employers to our March drive', 'Export the NIRF placement report', 'Top skill gaps for CSE 2027'],
  },
  admin: {
    key: 'admin', label: 'Admin', base: '/app/admin', color: '#475569', soft: '#f1f5f9', bright: '#cbd5e1',
    persona: 'Meera Iyer', personaTitle: 'Trust & Safety Lead', org: 'Talent-IQ', release: 'MVP',
    promise: 'Every queue, risk and payout visible on one console',
    nav: ADMIN_NAV,
    assistant: ['Show high-risk jobs held today', 'Which models have drift alerts?', 'Organizations pending verification over 24 h', 'Ghosting rate by city this week'],
  },
}

export const ROLE_ORDER: RoleKey[] = ['candidate', 'org', 'partner', 'edu', 'admin']
