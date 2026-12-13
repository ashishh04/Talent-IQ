import type { Candidate, VerifyLevel } from '../../data/types'

/** Organization-workspace demo data for Kestrel Software. All people and companies are fictional. */

export const KESTREL = {
  name: 'Kestrel Software', city: 'Pune', size: '2,000 employees', openRoles: 60,
  gst: '27AAKCK4821M1Z6', responsiveness: 94, plan: 'Enterprise',
}

export const TEAM = [
  { name: 'Anita Desai', role: 'Talent Acquisition Lead', sub: 'Org Admin', color: '#0e7490' },
  { name: 'Rohit Kapoor', role: 'Engineering Manager', sub: 'Hiring Manager', color: '#4f46e5' },
  { name: 'Lakshmi Menon', role: 'Staff Engineer', sub: 'Interviewer', color: '#be185d' },
  { name: 'Imran Qureshi', role: 'Principal Engineer', sub: 'Interviewer', color: '#7c3aed' },
  { name: 'Kabir Shah', role: 'Recruiter', sub: 'Recruiter', color: '#b45309' },
  { name: 'Deepa Rao', role: 'Finance Controller', sub: 'Approver', color: '#15803d' },
  { name: 'Pooja Nair', role: 'Recruiter', sub: 'Recruiter', color: '#0369a1' },
]
export const member = (name: string) => TEAM.find(t => t.name === name) ?? TEAM[0]

export type JobStatus = 'Live' | 'Draft' | 'Paused' | 'Closed'

export interface OrgJob {
  id: string
  title: string
  dept: string
  city: string
  mode: string
  salaryMin: number
  salaryMax: number
  status: JobStatus
  applicants: number
  shortlisted: number
  interviews: number
  seats: number
  daysLive: number
  manager: string
  recruiter: string
  atRisk: number
  newToday: number
}

export const ORG_JOBS: OrgJob[] = [
  { id: 'j-kes-be', title: 'Backend Engineer II', dept: 'Engineering', city: 'Pune', mode: 'Hybrid', salaryMin: 16, salaryMax: 22, status: 'Live', applicants: 812, shortlisted: 24, interviews: 9, seats: 5, daysLive: 12, manager: 'Rohit Kapoor', recruiter: 'Anita Desai', atRisk: 7, newToday: 12 },
  { id: 'j-kes-fe', title: 'Associate Frontend Engineer', dept: 'Engineering', city: 'Pune', mode: 'Hybrid', salaryMin: 8, salaryMax: 12, status: 'Live', applicants: 64, shortlisted: 8, interviews: 2, seats: 12, daysLive: 1, manager: 'Lakshmi Menon', recruiter: 'Kabir Shah', atRisk: 0, newToday: 21 },
  { id: 'k-de', title: 'Senior Data Engineer', dept: 'Data Platform', city: 'Pune', mode: 'Hybrid', salaryMin: 24, salaryMax: 34, status: 'Live', applicants: 286, shortlisted: 14, interviews: 6, seats: 2, daysLive: 19, manager: 'Imran Qureshi', recruiter: 'Anita Desai', atRisk: 3, newToday: 4 },
  { id: 'k-pd', title: 'Product Designer', dept: 'Design', city: 'Bengaluru', mode: 'Hybrid', salaryMin: 14, salaryMax: 22, status: 'Live', applicants: 341, shortlisted: 11, interviews: 4, seats: 1, daysLive: 23, manager: 'Rohit Kapoor', recruiter: 'Pooja Nair', atRisk: 0, newToday: 6 },
  { id: 'k-csm', title: 'Customer Success Manager', dept: 'Customer Operations', city: 'Pune', mode: 'On-site', salaryMin: 9, salaryMax: 14, status: 'Live', applicants: 198, shortlisted: 16, interviews: 7, seats: 3, daysLive: 9, manager: 'Deepa Rao', recruiter: 'Pooja Nair', atRisk: 2, newToday: 8 },
  { id: 'k-sdr', title: 'Sales Development Representative', dept: 'Sales', city: 'Delhi NCR', mode: 'On-site', salaryMin: 5, salaryMax: 8, status: 'Live', applicants: 624, shortlisted: 30, interviews: 12, seats: 8, daysLive: 15, manager: 'Kabir Shah', recruiter: 'Kabir Shah', atRisk: 5, newToday: 17 },
  { id: 'k-devops', title: 'DevOps Engineer', dept: 'Infrastructure', city: 'Hyderabad', mode: 'Remote', salaryMin: 18, salaryMax: 28, status: 'Paused', applicants: 152, shortlisted: 6, interviews: 2, seats: 1, daysLive: 27, manager: 'Imran Qureshi', recruiter: 'Anita Desai', atRisk: 0, newToday: 0 },
  { id: 'k-qa', title: 'QA Lead', dept: 'Engineering', city: 'Pune', mode: 'Hybrid', salaryMin: 20, salaryMax: 28, status: 'Draft', applicants: 0, shortlisted: 0, interviews: 0, seats: 1, daysLive: 0, manager: 'Rohit Kapoor', recruiter: 'Kabir Shah', atRisk: 0, newToday: 0 },
]

