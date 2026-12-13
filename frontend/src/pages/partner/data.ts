/** Fictional demo data for the Partner workspace (Vertex Talent Partners). Today is 13 Dec 2026. */

export const AGENCY = {
  name: 'Vertex Talent Partners',
  owner: 'Vikram Malhotra',
  recruiters: 12,
  city: 'Pune',
  pan: 'AAKFV••••Q',
  gstin: '27AAKFV••••Q1Z5',
  partnerScore: 4.6,
  verifiedPlacements: 184,
}

export type MandateStatus = 'open' | 'invited' | 'active'

export interface Mandate {
  id: string
  companyId: string
  role: string
  city: string
  workMode: 'Remote' | 'Hybrid' | 'On-site'
  family: 'Technology' | 'Sales' | 'Customer operations' | 'Data' | 'Leadership'
  seats: number
  filled: number
  feePct: number
  replacementDays: number
  /** Days after the release trigger within which the payout is made (PTR-07). */
  paymentDays: number
  salaryMin: number
  salaryMax: number
  skills: string[]
  status: MandateStatus
  postedDaysAgo: number
  partnersWorking: number
  mySubmissions: number
  /** Fee terms lock once the first submission is made (BR-07). */
  locked: boolean
  fit: number
  fitWhy: string
}

export const MANDATES: Mandate[] = [
  {
    id: 'kestrel-be', companyId: 'kestrel', role: 'Backend Engineer II', city: 'Pune', workMode: 'Hybrid', family: 'Technology',
    seats: 5, filled: 1, feePct: 8.33, replacementDays: 60, paymentDays: 7, salaryMin: 16, salaryMax: 22,
    skills: ['Java', 'Spring Boot', 'Kafka', 'AWS'], status: 'active', postedDaysAgo: 2, partnersWorking: 4, mySubmissions: 2, locked: true,
    fit: 94, fitWhy: '31 candidates in your private pool match Java and Spring in Pune, and you placed 3 similar roles at 91% joining.',
  },
  {
    id: 'nor-ops', companyId: 'northstar', role: 'Customer Operations Team Lead (Telugu, English)', city: 'Hyderabad', workMode: 'On-site', family: 'Customer operations',
    seats: 6, filled: 2, feePct: 8.33, replacementDays: 45, paymentDays: 7, salaryMin: 5, salaryMax: 7.5,
    skills: ['Team leadership', 'Telugu', 'CRM tools'], status: 'active', postedDaysAgo: 19, partnersWorking: 6, mySubmissions: 7, locked: true,
    fit: 81, fitWhy: 'Your Hyderabad desk filled 9 customer-operations roles this year with no replacement claims.',
  },
  {
    id: 'sfr-store', companyId: 'saffron', role: 'Store Operations Manager', city: 'Delhi NCR', workMode: 'On-site', family: 'Sales',
    seats: 10, filled: 3, feePct: 8.33, replacementDays: 60, paymentDays: 7, salaryMin: 6, salaryMax: 9,
    skills: ['Retail operations', 'P&L', 'Hindi'], status: 'active', postedDaysAgo: 26, partnersWorking: 9, mySubmissions: 11, locked: true,
    fit: 72, fitWhy: 'Volume role with 9 partners competing; your retail pool is small outside Pune.',
  },
  {
    id: 'lum-cda', companyId: 'lumen', role: 'Clinical Data Analyst', city: 'Hyderabad', workMode: 'Hybrid', family: 'Data',
    seats: 3, filled: 0, feePct: 8.33, replacementDays: 90, paymentDays: 7, salaryMin: 9, salaryMax: 14,
    skills: ['SQL', 'Python', 'Clinical data', 'CDISC'], status: 'invited', postedDaysAgo: 1, partnersWorking: 2, mySubmissions: 0, locked: false,
    fit: 77, fitWhy: 'Direct invitation: Lumen chose you for your 4.6 Partner Score; 12 pool candidates have SQL and healthcare data.',
  },
  {
    id: 'mon-em', companyId: 'monsoon', role: 'Engineering Manager, Payments Core', city: 'Pune', workMode: 'Hybrid', family: 'Leadership',
    seats: 1, filled: 0, feePct: 15, replacementDays: 90, paymentDays: 7, salaryMin: 45, salaryMax: 60,
    skills: ['People management', 'Java', 'Distributed systems'], status: 'invited', postedDaysAgo: 3, partnersWorking: 1, mySubmissions: 0, locked: false,
    fit: 88, fitWhy: 'Exclusive invitation; you placed their Senior QA Engineer in October with a 100% interview-to-offer rate.',
  },
  {
    id: 'orb-and', companyId: 'orbitly', role: 'Senior Android Engineer', city: 'Bengaluru', workMode: 'Hybrid', family: 'Technology',
    seats: 2, filled: 0, feePct: 10, replacementDays: 60, paymentDays: 7, salaryMin: 24, salaryMax: 34,
    skills: ['Kotlin', 'Jetpack Compose', 'Payments SDKs'], status: 'open', postedDaysAgo: 4, partnersWorking: 5, mySubmissions: 0, locked: false,
    fit: 63, fitWhy: 'Only 6 Android engineers in your pool; Bengaluru is outside your strongest market.',
  },
  {
    id: 'tid-kam', companyId: 'tidewater', role: 'Key Account Manager, Enterprise Freight', city: 'Delhi NCR', workMode: 'On-site', family: 'Sales',
    seats: 4, filled: 1, feePct: 12, replacementDays: 60, paymentDays: 7, salaryMin: 12, salaryMax: 18,
    skills: ['B2B sales', 'Logistics', 'Negotiation'], status: 'open', postedDaysAgo: 8, partnersWorking: 7, mySubmissions: 0, locked: false,
    fit: 70, fitWhy: 'You placed one Tidewater account manager in November; 8 pool candidates have logistics sales experience.',
  },
  {
    id: 'qua-ml', companyId: 'quanta', role: 'Machine Learning Engineer', city: 'Bengaluru', workMode: 'Remote', family: 'Data',
    seats: 2, filled: 0, feePct: 12, replacementDays: 60, paymentDays: 7, salaryMin: 22, salaryMax: 32,
    skills: ['Python', 'PyTorch', 'MLOps', 'SQL'], status: 'open', postedDaysAgo: 6, partnersWorking: 3, mySubmissions: 0, locked: false,
    fit: 74, fitWhy: 'Remote role widens your pool; 9 candidates have production ML experience.',
  },
]

