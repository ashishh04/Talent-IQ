export type RoleKey = 'candidate' | 'org' | 'partner' | 'edu' | 'creator' | 'provider' | 'admin'
export type Product = 'talent' | 'skill' | 'platform'
/** Talent-IQ releases (MVP, R2, R3) and SkillIQ phases (P1 discover and team up, P2 shared space, P3 publish). */
export type Release = 'MVP' | 'R2' | 'R3' | 'P1' | 'P2' | 'P3'
export type VerifyLevel = 'self' | 'assessed' | 'institution' | 'employer'
export type WorkMode = 'Remote' | 'Hybrid' | 'On-site'
export type JobType = 'Full-time' | 'Internship' | 'Contract' | 'Part-time' | 'Apprenticeship'

export interface Company {
  id: string
  name: string
  color: string
  industry: string
  size: string
  city: string
  verified: boolean
  /** Share of applications updated within 7 days, rolling 90 days (BR-03). */
  responsiveness: number
}

export interface Job {
  id: string
  title: string
  companyId: string
  city: string
  workMode: WorkMode
  type: JobType
  /** Salary range in lakhs per annum (BR-02: max ≤ 2 × min). */
  salaryMin: number
  salaryMax: number
  experience: string
  skills: string[]
  /** Explainable Match Score for the demo candidate (USR-06). */
  match: number
  reasons: string[]
  gaps: string[]
  postedDaysAgo: number
  applicants: number
  summary: string
  family: 'Technology' | 'Sales' | 'Customer operations' | 'Data' | 'Design'
  /** True when published by the demo organization in this session. */
  isNew?: boolean
}

export type AppStatus = 'Applied' | 'Viewed' | 'Shortlisted' | 'Interview' | 'Offer' | 'Hired' | 'Closed'

export interface StatusEvent {
  status: AppStatus
  day: number
  note: string
}

export interface Application {
  id: string
  jobId: string
  /** Days since the candidate applied; the Response Guarantee clock is 14 days (BR-03). */
  day: number
  status: AppStatus
  priority: boolean
  history: StatusEvent[]
  closedReason?: string
  /** Who submitted: the candidate, a partner agency or a campus drive. */
  source: 'Direct' | 'Partner' | 'Campus'
}

export interface Skill {
  name: string
  level: VerifyLevel
  source: string
  proficiency: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'
  expires?: string
  visible: boolean
}

export interface Candidate {
  id: string
  name: string
  headline: string
  city: string
  experience: string
  college: string
  gender: 'F' | 'M' | 'X'
  age: number
  match: number
  reasons: string[]
  gaps: string[]
  skills: { name: string; level: VerifyLevel }[]
  source: 'Direct' | 'Partner' | 'Campus'
  partner?: string
  priority: boolean
  /** AI-application detection (ORG-23): flag shown with reason, never an automatic rejection. */
  aiFlag?: string
  expectedLpa: number
  notice: string
  stage: 'New' | 'Screening' | 'Interview' | 'Offer' | 'Hired' | 'Closed'
  appliedDaysAgo: number
  color: string
  consent: 'granted' | 'pending' | 'none'
}