/** Fictional applicants to "Associate Frontend Engineer" (j-kes-fe), besides Priya when she applies. */
export const FE_APPLICANTS: Candidate[] = [
  {
    id: 'f1', name: 'Rohan Patil', headline: 'Final-year B.E. IT · React, Node', city: 'Pune', experience: 'Fresher', college: 'Deccan Institute of Technology',
    gender: 'M', age: 22, match: 86, color: '#0369a1',
    reasons: ['React Assessed at Advanced', 'Two shipped side projects with tests', 'In Pune; available July 2027'],
    gaps: ['No internship experience', 'TypeScript self-declared', 'CSS not verified'],
    skills: [{ name: 'React', level: 'assessed' }, { name: 'Node.js', level: 'self' }, { name: 'Testing', level: 'assessed' }],
    source: 'Campus', priority: false, expectedLpa: 9, notice: 'July 2027', stage: 'New', appliedDaysAgo: 1, consent: 'granted',
  },
  {
    id: 'f2', name: 'Ishita Bose', headline: 'Frontend Developer · 1 yr · Vue, React', city: 'Kolkata', experience: '1 yr', college: 'Jadavpur Engineering College',
    gender: 'F', age: 23, match: 84, color: '#be185d',
    reasons: ['1 year production frontend, Employer-verified', 'TypeScript Assessed', 'Open to relocate to Pune'],
    gaps: ['Vue-heavy, lighter React', 'Relocation needed', '45-day notice'],
    skills: [{ name: 'TypeScript', level: 'assessed' }, { name: 'Vue', level: 'employer' }, { name: 'React', level: 'self' }],
    source: 'Direct', priority: true, expectedLpa: 11, notice: '45 days', stage: 'Screening', appliedDaysAgo: 1, consent: 'granted',
  },
  {
    id: 'f3', name: 'Aditya Joshi', headline: 'Graduate · B.Tech CSE · JavaScript', city: 'Nagpur', experience: 'Fresher', college: 'Vidarbha College of Engineering',
    gender: 'M', age: 22, match: 73, color: '#7c3aed',
    reasons: ['JavaScript Assessed', 'Institution-verified CGPA 8.2', 'Hackathon finalist'],
    gaps: ['React not verified', 'No testing experience', 'Prefers Nagpur'],
    skills: [{ name: 'JavaScript', level: 'assessed' }, { name: 'DSA', level: 'institution' }],
    source: 'Direct', priority: false, expectedLpa: 8, notice: 'Immediate', stage: 'New', appliedDaysAgo: 1, consent: 'none',
  },
  {
    id: 'f4', name: 'Sana Qureshi', headline: 'Bootcamp graduate · React', city: 'Pune', experience: 'Fresher', college: 'CodeCraft Bootcamp',
    gender: 'F', age: 25, match: 69, color: '#15803d',
    reasons: ['Bootcamp credential, Institution-verified', 'React Assessed at Intermediate', 'In Pune'],
    gaps: ['Career switcher, no CS degree', 'JavaScript fundamentals score 61', 'No team project'],
    skills: [{ name: 'React', level: 'assessed' }, { name: 'HTML/CSS', level: 'institution' }],
    source: 'Partner', partner: 'Vertex Talent Partners', priority: false, expectedLpa: 8, notice: 'Immediate', stage: 'New', appliedDaysAgo: 2, consent: 'granted',
  },
  {
    id: 'f5', name: 'Manish Gupta', headline: 'Developer · 2 yrs · Angular', city: 'Indore', experience: '2 yrs', college: 'Malwa Institute of Engineering',
    gender: 'M', age: 25, match: 52, color: '#ea580c',
    reasons: ['2 years frontend', 'JavaScript Assessed', 'Open to Pune'],
    gaps: ['Angular, not React', 'Cover letter generated for 90 jobs in a day', 'Above band'],
    skills: [{ name: 'Angular', level: 'self' }, { name: 'JavaScript', level: 'assessed' }],
    source: 'Direct', priority: false, expectedLpa: 13, notice: '30 days', stage: 'New', appliedDaysAgo: 1, consent: 'none',
    aiFlag: 'Mass-generated: same cover letter sent to 90 jobs in 24 h, with only the company name changed',
  },
]