export interface PoolCandidate {
  id: string
  name: string
  headline: string
  city: string
  experience: string
  skills: string[]
  expectedLpa: number
  notice: string
  phone: string
  color: string
  /** Candidate opted in to outreach from this agency (consented bulk outreach, PTR-05). */
  outreachConsent: boolean
  lastContact: string
  tags: string[]
}

export const POOL: PoolCandidate[] = [
  { id: 'p1', name: 'Rahul Verma', headline: 'Backend Developer · Java, AWS', city: 'Hyderabad', experience: '3 yrs', skills: ['Java', 'AWS', 'PostgreSQL'], expectedLpa: 17, notice: '30 days', phone: '+91 98••• ••214', color: '#7c3aed', outreachConsent: true, lastContact: '2 days ago', tags: ['Open to Pune'] },
  { id: 'p2', name: 'Karthik Iyer', headline: 'Java Developer · Fintech', city: 'Pune', experience: '3.5 yrs', skills: ['Java', 'Spring Boot', 'PostgreSQL'], expectedLpa: 18, notice: '15 days', phone: '+91 99••• ••083', color: '#b45309', outreachConsent: true, lastContact: '4 days ago', tags: ['Fast joiner'] },
  { id: 'p3', name: 'Arjun Mehta', headline: 'Backend Engineer · Java, Kafka', city: 'Pune', experience: '4 yrs', skills: ['Java', 'Kafka', 'Spring Boot'], expectedLpa: 21, notice: '30 days', phone: '+91 97••• ••560', color: '#0e7490', outreachConsent: true, lastContact: '3 weeks ago', tags: ['Passive'] },
  { id: 'p4', name: 'Imran Qureshi', headline: 'Senior Java Engineer · Microservices', city: 'Pune', experience: '5 yrs', skills: ['Java', 'Spring Boot', 'Kubernetes'], expectedLpa: 22, notice: '60 days', phone: '+91 90••• ••731', color: '#be185d', outreachConsent: true, lastContact: '1 week ago', tags: [] },
  { id: 'p5', name: 'Pooja Joshi', headline: 'Backend Engineer · Spring, Kafka', city: 'Pune', experience: '3 yrs', skills: ['Java', 'Kafka', 'AWS'], expectedLpa: 19, notice: '30 days', phone: '+91 98••• ••902', color: '#15803d', outreachConsent: true, lastContact: 'Yesterday', tags: ['Referred'] },
  { id: 'p6', name: 'Sanjay Patil', headline: 'Platform Engineer · Go, AWS', city: 'Pune', experience: '4 yrs', skills: ['Go', 'AWS', 'Terraform'], expectedLpa: 20, notice: '45 days', phone: '+91 93••• ••118', color: '#0369a1', outreachConsent: false, lastContact: '2 months ago', tags: [] },
  { id: 'p7', name: 'Lakshmi Narayanan', headline: 'Team Lead · Customer Operations', city: 'Hyderabad', experience: '6 yrs', skills: ['Team leadership', 'Telugu', 'CRM tools'], expectedLpa: 6.8, notice: '30 days', phone: '+91 94••• ••447', color: '#9333ea', outreachConsent: true, lastContact: '5 days ago', tags: ['Telugu'] },
  { id: 'p8', name: 'Meghna Bose', headline: 'Clinical Data Analyst · SAS, SQL', city: 'Hyderabad', experience: '3 yrs', skills: ['SQL', 'SAS', 'CDISC'], expectedLpa: 12, notice: '60 days', phone: '+91 96••• ••305', color: '#ea580c', outreachConsent: true, lastContact: '3 days ago', tags: ['Healthcare'] },
  { id: 'p9', name: 'Aditya Kapoor', headline: 'Engineering Manager · Payments', city: 'Bengaluru', experience: '11 yrs', skills: ['People management', 'Java', 'Distributed systems'], expectedLpa: 55, notice: '90 days', phone: '+91 98••• ••661', color: '#1e2a4a', outreachConsent: true, lastContact: '1 week ago', tags: ['Leadership', 'Open to Pune'] },
  { id: 'p10', name: 'Ritu Saxena', headline: 'Store Manager · Apparel retail', city: 'Delhi NCR', experience: '7 yrs', skills: ['Retail operations', 'P&L', 'Hindi'], expectedLpa: 8, notice: '30 days', phone: '+91 99••• ••529', color: '#475569', outreachConsent: false, lastContact: '6 weeks ago', tags: [] },
]