/* ------------------------------------------------------------------ Hiring Room */

export const COMPETENCIES = ['System design', 'Coding', 'Problem solving', 'Collaboration', 'Ownership'] as const

export interface Scorecard {
  interviewer: string
  round: string
  when: string
  status: 'submitted' | 'pending'
  ratings?: number[]
  rec?: 'Strong yes' | 'Yes' | 'No' | 'Strong no'
  notes?: string
}

export const ROOM: Record<string, { stage: string; scorecards: Scorecard[]; summary: { strengths: string[]; concerns: string[]; rec: string } }> = {
  c1: {
    stage: 'Hiring manager round',
    scorecards: [
      { interviewer: 'Kabir Shah', round: 'Recruiter screen', when: '4 Dec', status: 'submitted', ratings: [0, 0, 4, 5, 4], rec: 'Yes', notes: 'Clear motivation: wants to own a streaming platform end-to-end. Notice 30 days, expects ₹21 LPA.' },
      { interviewer: 'Lakshmi Menon', round: 'Coding', when: '7 Dec', status: 'submitted', ratings: [0, 4, 4, 4, 4], rec: 'Yes', notes: 'Solved the rate-limiter problem with clean tests. Asked good clarifying questions.' },
      { interviewer: 'Imran Qureshi', round: 'System design', when: '9 Dec', status: 'submitted', ratings: [5, 0, 5, 4, 5], rec: 'Strong yes', notes: 'Excellent trade-offs on Kafka partitioning and back-pressure. Designed for idempotent consumers unprompted.' },
      { interviewer: 'Rohit Kapoor', round: 'Hiring manager', when: '12 Dec', status: 'pending' },
    ],
    summary: {
      strengths: ['System design rated 5/5: clear Kafka partitioning and back-pressure trade-offs', 'Consistent “Yes” or better across 3 rounds', 'Ownership mentioned by every interviewer'],
      concerns: ['Expects top of band (₹21 LPA)', 'Hiring manager scorecard still pending'],
      rec: 'Advance to offer once the hiring manager scorecard is in.',
    },
  },
  c2: {
    stage: 'System design',
    scorecards: [
      { interviewer: 'Kabir Shah', round: 'Recruiter screen', when: '8 Dec', status: 'submitted', ratings: [0, 0, 4, 4, 4], rec: 'Yes', notes: 'Led 14-service migration. 60-day notice, negotiable to 45.' },
      { interviewer: 'Lakshmi Menon', round: 'Coding', when: '10 Dec', status: 'submitted', ratings: [0, 4, 3, 5, 4], rec: 'Yes', notes: 'Strong collaboration; slower on edge cases but self-corrected.' },
      { interviewer: 'Imran Qureshi', round: 'System design', when: '14 Dec', status: 'pending' },
    ],
    summary: {
      strengths: ['Migration leadership verified by previous employer', 'Collaboration rated 5/5'],
      concerns: ['Edge-case handling in coding round', 'Kafka experience limited to consumers'],
      rec: 'Probe producer-side Kafka design in the system design round.',
    },
  },
  c5: {
    stage: 'Coding',
    scorecards: [
      { interviewer: 'Pooja Nair', round: 'Recruiter screen', when: '9 Dec', status: 'submitted', ratings: [0, 0, 4, 4, 3], rec: 'Yes', notes: 'Submitted by Vertex Talent Partners. 15-day notice, ₹18 LPA expectation within band.' },
      { interviewer: 'Lakshmi Menon', round: 'Coding', when: '15 Dec', status: 'pending' },
    ],
    summary: {
      strengths: ['Payments ledger in Spring Boot, Employer-verified', 'Fastest possible joining: 15 days'],
      concerns: ['No Kafka or AWS yet'],
      rec: 'Coding round should cover concurrency and idempotency.',
    },
  },
}

export const ROOM_COMMENTS = [
  { who: 'Imran Qureshi', when: '9 Dec, 18:40', text: 'Best system design round this quarter. @Rohit Kapoor worth fast-tracking before his other loop closes.' },
  { who: 'Rohit Kapoor', when: '10 Dec, 09:12', text: 'Agreed. @Anita Desai can we hold the HM slot on Fri and pre-clear a ₹21 LPA band with finance?' },
  { who: 'Anita Desai', when: '10 Dec, 09:30', text: 'Slot held for Fri 12 Dec 16:00. @Deepa Rao ₹21 LPA is inside the ₹16–22 LPA band, so no exception needed.' },
]

export const DECISIONS = [
  { when: '12 Dec, 16:00', what: 'Hiring manager interview held', by: 'Rohit Kapoor' },
  { when: '9 Dec, 17:05', what: 'Advanced to Hiring manager round', by: 'Anita Desai' },
  { when: '7 Dec, 13:20', what: 'Advanced to System design', by: 'Lakshmi Menon' },
  { when: '4 Dec, 11:45', what: 'Shortlisted from AI-ranked list (rank 1, match 92)', by: 'Anita Desai' },
  { when: '2 Dec, 08:10', what: 'Priority application received', by: 'System' },
]

/* ------------------------------------------------------------------ Response Guarantee */

export interface RgApp { id: string; name: string; job: string; day: number; status: string; source: 'Direct' | 'Partner' | 'Campus'; color: string }

export const RG_APPS: RgApp[] = [
  { id: 'r1', name: 'Vivek Nair', job: 'Backend Engineer II', day: 13, status: 'Applied', source: 'Direct', color: '#475569' },
  { id: 'r2', name: 'Deepak Singh', job: 'Backend Engineer II', day: 13, status: 'Applied', source: 'Direct', color: '#ea580c' },
  { id: 'r3', name: 'Harsh Vardhan', job: 'Backend Engineer II', day: 12, status: 'Viewed', source: 'Direct', color: '#0369a1' },
  { id: 'r4', name: 'Kavya Reddy', job: 'Sales Development Representative', day: 12, status: 'Applied', source: 'Campus', color: '#be185d' },
  { id: 'r5', name: 'Tanmay Ghosh', job: 'Backend Engineer II', day: 11, status: 'Viewed', source: 'Partner', color: '#7c3aed' },
  { id: 'r6', name: 'Ritika Sharma', job: 'Senior Data Engineer', day: 11, status: 'Applied', source: 'Direct', color: '#15803d' },
  { id: 'r7', name: 'Mohit Bansal', job: 'Sales Development Representative', day: 10, status: 'Applied', source: 'Direct', color: '#b45309' },
  { id: 'r8', name: 'Nandini Pillai', job: 'Customer Success Manager', day: 9, status: 'Viewed', source: 'Direct', color: '#0e7490' },
  { id: 'r9', name: 'Siddharth Rao', job: 'Senior Data Engineer', day: 8, status: 'Applied', source: 'Partner', color: '#4f46e5' },
  { id: 'r10', name: 'Zoya Khan', job: 'Product Designer', day: 6, status: 'Viewed', source: 'Direct', color: '#9333ea' },
  { id: 'r11', name: 'Abhishek Tiwari', job: 'Customer Success Manager', day: 4, status: 'Applied', source: 'Direct', color: '#0f766e' },
  { id: 'r12', name: 'Meera Krishnan', job: 'Product Designer', day: 2, status: 'Applied', source: 'Campus', color: '#c2410c' },
]