export type DupOutcome =
  | { kind: 'clear' }
  | { kind: 'direct'; days: number }
  | { kind: 'owned'; by: string; until: string }
  | { kind: 'mine'; since: string }

/** Duplicate-check rules (BR-06): first valid consented submission owns the candidate for that job for 90 days;
 *  an earlier direct application by the candidate takes precedence. */
export function duplicateCheck(mandateId: string, candidateId: string): DupOutcome {
  if (mandateId === 'kestrel-be') {
    if (candidateId === 'p3') return { kind: 'direct', days: 2 }
    if (candidateId === 'p4') return { kind: 'owned', by: 'Apex Search Associates', until: '14 Feb 2027' }
    if (candidateId === 'p1') return { kind: 'mine', since: '12 Dec 2026' }
    if (candidateId === 'p2') return { kind: 'mine', since: '9 Dec 2026' }
  }
  if (mandateId === 'qua-ml' && candidateId === 'p4') return { kind: 'owned', by: 'Apex Search Associates', until: '2 Jan 2027' }
  if (mandateId === 'nor-ops' && candidateId === 'p7') return { kind: 'mine', since: '30 Nov 2026' }
  return { kind: 'clear' }
}

export type PipeStage = 'Consent pending' | 'Under review' | 'Screening' | 'Interview' | 'Offer' | 'Joined' | 'Closed'
export const PIPE_STAGES: PipeStage[] = ['Consent pending', 'Under review', 'Screening', 'Interview', 'Offer', 'Joined']

export interface Submission {
  id: string
  candidate: string
  color: string
  mandateId: string
  stage: PipeStage
  recruiter: string
  submitted: string
  updated: string
  ownershipUntil: string
  closedReason?: string
}