export const REASON_TEMPLATES = [
  { key: 'filled', label: 'Role filled', text: 'Thank you for applying. We have filled this role with a candidate whose experience was a closer match. We would like to keep your profile in our talent pool, with your consent.' },
  { key: 'exp', label: 'Experience below requirement', text: 'Thank you for applying. This role needs 3+ years of production backend experience, which your profile does not show yet. We encourage you to apply for our Associate roles.' },
  { key: 'skills', label: 'Skills mismatch', text: 'Thank you for applying. The role needs verified Java and Spring Boot skills. Your Talent Passport shows a different stack, so we are not moving forward.' },
  { key: 'hold', label: 'Position on hold', text: 'Thank you for applying. This position is on hold for budget reasons. Your application stays active and we will update you within 30 days.' },
  { key: 'closer', label: 'Closer matches selected', text: 'Thank you for applying. We have moved forward with candidates whose verified skills were a closer match to this role.' },
]

export const RESPONSIVENESS_TREND = [86, 87, 88, 88, 90, 91, 90, 92, 93, 93, 94, 94]

/* ------------------------------------------------------------------ Offers */

export interface Offer {
  id: string; name: string; role: string; ctc: number; status: 'Draft' | 'Pending approval' | 'Sent' | 'Accepted' | 'Joined' | 'Declined'
  joining: string; risk?: number; color: string; signals?: string[]; tasks?: { t: string; done: boolean }[]
}

export const OFFERS: Offer[] = [
  {
    id: 'o1', name: 'Rohan Kulkarni', role: 'Data Engineer', ctc: 26, status: 'Accepted', joining: '6 Jan 2027', risk: 74, color: '#0369a1',
    signals: ['Has not opened the last 3 pre-boarding messages (9 days)', 'Asked his current employer about a notice-period buyout', 'Still active on 2 other interview loops (self-reported)', '90-day notice ends just before joining date'],
    tasks: [{ t: 'Signed offer letter', done: true }, { t: 'Documents uploaded via DigiLocker', done: true }, { t: 'Background verification consent', done: false }, { t: 'Laptop preference form', done: false }, { t: 'Buddy introduction call', done: false }],
  },
  {
    id: 'o2', name: 'Meghna Joshi', role: 'Product Designer', ctc: 19, status: 'Accepted', joining: '2 Jan 2027', risk: 18, color: '#be185d',
    signals: ['Completed 4 of 5 pre-boarding tasks', 'Joined the team Slack preview', 'Resignation accepted by current employer'],
    tasks: [{ t: 'Signed offer letter', done: true }, { t: 'Documents uploaded via DigiLocker', done: true }, { t: 'Background verification consent', done: true }, { t: 'Laptop preference form', done: true }, { t: 'Buddy introduction call', done: false }],
  },
  {
    id: 'o3', name: 'Faisal Ahmed', role: 'Customer Success Manager', ctc: 12.5, status: 'Accepted', joining: '13 Jan 2027', risk: 46, color: '#b45309',
    signals: ['Relocating from Lucknow', 'Opened every pre-boarding message', 'Asked twice about relocation support'],
    tasks: [{ t: 'Signed offer letter', done: true }, { t: 'Documents uploaded via DigiLocker', done: true }, { t: 'Background verification consent', done: true }, { t: 'Relocation plan agreed', done: false }, { t: 'Buddy introduction call', done: false }],
  },
  { id: 'o4', name: 'Arjun Mehta', role: 'Backend Engineer II', ctc: 21, status: 'Draft', joining: '15 Jan 2027', color: '#0e7490' },
  { id: 'o5', name: 'Priyanka Das', role: 'Sales Development Representative', ctc: 6.5, status: 'Sent', joining: '5 Jan 2027', color: '#7c3aed' },
  { id: 'o6', name: 'Gaurav Mishra', role: 'Backend Engineer II', ctc: 20, status: 'Joined', joining: '1 Dec 2026', color: '#15803d' },
]