export const SUBMISSIONS: Submission[] = [
  { id: 's1', candidate: 'Rahul Verma', color: '#7c3aed', mandateId: 'kestrel-be', stage: 'Under review', recruiter: 'Neha Bhatia', submitted: '12 Dec', updated: '14 min ago', ownershipUntil: '12 Mar 2027' },
  { id: 's2', candidate: 'Karthik Iyer', color: '#b45309', mandateId: 'kestrel-be', stage: 'Screening', recruiter: 'Sameer Khan', submitted: '9 Dec', updated: '2 h ago', ownershipUntil: '9 Mar 2027' },
  { id: 's3', candidate: 'Lakshmi Narayanan', color: '#9333ea', mandateId: 'nor-ops', stage: 'Interview', recruiter: 'Manoj Reddy', submitted: '30 Nov', updated: '1 h ago', ownershipUntil: '28 Feb 2027' },
  { id: 's4', candidate: 'Venkat Rao', color: '#0369a1', mandateId: 'nor-ops', stage: 'Offer', recruiter: 'Manoj Reddy', submitted: '24 Nov', updated: 'Yesterday', ownershipUntil: '22 Feb 2027' },
  { id: 's5', candidate: 'Divya Reddy', color: '#be185d', mandateId: 'nor-ops', stage: 'Screening', recruiter: 'Kavya Menon', submitted: '6 Dec', updated: '3 h ago', ownershipUntil: '6 Mar 2027' },
  { id: 's6', candidate: 'Harsh Vardhan', color: '#15803d', mandateId: 'sfr-store', stage: 'Interview', recruiter: 'Gaurav Mishra', submitted: '2 Dec', updated: '5 h ago', ownershipUntil: '2 Mar 2027' },
  { id: 's7', candidate: 'Rohit Bansal', color: '#ea580c', mandateId: 'sfr-store', stage: 'Offer', recruiter: 'Gaurav Mishra', submitted: '21 Nov', updated: '5 Dec', ownershipUntil: '19 Feb 2027' },
  { id: 's8', candidate: 'Simran Kaur', color: '#9333ea', mandateId: 'sfr-store', stage: 'Consent pending', recruiter: 'Ajay Thakur', submitted: 'Today', updated: '20 min ago', ownershipUntil: 'Starts at consent' },
  { id: 's9', candidate: 'Shalini Menon', color: '#0e7490', mandateId: 'nor-ops', stage: 'Joined', recruiter: 'Kavya Menon', submitted: '28 Oct', updated: '2 Dec', ownershipUntil: 'Placed' },
  { id: 's10', candidate: 'Amit Choudhary', color: '#475569', mandateId: 'sfr-store', stage: 'Closed', recruiter: 'Ajay Thakur', submitted: '18 Nov', updated: '1 Dec', ownershipUntil: 'Released', closedReason: 'Salary expectation above band' },
  { id: 's11', candidate: 'Neeraj Pandey', color: '#1e2a4a', mandateId: 'sfr-store', stage: 'Under review', recruiter: 'Ajay Thakur', submitted: '10 Dec', updated: '1 d ago', ownershipUntil: '10 Mar 2027' },
]

export type EscrowStage = 'Escrow funded' | 'Awaiting joining' | 'Replacement period' | 'Released' | 'Paid' | 'In dispute'

export interface Placement {
  id: string
  candidate: string
  companyId: string
  role: string
  ctcLpa: number
  feePct: number
  stage: EscrowStage
  offerAccepted: string
  joined?: string
  releaseOn: string
  paidOn?: string
  /** Day within the replacement period, if running. */
  periodDay?: number
  periodDays: number
  invoice?: string
}