export const BACKUPS = [
  { name: 'Ankit Saxena', headline: 'Data Engineer · 5 yrs · Spark, Airflow', match: 88, note: 'Finalist in Oct 2026; consented to talent pool', avail: '30-day notice', color: '#4f46e5' },
  { name: 'Divya Menon', headline: 'Data Engineer · 4 yrs · dbt, BigQuery', match: 84, note: 'Open-to-Offers card live; expects ₹25 LPA', avail: 'Immediate', color: '#15803d' },
  { name: 'Prakash Yadav', headline: 'Data Engineer · 6 yrs · Kafka, Flink', match: 81, note: 'Submitted by Vertex Talent Partners in Nov', avail: '60-day notice', color: '#b45309' },
]

/* ------------------------------------------------------------------ Talent search (opted-in profiles only) */

export interface PoolProfile {
  id: string; title: string; years: number; city: string; skills: { name: string; level: VerifyLevel }[]
  expected: number; notice: string; openToOffers: boolean; match: number; note: string
}

export const POOL: PoolProfile[] = [
  { id: 'p1', title: 'Backend Engineer', years: 5, city: 'Pune', skills: [{ name: 'Java', level: 'employer' }, { name: 'Kafka', level: 'employer' }, { name: 'AWS', level: 'assessed' }], expected: 21, notice: '30 days', openToOffers: true, match: 93, note: 'Built a payments event bus at 3M events/day' },
  { id: 'p2', title: 'Senior Software Engineer', years: 6, city: 'Pune', skills: [{ name: 'Java', level: 'assessed' }, { name: 'Spring Boot', level: 'employer' }, { name: 'PostgreSQL', level: 'assessed' }], expected: 24, notice: '60 days', openToOffers: true, match: 88, note: 'Led a team of 4 on a core banking migration' },
  { id: 'p3', title: 'Backend Developer', years: 3, city: 'Pune', skills: [{ name: 'Java', level: 'assessed' }, { name: 'Kafka', level: 'self' }, { name: 'Docker', level: 'assessed' }], expected: 16, notice: '15 days', openToOffers: false, match: 82, note: 'Previous finalist at Kestrel (Aug 2026)' },
  { id: 'p4', title: 'Platform Engineer', years: 4, city: 'Bengaluru', skills: [{ name: 'Go', level: 'employer' }, { name: 'Kafka', level: 'employer' }, { name: 'Kubernetes', level: 'assessed' }], expected: 23, notice: '30 days', openToOffers: true, match: 79, note: 'Open to relocate to Pune' },
  { id: 'p5', title: 'Data Engineer', years: 5, city: 'Hyderabad', skills: [{ name: 'Spark', level: 'employer' }, { name: 'Airflow', level: 'assessed' }, { name: 'Python', level: 'assessed' }], expected: 25, notice: '45 days', openToOffers: true, match: 76, note: 'Spark pipelines for a retail analytics firm' },
  { id: 'p6', title: 'Java Developer', years: 3, city: 'Delhi NCR', skills: [{ name: 'Java', level: 'employer' }, { name: 'Spring Boot', level: 'assessed' }], expected: 15, notice: '30 days', openToOffers: false, match: 74, note: 'Insurance claims platform' },
  { id: 'p7', title: 'Frontend Engineer', years: 2, city: 'Pune', skills: [{ name: 'React', level: 'assessed' }, { name: 'TypeScript', level: 'assessed' }], expected: 12, notice: '30 days', openToOffers: true, match: 71, note: 'Design-system contributor' },
  { id: 'p8', title: 'SRE', years: 7, city: 'Pune', skills: [{ name: 'AWS', level: 'assessed' }, { name: 'Terraform', level: 'employer' }, { name: 'Kafka', level: 'self' }], expected: 30, notice: '90 days', openToOffers: false, match: 68, note: 'On-call lead for a 99.99% SLA platform' },
]

/* ------------------------------------------------------------------ Partner Exchange */

export const PARTNERS = [
  { name: 'Vertex Talent Partners', owner: 'Vikram Malhotra', score: 4.6, spec: 'Java, data, Pune and Bengaluru', placements: 128, s2i: 48, i2o: 36, join: 91, resp: '6 h', disputes: 0, color: '#b45309' },
  { name: 'Nexa Hire', owner: 'Ruchi Sethi', score: 4.4, spec: 'Product and design roles', placements: 96, s2i: 44, i2o: 33, join: 89, resp: '9 h', disputes: 1, color: '#7c3aed' },
  { name: 'Crestline Search', owner: 'Amol Deshpande', score: 4.2, spec: 'Leadership and senior tech', placements: 61, s2i: 52, i2o: 29, join: 86, resp: '14 h', disputes: 1, color: '#0369a1' },
  { name: 'BluePeak Staffing', owner: 'Harpreet Gill', score: 3.8, spec: 'Volume sales and support', placements: 310, s2i: 31, i2o: 27, join: 78, resp: '20 h', disputes: 3, color: '#15803d' },
  { name: 'TalentForge', owner: 'Sunil Chawla', score: 3.5, spec: 'IT services, contract', placements: 142, s2i: 26, i2o: 22, join: 74, resp: '1.5 d', disputes: 4, color: '#be185d' },
]

export interface Mandate { id: string; role: string; fee: number; replacement: number; terms: string; partners: string[]; submissions: number; status: 'Open' | 'Draft' | 'Filled'; seats: number }

export const MANDATES: Mandate[] = [
  { id: 'm1', role: 'Backend Engineer II', fee: 8.33, replacement: 60, terms: '7 days after release', partners: ['Vertex Talent Partners', 'Crestline Search'], submissions: 6, status: 'Open', seats: 5 },
  { id: 'm2', role: 'Senior Data Engineer', fee: 10, replacement: 90, terms: '7 days after release', partners: ['Vertex Talent Partners'], submissions: 3, status: 'Open', seats: 2 },
  { id: 'm3', role: 'Sales Development Representative', fee: 6, replacement: 60, terms: '7 days after release', partners: ['BluePeak Staffing', 'TalentForge'], submissions: 0, status: 'Open', seats: 8 },
  { id: 'm4', role: 'Data Engineer', fee: 8.33, replacement: 60, terms: '7 days after release', partners: ['Vertex Talent Partners'], submissions: 4, status: 'Filled', seats: 1 },
]

/* ------------------------------------------------------------------ Campus */

export const INSTITUTIONS = [
  { id: 'i1', name: 'Sahyadri Institute of Technology', city: 'Nashik', type: 'Engineering college', batch: 620, programs: ['CSE', 'IT', 'E&TC'], readiness: 71, hires: 9, color: '#15803d', partner: true },
  { id: 'i2', name: 'Deccan Institute of Technology', city: 'Pune', type: 'Engineering college', batch: 840, programs: ['CSE', 'IT', 'AI & DS'], readiness: 76, hires: 14, color: '#0369a1', partner: true },
  { id: 'i3', name: 'Godavari College of Engineering', city: 'Jalgaon', type: 'Engineering college', batch: 410, programs: ['CSE', 'Mechanical'], readiness: 63, hires: 2, color: '#b45309', partner: false },
  { id: 'i4', name: 'Krishna Valley Polytechnic', city: 'Sangli', type: 'Polytechnic', batch: 380, programs: ['Diploma CS', 'Diploma E&TC'], readiness: 58, hires: 0, color: '#7c3aed', partner: false },
  { id: 'i5', name: 'Malwa Institute of Engineering', city: 'Indore', type: 'Engineering college', batch: 700, programs: ['CSE', 'IT', 'MBA'], readiness: 68, hires: 3, color: '#be185d', partner: false },
  { id: 'i6', name: 'CodeCraft Bootcamp', city: 'Pune', type: 'Bootcamp', batch: 120, programs: ['Full-stack web'], readiness: 74, hires: 4, color: '#0e7490', partner: true },
]

export const DRIVE_STEPS = ['Requested', 'Confirmed', 'Registration', 'Assessment', 'Interviews', 'Offers'] as const

export interface Drive { id: string; inst: string; role: string; seats: number; date: string; step: number; registered: number; mode: string; pooled?: boolean }

export const DRIVES: Drive[] = [
  { id: 'd1', inst: 'Sahyadri Institute of Technology', role: 'Associate Frontend Engineer', seats: 12, date: '18 Dec 2026', step: 4, registered: 214, mode: 'Virtual' },
  { id: 'd2', inst: 'Deccan Institute of Technology', role: 'Associate Frontend Engineer', seats: 12, date: '14 Jan 2027', step: 1, registered: 0, mode: 'On campus' },
  { id: 'd3', inst: 'Pooled: Godavari + Krishna Valley', role: 'Customer Success Associate', seats: 10, date: '22 Jan 2027', step: 0, registered: 0, mode: 'Virtual', pooled: true },
  { id: 'd4', inst: 'CodeCraft Bootcamp', role: 'Associate Frontend Engineer', seats: 4, date: '2 Dec 2026', step: 5, registered: 58, mode: 'Virtual' },
]