export const PLACEMENTS: Placement[] = [
  { id: 'pl1', candidate: 'Nikhil Joshi', companyId: 'monsoon', role: 'Senior QA Engineer', ctcLpa: 15, feePct: 10, stage: 'Replacement period', offerAccepted: '2 Oct 2026', joined: '19 Oct 2026', releaseOn: '18 Dec 2026', periodDay: 55, periodDays: 60 },
  { id: 'pl2', candidate: 'Shalini Menon', companyId: 'northstar', role: 'Customer Operations Team Lead', ctcLpa: 6.5, feePct: 8.33, stage: 'Replacement period', offerAccepted: '14 Nov 2026', joined: '2 Dec 2026', releaseOn: '16 Jan 2027', periodDay: 11, periodDays: 45 },
  { id: 'pl3', candidate: 'Rohit Bansal', companyId: 'saffron', role: 'Store Operations Manager', ctcLpa: 8, feePct: 8.33, stage: 'Awaiting joining', offerAccepted: '5 Dec 2026', releaseOn: '5 Mar 2027', periodDays: 60 },
  { id: 'pl4', candidate: 'Venkat Rao', companyId: 'northstar', role: 'Customer Operations Team Lead', ctcLpa: 7, feePct: 8.33, stage: 'Escrow funded', offerAccepted: '12 Dec 2026', releaseOn: '28 Feb 2027', periodDays: 45 },
  { id: 'pl5', candidate: 'Aisha Khan', companyId: 'quanta', role: 'Data Engineer', ctcLpa: 20, feePct: 12, stage: 'Paid', offerAccepted: '4 Aug 2026', joined: '1 Sep 2026', releaseOn: '31 Oct 2026', paidOn: '5 Nov 2026', periodDays: 60, invoice: 'VTP/26-27/0114' },
  { id: 'pl6', candidate: 'Varun Shetty', companyId: 'tidewater', role: 'Key Account Manager', ctcLpa: 12, feePct: 12, stage: 'Paid', offerAccepted: '22 Jul 2026', joined: '1 Sep 2026', releaseOn: '31 Oct 2026', paidOn: '4 Nov 2026', periodDays: 60, invoice: 'VTP/26-27/0109' },
  { id: 'pl7', candidate: 'Kiran Rao', companyId: 'lumen', role: 'Data Analyst', ctcLpa: 10, feePct: 8.33, stage: 'In dispute', offerAccepted: '1 Sep 2026', joined: '15 Sep 2026', releaseOn: 'On hold', periodDay: 40, periodDays: 90 },
]

export const PLATFORM_SHARE = 0.15
export const TDS_RATE = 0.1

export function feeSplit(p: Pick<Placement, 'ctcLpa' | 'feePct'>) {
  const fee = Math.round(p.ctcLpa * 100000 * (p.feePct / 100))
  const platform = Math.round(fee * PLATFORM_SHARE)
  const share = fee - platform
  const tds = Math.round(share * TDS_RATE)
  return { fee, platform, share, tds, net: share - tds }
}

export interface Recruiter {
  name: string
  desk: string
  submissions: number
  interviews: number
  offers: number
  joins: number
  responseH: number
  color: string
}

export const RECRUITERS: Recruiter[] = [
  { name: 'Neha Bhatia', desk: 'Tech · Pune', submissions: 34, interviews: 18, offers: 7, joins: 7, responseH: 3.5, color: '#4f46e5' },
  { name: 'Sameer Khan', desk: 'Tech · Pune', submissions: 29, interviews: 15, offers: 5, joins: 4, responseH: 5, color: '#0e7490' },
  { name: 'Manoj Reddy', desk: 'Ops · Hyderabad', submissions: 41, interviews: 22, offers: 9, joins: 8, responseH: 4.2, color: '#b45309' },
  { name: 'Kavya Menon', desk: 'Ops · Hyderabad', submissions: 26, interviews: 12, offers: 4, joins: 4, responseH: 6.1, color: '#be185d' },
  { name: 'Gaurav Mishra', desk: 'Retail · Delhi NCR', submissions: 38, interviews: 16, offers: 6, joins: 5, responseH: 7.8, color: '#15803d' },
  { name: 'Ajay Thakur', desk: 'Retail · Delhi NCR', submissions: 31, interviews: 10, offers: 3, joins: 2, responseH: 11.5, color: '#7c3aed' },
  { name: 'Tanvi Shah', desk: 'Data · Remote', submissions: 18, interviews: 10, offers: 4, joins: 4, responseH: 4.8, color: '#0369a1' },
  { name: 'Ishita Roy', desk: 'Leadership · Pune', submissions: 9, interviews: 6, offers: 3, joins: 3, responseH: 2.9, color: '#1e2a4a' },
]

export const SCORE_PARTS = [
  { key: 's2i', label: 'Submission to interview', value: 48, display: '48%', benchmark: '32% platform median', weight: 25 },
  { key: 'i2o', label: 'Interview to offer', value: 36, display: '36%', benchmark: '28% platform median', weight: 20 },
  { key: 'join', label: 'Joining rate', value: 91, display: '91%', benchmark: '78% platform median', weight: 30 },
  { key: 'resp', label: 'Response time', value: 84, display: '6 h median', benchmark: '19 h platform median', weight: 15 },
  { key: 'disp', label: 'Dispute rate', value: 100, display: '0% upheld', benchmark: '2.4% platform median', weight: 10 },
]

export const SCORE_HISTORY = [4.2, 4.3, 4.3, 4.4, 4.5, 4.4, 4.5, 4.6, 4.6]

export interface Service {
  id: string
  name: string
  kind: 'Background verification' | 'Assessment' | 'Interviewing' | 'Pre-boarding'
  price: number
  unit: string
  slaHours: number
  orders30d: number
  onTime: number
  live: boolean
  release: 'MVP' | 'R2' | 'R3'
}

export const SERVICES: Service[] = [
  { id: 'sv1', name: 'Technical screening interview (60 min)', kind: 'Interviewing', price: 3500, unit: 'per candidate', slaHours: 48, orders30d: 42, onTime: 97, live: true, release: 'R2' },
  { id: 'sv2', name: 'Executive reference check (3 referees)', kind: 'Background verification', price: 2500, unit: 'per candidate', slaHours: 72, orders30d: 18, onTime: 94, live: true, release: 'R2' },
  { id: 'sv3', name: 'Pre-boarding engagement calls', kind: 'Pre-boarding', price: 1200, unit: 'per joiner', slaHours: 48, orders30d: 27, onTime: 100, live: true, release: 'R2' },
  { id: 'sv4', name: 'Spoken English and Telugu assessment', kind: 'Assessment', price: 900, unit: 'per candidate', slaHours: 24, orders30d: 64, onTime: 89, live: true, release: 'R2' },
  { id: 'sv5', name: 'Sales role-play assessment', kind: 'Assessment', price: 1800, unit: 'per candidate', slaHours: 48, orders30d: 0, onTime: 0, live: false, release: 'R2' },
]

export interface Order {
  id: string
  serviceId: string
  buyer: string
  candidate: string
  placed: string
  dueInH: number
  status: 'In progress' | 'Delivered' | 'Breached' | 'Awaiting consent'
}

export const ORDERS: Order[] = [
  { id: 'ORD-88412', serviceId: 'sv1', buyer: 'Kestrel Software', candidate: 'Arjun Mehta', placed: '12 Dec, 10:05', dueInH: 22, status: 'In progress' },
  { id: 'ORD-88407', serviceId: 'sv4', buyer: 'Northstar Insurance', candidate: 'Divya Reddy', placed: '12 Dec, 09:12', dueInH: -3, status: 'Breached' },
  { id: 'ORD-88399', serviceId: 'sv2', buyer: 'Monsoon Payments', candidate: 'Aditya Kapoor', placed: '11 Dec, 16:40', dueInH: 46, status: 'Awaiting consent' },
  { id: 'ORD-88390', serviceId: 'sv3', buyer: 'Saffron Retail', candidate: 'Rohit Bansal', placed: '11 Dec, 11:02', dueInH: 9, status: 'In progress' },
  { id: 'ORD-88371', serviceId: 'sv1', buyer: 'Quanta Analytics', candidate: 'Farhan Siddiqui', placed: '10 Dec, 14:30', dueInH: 0, status: 'Delivered' },
  { id: 'ORD-88362', serviceId: 'sv4', buyer: 'Northstar Insurance', candidate: 'Sravani K.', placed: '10 Dec, 09:55', dueInH: 0, status: 'Delivered' },
]

export const DISPUTES = [
  {
    id: 'DSP-1042', placementId: 'pl7', title: 'Replacement claim: candidate resigned on day 40', against: 'Lumen Health', opened: '4 Dec 2026', decideBy: '18 Dec 2026',
    businessDaysLeft: 4, status: 'Evidence review',
    timeline: [
      { t: 'Candidate resignation recorded by HRIS sync', d: '24 Oct 2026', done: true },
      { t: 'Lumen Health requested replacement under 90-day guarantee', d: '4 Dec 2026', done: true },
      { t: 'You uploaded evidence: exit email citing relocation', d: '6 Dec 2026', done: true },
      { t: 'Admin reviewing evidence from both sides', d: 'Now', done: false },
      { t: 'Decision due (≤ 10 business days)', d: '18 Dec 2026', done: false },
    ],
  },
  {
    id: 'DSP-0987', placementId: '', title: 'Ownership: Apex Search Associates claimed Karan Gill', against: 'Apex Search Associates', opened: '2 Oct 2026', decideBy: '16 Oct 2026',
    businessDaysLeft: 0, status: 'Decided in your favour',
    timeline: [],
  },
]