export const FINALISTS = [
  { name: 'Shruti Pawar', program: 'B.Tech CSE', score: 89, readiness: 84 },
  { name: 'Omkar Jadhav', program: 'B.Tech IT', score: 86, readiness: 80 },
  { name: 'Priya Sharma', program: 'B.Tech CSE', score: 91, readiness: 82 },
  { name: 'Nikhil Shinde', program: 'B.Tech CSE', score: 84, readiness: 77 },
  { name: 'Aishwarya More', program: 'B.Tech E&TC', score: 82, readiness: 75 },
  { name: 'Yash Deshmukh', program: 'B.Tech IT', score: 81, readiness: 79 },
  { name: 'Tejal Kale', program: 'B.Tech CSE', score: 80, readiness: 73 },
  { name: 'Rutuja Gaikwad', program: 'B.Tech CSE', score: 79, readiness: 76 },
]

/* ------------------------------------------------------------------ Analytics */

export const FUNNEL_90D = [
  { label: 'Applications', value: 4820 },
  { label: 'Shortlisted', value: 1060 },
  { label: 'Interviewed', value: 452 },
  { label: 'Offers', value: 118 },
  { label: 'Accepted', value: 104 },
  { label: 'Joined', value: 92 },
]

export const TIME_TO_HIRE = [
  { label: 'Jul', value: 35 }, { label: 'Aug', value: 33 }, { label: 'Sep', value: 30 },
  { label: 'Oct', value: 28 }, { label: 'Nov', value: 26 }, { label: 'Dec', value: 24 },
]

export const SOURCES = [
  { source: 'Talent-IQ direct', apps: 3120, shortlist: 21, interview: 44, hires: 48, cph: 18400, retention: 94 },
  { source: 'Partner Exchange', apps: 210, shortlist: 52, interview: 61, hires: 19, cph: 142000, retention: 91 },
  { source: 'Campus drives', apps: 980, shortlist: 18, interview: 39, hires: 14, cph: 22600, retention: 96 },
  { source: 'Talent search', apps: 160, shortlist: 48, interview: 55, hires: 7, cph: 9800, retention: 100 },
  { source: 'Employee referral', apps: 350, shortlist: 30, interview: 50, hires: 4, cph: 50000, retention: 100 },
]

export const RECRUITERS = [
  { name: 'Anita Desai', reqs: 14, hires: 27, tts: 26, response: 97, satisfaction: 4.7 },
  { name: 'Kabir Shah', reqs: 19, hires: 31, tts: 34, response: 92, satisfaction: 4.5 },
  { name: 'Pooja Nair', reqs: 16, hires: 22, tts: 29, response: 95, satisfaction: 4.6 },
  { name: 'Sameer Khan', reqs: 11, hires: 12, tts: 41, response: 84, satisfaction: 4.2 },
]

/* ------------------------------------------------------------------ Billing */

export const INVOICES = [
  { no: 'TIQ/26-27/004812', date: '1 Dec 2026', item: 'Enterprise subscription · Q4 (Oct–Dec 2026)', amount: 450000, status: 'Paid' },
  { no: 'TIQ/26-27/004655', date: '24 Nov 2026', item: 'Partner Exchange platform fee · Data Engineer hire', amount: 32490, status: 'Paid' },
  { no: 'TIQ/26-27/004390', date: '12 Nov 2026', item: 'Background verification · 6 orders via service partners', amount: 10800, status: 'Paid' },
  { no: 'TIQ/26-27/004201', date: '3 Nov 2026', item: 'Assessment credits · 200 proctored tests', amount: 60000, status: 'Paid' },
  { no: 'TIQ/26-27/003977', date: '1 Oct 2026', item: 'Enterprise subscription · Q3 (Jul–Sep 2026)', amount: 450000, status: 'Paid' },
]
