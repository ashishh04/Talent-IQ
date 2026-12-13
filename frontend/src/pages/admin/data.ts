/** Admin console demo data. All organizations, people and figures are fictional. */

export type Tone = 'ok' | 'warn' | 'bad' | 'wait'

/* ------------------------------------------------------------------ marketplace health (ADM-13) */

export interface Kpi {
  id: string
  label: string
  value: number
  unit: string
  target: string
  /** True when the current value meets the month-12 target. */
  met: boolean
  trend: number[]
  lowerIsBetter?: boolean
  objective: string
  fmt?: (v: number) => string
}

export const KPIS: Kpi[] = [
  { id: 'ghost', label: 'Ghosting rate', value: 4.6, unit: '%', target: '< 5%', met: true, lowerIsBetter: true, objective: 'BO-3', trend: [9.8, 8.9, 8.1, 7.2, 6.4, 5.9, 5.1, 4.6] },
  { id: 'fraud', label: 'Fraud rate', value: 0.08, unit: '%', target: '< 0.1%', met: true, lowerIsBetter: true, objective: 'BO-2', trend: [0.21, 0.18, 0.16, 0.13, 0.12, 0.1, 0.09, 0.08], fmt: v => v.toFixed(2) },
  { id: 'verified', label: 'Verified profiles', value: 57.2, unit: '%', target: '≥ 60%', met: false, objective: 'BO-2', trend: [31, 36, 40, 44, 48, 51, 54, 57.2] },
  { id: 'firstmatch', label: 'Time to first match', value: 1.7, unit: ' min', target: 'Median ≤ 2 min', met: true, lowerIsBetter: true, objective: 'BO-1', trend: [3.4, 3.1, 2.7, 2.4, 2.2, 2.0, 1.8, 1.7], fmt: v => v.toFixed(1) },
  { id: 'resp', label: 'Employer response P90', value: 6.4, unit: ' days', target: 'P90 ≤ 7 days', met: true, lowerIsBetter: true, objective: 'BO-3', trend: [11.2, 10.4, 9.6, 8.8, 8.0, 7.3, 6.9, 6.4], fmt: v => v.toFixed(1) },
  { id: 'shortlist', label: 'Time to shortlist', value: 41, unit: ' h', target: 'Median ≤ 48 h', met: true, lowerIsBetter: true, objective: 'BO-4', trend: [96, 84, 72, 63, 55, 49, 44, 41] },
  { id: 'nps-c', label: 'NPS · candidates', value: 47, unit: '', target: '≥ 50', met: false, objective: 'BO-3', trend: [22, 28, 31, 35, 39, 42, 45, 47] },
  { id: 'nps-o', label: 'NPS · organizations', value: 43, unit: '', target: '≥ 40', met: true, objective: 'BO-3', trend: [18, 24, 29, 33, 36, 39, 41, 43] },
]

export const WEEKS = ['Oct 19', 'Oct 26', 'Nov 2', 'Nov 9', 'Nov 16', 'Nov 23', 'Nov 30', 'Dec 7']

export interface CityRow { city: string; jobs: number; candidates: number; appsPerJob: number; shortlist48: number; ghosting: number; fraud: number }

export const CITIES: CityRow[] = [
  { city: 'Bengaluru', jobs: 18420, candidates: 412600, appsPerJob: 22.4, shortlist48: 88, ghosting: 3.8, fraud: 0.06 },
  { city: 'Pune', jobs: 9210, candidates: 198300, appsPerJob: 21.5, shortlist48: 84, ghosting: 4.1, fraud: 0.05 },
  { city: 'Hyderabad', jobs: 11870, candidates: 241900, appsPerJob: 20.4, shortlist48: 79, ghosting: 5.6, fraud: 0.09 },
  { city: 'Delhi NCR', jobs: 15340, candidates: 356100, appsPerJob: 23.2, shortlist48: 71, ghosting: 7.2, fraud: 0.14 },
]

export const FAMILIES = [
  { family: 'Technology', jobs: 31200, liquidity: 82, color: '#4f46e5' },
  { family: 'Sales', jobs: 12900, liquidity: 74, color: '#0e7490' },
  { family: 'Customer operations', jobs: 10740, liquidity: 69, color: '#b45309' },
]

export const SLA_BREACHES = [
  { queue: 'Organization verification', sla: 'P90 ≤ 24 h', breaches: 6, oldest: '31 h', owner: 'Operations' },
  { queue: 'User reports triage', sla: '≤ 4 h', breaches: 2, oldest: '5 h 10 m', owner: 'Trust and Safety' },
  { queue: 'Flagged content review', sla: '≤ 24 h', breaches: 0, oldest: '9 h', owner: 'Trust and Safety' },
  { queue: 'Support first response', sla: '≤ 2 business hours', breaches: 3, oldest: '2 h 40 m', owner: 'Support' },
  { queue: 'Partner disputes', sla: '≤ 10 business days', breaches: 0, oldest: '6 days', owner: 'Finance' },
]

export const REVENUE = {
  mrr: 38400000,
  mrrTrend: [21.2, 23.8, 26.1, 28.9, 31.4, 33.7, 36.2, 38.4],
  nrr: 112,
  paying: 3912,
  payingTarget: 5000,
  mix: [
    { label: 'Subscriptions', value: 58, color: '#0e7490' },
    { label: 'Pay-per-hire', value: 21, color: '#4f46e5' },
    { label: 'Partner Exchange 15%', value: 12, color: '#b45309' },
    { label: 'Service commissions', value: 6, color: '#15803d' },
    { label: 'Education premium', value: 3, color: '#94a3b8' },
  ],
}

/* ------------------------------------------------------------------ verification queues (ADM-02) */

export interface Evidence { label: string; detail: string; tone: Tone }

export interface VerifyItem {
  id: string
  kind: 'org' | 'partner' | 'institution' | 'credential'
  name: string
  sub: string
  city: string
  /** Hours waiting in the queue. */
  waited: number
  slaHours: number
  submittedBy: string
  evidence: Evidence[]
  ai: string
  risk: number
}

export const VERIFY_QUEUE: VerifyItem[] = [
  {
    id: 'v-o1', kind: 'org', name: 'Indus Cloudworks Pvt Ltd', sub: 'IT services · 220 employees', city: 'Hyderabad', waited: 31, slaHours: 24, submittedBy: 'Kavya Reddy, HR Manager', risk: 0.08,
    evidence: [
      { label: 'GSTIN 36AAFCI4821K1Z9', detail: 'Active since Mar 2019 · legal name matches', tone: 'ok' },
      { label: 'CIN U72900TG2019PTC131204', detail: 'MCA: active, 2 directors', tone: 'ok' },
      { label: 'Work-email domain induscloudworks.in', detail: 'Domain registered 2019 · MX verified', tone: 'ok' },
      { label: 'Signatory', detail: 'Sign-up email matches a director listed on MCA', tone: 'ok' },
    ],
    ai: 'All three checks agree and the domain is 7 years old, so the risk is low; safe to approve.',
  },
  {
    id: 'v-o2', kind: 'org', name: 'Swift Hire Solutions', sub: 'Staffing · 12 employees', city: 'Delhi NCR', waited: 27, slaHours: 24, submittedBy: 'R. Kumar', risk: 0.71,
    evidence: [
      { label: 'GSTIN 07ABHFS9012M1ZQ', detail: 'Registered 19 days ago · trade name differs from sign-up name', tone: 'warn' },
      { label: 'CIN', detail: 'Not provided (partnership firm)', tone: 'wait' },
      { label: 'Work-email domain swifthire-jobs.online', detail: 'Domain registered 6 days ago · free hosting', tone: 'bad' },
      { label: 'First job draft', detail: '"Data entry from home, ₹40,000 a week" · mentions a registration kit', tone: 'bad' },
    ],
    ai: 'A 6-day-old domain plus a job draft mentioning a paid kit matches 82% of past scam takedowns, so a human must review before approval.',
  },
  {
    id: 'v-o3', kind: 'org', name: 'Ganga Agro Foods Ltd', sub: 'FMCG · 3,400 employees', city: 'Delhi NCR', waited: 9, slaHours: 24, submittedBy: 'Sunil Bhatia, TA Head', risk: 0.05,
    evidence: [
      { label: 'GSTIN 09AABCG7713P1Z2', detail: 'Active since 2008', tone: 'ok' },
      { label: 'CIN L15400UP1998PLC023811', detail: 'Listed company · MCA active', tone: 'ok' },
      { label: 'Work-email domain gangaagro.com', detail: 'Registered 2001 · SPF and DKIM pass', tone: 'ok' },
      { label: 'Signatory', detail: 'Authorisation letter uploaded, e-signed', tone: 'ok' },
    ],
    ai: 'A listed company with a 25-year-old domain and matching GST name; low risk.',
  },
  {
    id: 'v-o4', kind: 'org', name: 'Cobalt Robotics LLP', sub: 'Robotics · 85 employees', city: 'Pune', waited: 14, slaHours: 24, submittedBy: 'Aditya Joshi, Founder', risk: 0.12,
    evidence: [
      { label: 'GSTIN 27AAQFC5521H1ZK', detail: 'Active since 2022', tone: 'ok' },
      { label: 'LLPIN AAZ-4471', detail: 'MCA: active', tone: 'ok' },
      { label: 'Work-email domain cobaltrobotics.io', detail: 'GSTN lookup pending for address match', tone: 'wait' },
    ],
    ai: 'Two of three checks pass; the address match is waiting on GSTN and is the only open item.',
  },
  {
    id: 'v-p1', kind: 'partner', name: 'Talentbridge HR Consultants', sub: 'Talent partner · 8 recruiters', city: 'Bengaluru', waited: 30, slaHours: 48, submittedBy: 'Meghna Pillai, Owner', risk: 0.09,
    evidence: [
      { label: 'PAN AAKFT2290L', detail: 'Name matches the firm', tone: 'ok' },
      { label: 'GSTIN 29AAKFT2290L1Z4', detail: 'Active since 2017', tone: 'ok' },
      { label: 'Bank account ····4417 (HDFC)', detail: 'Penny-drop verified · name match 96%', tone: 'ok' },
      { label: 'Partner agreement', detail: 'Aadhaar eSign completed 11 Dec 2026', tone: 'ok' },
    ],
    ai: 'All four KYC items pass; payouts can be enabled on approval.',
  },
  {
    id: 'v-p2', kind: 'partner', name: 'CheckRight Verifications', sub: 'Service partner · background verification', city: 'Mumbai', waited: 12, slaHours: 48, submittedBy: 'Farhan Qureshi, COO', risk: 0.11,
    evidence: [
      { label: 'PAN AADCC8812Q', detail: 'Name matches', tone: 'ok' },
      { label: 'GSTIN 27AADCC8812Q1ZT', detail: 'Active since 2015', tone: 'ok' },
      { label: 'Bank account ····0921 (ICICI)', detail: 'Penny-drop pending', tone: 'wait' },
      { label: 'Partner agreement', detail: 'Sent for e-signature', tone: 'wait' },
    ],
    ai: 'Identity checks pass; payouts stay blocked until the bank account is verified (PTR-01).',
  },
  {
    id: 'v-i1', kind: 'institution', name: 'Deccan Polytechnic, Solapur', sub: 'Polytechnic · 2,100 students', city: 'Solapur', waited: 40, slaHours: 72, submittedBy: 'Prof. Anil Patwardhan, Principal', risk: 0.06,
    evidence: [
      { label: 'AISHE code S-31877', detail: 'Matches AISHE directory · standalone institution', tone: 'ok' },
      { label: 'Regulator approval', detail: 'AICTE approval letter 2026–27 uploaded', tone: 'ok' },
      { label: 'Official domain deccanpoly.ac.in', detail: '.ac.in domain · registered 2009', tone: 'ok' },
      { label: 'Authorized signatory', detail: 'Board resolution naming the Principal, e-signed', tone: 'ok' },
    ],
    ai: 'AISHE, AICTE approval and .ac.in domain all match, so it can issue credentials once approved.',
  },
  {
    id: 'v-i2', kind: 'institution', name: 'Narmada School of Management', sub: 'B-school · 640 students', city: 'Indore', waited: 52, slaHours: 72, submittedBy: 'Dr. Ritu Saxena, Director', risk: 0.24,
    evidence: [
      { label: 'AISHE code C-49921', detail: 'Name in directory differs: "Narmada Institute of Mgmt Studies"', tone: 'warn' },
      { label: 'Regulator approval', detail: 'AICTE approval found', tone: 'ok' },
      { label: 'Official domain narmadasm.edu.in', detail: 'Registered 2024', tone: 'ok' },
      { label: 'Authorized signatory', detail: 'Not yet uploaded', tone: 'wait' },
    ],
    ai: 'The AISHE name mismatch is probably a rename, but issuing credentials needs the signatory letter first.',
  },
  {
    id: 'v-c1', kind: 'credential', name: 'B.Tech marksheet · Rohit Pawar', sub: 'Claimed issuer: Sahyadri Institute of Technology', city: 'Nashik', waited: 3, slaHours: 24, submittedBy: 'Candidate upload (photo)', risk: 0.58,
    evidence: [
      { label: 'DigiLocker', detail: 'No matching document in the issuer\'s DigiLocker feed', tone: 'warn' },
      { label: 'OCR consistency', detail: 'Font and seal differ from 1,240 verified marksheets from this issuer', tone: 'bad' },
      { label: 'Issuer attestation', detail: 'Request sent to the placement office 3 h ago', tone: 'wait' },
    ],
    ai: 'The seal pattern differs from every verified marksheet from this issuer, so keep it Self-declared until the institution answers.',
  },
  {
    id: 'v-c2', kind: 'credential', name: 'Employment attestation · Sana Mirza', sub: 'Orbitly Fintech · Product Analyst 2023–2026', city: 'Bengaluru', waited: 5, slaHours: 24, submittedBy: 'Employer attestation request', risk: 0.04,
    evidence: [
      { label: 'Attester', detail: 'Verified HR admin at Orbitly Fintech (verified employer)', tone: 'ok' },
      { label: 'Dates', detail: 'Match the candidate\'s Talent Passport', tone: 'ok' },
    ],
    ai: 'A verified HR admin at a verified employer attested matching dates; this is safe to mark Employer-verified.',
  },
]

/* ------------------------------------------------------------------ trust & safety (ADM-03/04) */

export interface Signal { label: string; detail: string; weight: number }

export interface HeldJob {
  id: string
  title: string
  org: string
  orgAge: string
  city: string
  salary: string
  risk: number
  heldAgo: string
  signals: Signal[]
  excerpt: string
  ai: string
}

export const HELD_JOBS: HeldJob[] = [
  {
    id: 'h1', title: 'Work from home data entry', org: 'Swift Hire Solutions', orgAge: 'Account 2 days old · unverified', city: 'Remote', salary: '₹45,000 a week', risk: 0.94, heldAgo: '12 min ago',
    signals: [
      { label: 'Fee request', detail: '"₹2,500 registration kit" in description (breaks BR-01)', weight: 0.41 },
      { label: 'Salary outlier', detail: 'Pay is 11× the market band for data entry', weight: 0.22 },
      { label: 'New domain', detail: 'swifthire-jobs.online registered 6 days ago', weight: 0.17 },
      { label: 'Off-platform contact', detail: 'Asks applicants to message a personal WhatsApp number', weight: 0.14 },
    ],
    excerpt: 'Earn from home! No experience needed. Pay a one-time <mark>₹2,500 registration kit</mark> fee and start today. <mark>WhatsApp 98•••••210</mark> for joining.',
    ai: 'A fee request plus a salary 11 times the market band matches the most common scam pattern, so the job stays held.',
  },
  {
    id: 'h2', title: 'Airport Ground Staff (Freshers)', org: 'SkyRoute Aviation Services', orgAge: 'Account 9 days old · GST pending', city: 'Delhi NCR', salary: '₹28,000–35,000 a month', risk: 0.81,
    heldAgo: '41 min ago',
    signals: [
      { label: 'Brand impersonation', detail: 'Logo and text copied from an airline careers page', weight: 0.34 },
      { label: 'Fee request', detail: '"Refundable uniform deposit" mentioned', weight: 0.31 },
      { label: 'Bulk posting', detail: '38 near-identical jobs across 12 cities in one hour', weight: 0.16 },
    ],
    excerpt: 'Selected candidates must deposit a <mark>refundable uniform and training deposit</mark> before the interview letter is issued.',
    ai: 'Copied airline branding and a deposit request appear together in 9 of 10 confirmed airline-job scams.',
  },
  {
    id: 'h3', title: 'Part-time Product Reviewer', org: 'Clickwise Digital', orgAge: 'Account 1 day old · unverified', city: 'Remote', salary: '₹1,500–3,000 a day', risk: 0.77, heldAgo: '1 h ago',
    signals: [
      { label: 'Task scam pattern', detail: '"Like and review products, earn per task" wording', weight: 0.38 },
      { label: 'Off-platform contact', detail: 'Telegram link in description', weight: 0.24 },
      { label: 'New domain', detail: 'No website; free email address', weight: 0.15 },
    ],
    excerpt: 'Simple tasks: like and rate products, earn per task. Join our <mark>Telegram group</mark> to get your first task and a joining bonus.',
    ai: 'Pay-per-like tasks moved to Telegram is a known prepaid-task scam pattern.',
  },
  {
    id: 'h4', title: 'Sales Executive, Field', org: 'Monsoon Payments', orgAge: 'Verified employer · 2 years', city: 'Pune', salary: '₹3–9 LPA', risk: 0.38, heldAgo: '2 h ago',
    signals: [
      { label: 'Salary range too wide', detail: 'Maximum is 3× the minimum (BR-02 allows 2×)', weight: 0.28 },
      { label: 'Duplicate', detail: 'Same job posted 2 days ago', weight: 0.1 },
    ],
    excerpt: 'Fixed salary ₹3–9 LPA plus incentives. Field role covering Pune and Pimpri-Chinchwad.',
    ai: 'This is a verified employer with a rule breach rather than a scam; ask them to narrow the salary range.',
  },
]

export const REPORTS = [
  { id: 'r1', what: 'Recruiter asked for ₹1,200 "interview slot booking"', by: 'Candidate · Lucknow', target: 'Message from Swift Hire Solutions', age: '22 min', ageMin: 22, severity: 'High' },
  { id: 'r2', what: 'Job closed but still interviewing others', by: 'Candidate · Pune', target: 'Saffron Retail · Inside Sales', age: '1 h 40 m', ageMin: 100, severity: 'Medium' },
  { id: 'r3', what: 'Abusive message after rejection', by: 'Recruiter · Bengaluru', target: 'Candidate message thread', age: '3 h 15 m', ageMin: 195, severity: 'Medium' },
  { id: 'r4', what: 'Salary on offer lower than job listing', by: 'Candidate · Hyderabad', target: 'Northstar Insurance · QA Automation', age: '4 h 30 m', ageMin: 270, severity: 'Medium' },
  { id: 'r5', what: 'Fake review of employer', by: 'Organization · Pune', target: 'Review on Kestrel Software page', age: '5 h 10 m', ageMin: 310, severity: 'Low' },
]

export const PAYMENT_DETECTIONS = [
  { id: 'm1', from: 'Swift Hire Solutions', to: '214 candidates', text: 'Congratulations, you are shortlisted. Pay <mark>₹2,500 via UPI</mark> to confirm your seat.', blocked: 214, conf: 0.98 },
  { id: 'm2', from: 'SkyRoute Aviation Services', to: '38 candidates', text: 'Kindly transfer the <mark>uniform deposit of ₹4,800</mark> before your interview.', blocked: 38, conf: 0.95 },
  { id: 'm3', from: 'Freelance recruiter "Ankit"', to: '3 candidates', text: 'I can get you a referral at Orbitly, <mark>my fee is ₹5,000</mark>, payable after interview.', blocked: 3, conf: 0.89 },
]

export const MODERATION = [
  { id: 'mo1', type: 'Review', where: 'Saffron Retail brand page', text: 'Manager favours people from his own community, avoid applying if you are not one of them.', reason: 'Possible discrimination claim naming a group; check for hate speech versus a genuine workplace complaint.', reviewer: 'Verified employee' },
  { id: 'mo2', type: 'Message', where: 'Candidate to recruiter', text: 'You people are useless, I will make sure everyone knows about you.', reason: 'Harassment classifier 0.82; threat level low.', reviewer: 'Candidate' },
  { id: 'mo3', type: 'Profile', where: 'Candidate headline', text: 'Guaranteed placement in MNC, contact me for paid referrals', reason: 'Selling referrals breaches BR-01 even when posted by a candidate.', reviewer: 'Candidate' },
]

export const APPEALS = [
  { id: 'ap1', who: 'Clickwise Digital', action: 'Job takedown · task scam', filed: '2 days ago', note: 'We are a real market research firm; tasks are paid via payroll.', status: 'Open' },
  { id: 'ap2', who: 'Rakesh Yadav (candidate)', action: 'Messaging restricted 7 days', filed: '4 days ago', note: 'The message was sent in anger; I apologise and request restoration.', status: 'Open' },
]

/* ------------------------------------------------------------------ AI governance (ADM-06) */

export interface Model {
  id: string
  name: string
  purpose: string
  version: string
  owner: string
  lastAudit: string
  metric: string
  metricValue: string
  status: 'Healthy' | 'Drift alert' | 'Under review'
  dpia: boolean
  humanReview: string
  reqs: string
}

export const MODELS: Model[] = [
  { id: 'parser', name: 'Document parser', purpose: 'Resume, JD and certificate parsing in 6 live languages, including OCR for phone photos', version: 'v3.4.1', owner: 'Ishaan Gupta', lastAudit: '28 Nov 2026', metric: 'Field accuracy', metricValue: '91.8%', status: 'Drift alert', dpia: true, humanReview: '2% sampled', reqs: 'PLT-04 · NFR-10' },
  { id: 'matcher', name: 'Match engine', purpose: 'Hybrid semantic, rules and learning-to-rank on hiring outcomes; explanation for every score', version: 'v5.2.0', owner: 'Divya Menon', lastAudit: '1 Dec 2026', metric: 'Precision@10', metricValue: '0.64', status: 'Healthy', dpia: true, humanReview: '1% sampled', reqs: 'PLT-03 · BR-11' },
  { id: 'scam', name: 'Scam scorer', purpose: 'Fake-job and payment-request risk scoring before publishing and on messages', version: 'v2.9.3', owner: 'Meera Iyer', lastAudit: '20 Nov 2026', metric: 'Recall at 0.7', metricValue: '96.1%', status: 'Healthy', dpia: true, humanReview: 'All holds', reqs: 'ADM-03 · USR-20' },
  { id: 'coach', name: 'Mock-interview coach', purpose: 'Career Copilot interview feedback within 60 seconds of a session', version: 'v1.3.0', owner: 'Rhea Kapoor', lastAudit: '15 Nov 2026', metric: 'Feedback agreement', metricValue: '0.81', status: 'Under review', dpia: true, humanReview: '5% sampled', reqs: 'USR-13 · R2' },
  { id: 'aidetect', name: 'AI-application detector', purpose: 'Flags near-duplicate, mass-generated or mismatched applications; never rejects', version: 'v1.8.2', owner: 'Ishaan Gupta', lastAudit: '25 Nov 2026', metric: 'Precision', metricValue: '93.4%', status: 'Healthy', dpia: true, humanReview: '3% sampled', reqs: 'ORG-23' },
]

export interface FairRow { group: string; air: number; n: number }

export const FAIRNESS: Record<string, FairRow[]> = {
  Gender: [
    { group: 'Men (reference)', air: 1, n: 184200 },
    { group: 'Women', air: 0.91, n: 126900 },
    { group: 'Non-binary / other', air: 0.88, n: 1420 },
  ],
  'Age band': [
    { group: '22–29 (reference)', air: 1, n: 168400 },
    { group: '30–39', air: 0.94, n: 98100 },
    { group: '40–49', air: 0.83, n: 31800 },
    { group: '50+', air: 0.76, n: 8900 },
  ],
  Region: [
    { group: 'South (reference)', air: 1, n: 121300 },
    { group: 'West', air: 0.97, n: 88200 },
    { group: 'North', air: 0.93, n: 74600 },
    { group: 'East and North-East', air: 0.86, n: 28400 },
  ],
  'Profile language': [
    { group: 'English (reference)', air: 1, n: 214700 },
    { group: 'Hindi', air: 0.92, n: 61200 },
    { group: 'Marathi', air: 0.9, n: 14300 },
    { group: 'Tamil', air: 0.84, n: 11800 },
    { group: 'Telugu', air: 0.87, n: 9600 },
    { group: 'Bengali', air: 0.89, n: 8100 },
  ],
}

export const DRIFT = [
  { id: 'd1', model: 'Document parser', what: 'Field accuracy on Tamil resumes fell from 92% to 87% this week', since: '3 days', severity: 'High', cause: 'New phone-camera resume template from a Chennai campus drive; OCR misreads two-column layouts.' },
  { id: 'd2', model: 'Mock-interview coach', what: 'Agreement with human reviewers fell from 0.86 to 0.81', since: '9 days', severity: 'Medium', cause: 'Feedback for sales-role mock interviews is harsher than reviewers on objection handling.' },
  { id: 'd3', model: 'Match engine', what: 'Input distribution shift: 18% more blue-collar profiles from WhatsApp onboarding', since: '2 weeks', severity: 'Low', cause: 'Expected after the WhatsApp launch in Delhi NCR; precision is stable.' },
]

export const SAMPLES = [
  { id: 's1', model: 'Match engine', item: 'Score 34 for Ramesh Yadav · Fleet Supervisor at Tidewater', output: 'Gap: "No English communication skill verified"', q: 'Is English needed for this Hindi-first role?' },
  { id: 's2', model: 'Document parser', item: 'Tamil resume · Karthika S.', output: 'Parsed employer "Chennai Silks" as a skill', q: 'Is the field assignment correct?' },
  { id: 's3', model: 'AI-application detector', item: 'Application to Orbitly · Neeraj T.', output: 'Flag: near-duplicate cover letter (91%)', q: 'Is this a template the candidate wrote themselves?' },
  { id: 's4', model: 'Mock-interview coach', item: 'Sales mock interview · Pooja R.', output: '"Weak objection handling", score 2/5', q: 'Would a human coach agree?' },
]

/* ------------------------------------------------------------------ finance & escrow (ADM-07/08/09/10) */

export interface Plan { id: string; name: string; price: number; period: string; seats: string; jobs: string; next?: { price: number; from: string } }

export const PLANS: Plan[] = [
  { id: 'free', name: 'Free', price: 0, period: 'month', seats: '1 seat', jobs: '2 active jobs' },
  { id: 'starter', name: 'Starter', price: 2999, period: 'month', seats: '2 seats', jobs: '5 active jobs' },
  { id: 'growth', name: 'Growth', price: 14999, period: 'month', seats: '5 seats', jobs: '25 active jobs', next: { price: 15999, from: '1 Apr 2027' } },
  { id: 'enterprise', name: 'Enterprise', price: 0, period: 'year', seats: 'Unlimited', jobs: 'Unlimited jobs · quoted' },
  { id: 'pph', name: 'Pay-per-hire', price: 4, period: '% of first-year CTC', seats: '—', jobs: '₹2,500 flat for volume roles' },
  { id: 'pro', name: 'Candidate Pro (optional)', price: 149, period: 'month', seats: 'Coaching only', jobs: 'Never visibility or ranking' },
]

export const COUPONS = [
  { code: 'CAMPUS27', what: '3 months of Growth free for campus-hiring organizations', uses: '212 / 500', ends: '31 Mar 2027', active: true },
  { code: 'PUNESME', what: '50% off Starter for 6 months, Pune SMEs', uses: '88 / 300', ends: '28 Feb 2027', active: true },
  { code: 'DIWALI26', what: '20% off annual Growth', uses: '140 / 140', ends: 'Ended 15 Nov 2026', active: false },
]

export const RECON = [
  { id: 'rc1', date: '12 Dec 2026', gateway: 1842, ours: 1842, amount: 9284400, mismatch: 0, status: 'Matched' },
  { id: 'rc2', date: '11 Dec 2026', gateway: 1907, ours: 1906, amount: 9612800, mismatch: 1, status: 'Mismatch', note: 'Gateway settled ₹14,999 (pay_Nx81Kq) with no invoice: webhook timed out at 23:58.' },
  { id: 'rc3', date: '10 Dec 2026', gateway: 1788, ours: 1788, amount: 8911500, mismatch: 0, status: 'Matched' },
  { id: 'rc4', date: '9 Dec 2026', gateway: 1820, ours: 1820, amount: 9102300, mismatch: 0, status: 'Matched' },
]

export interface LedgerRow { id: string; mandate: string; org: string; partner: string; event: string; debit: number; credit: number; ref: string; date: string }

export const LEDGER: LedgerRow[] = [
  { id: 'l1', mandate: 'MND-2041', org: 'Monsoon Payments', partner: 'Vertex Talent Partners', event: 'Escrow funded at offer acceptance · Nikhil Joshi', debit: 0, credit: 150000, ref: 'pay_Mq21Lx', date: '14 Oct' },
  { id: 'l2', mandate: 'MND-2041', org: 'Monsoon Payments', partner: 'Vertex Talent Partners', event: 'Release: platform fee 15%', debit: 22500, credit: 0, ref: 'fee_0041', date: '18 Dec' },
  { id: 'l3', mandate: 'MND-2041', org: 'Monsoon Payments', partner: 'Vertex Talent Partners', event: 'Release: TDS 10% on partner share (194J)', debit: 12750, credit: 0, ref: 'tds_0041', date: '18 Dec' },
  { id: 'l4', mandate: 'MND-2041', org: 'Monsoon Payments', partner: 'Vertex Talent Partners', event: 'Release: payout to partner', debit: 114750, credit: 0, ref: 'pout_0041', date: '18 Dec' },
  { id: 'l5', mandate: 'MND-2057', org: 'Orbitly Fintech', partner: 'Talentbridge HR Consultants', event: 'Escrow funded at offer acceptance · Sana Mirza', debit: 0, credit: 210000, ref: 'pay_Nb07Tr', date: '2 Nov' },
  { id: 'l6', mandate: 'MND-2057', org: 'Orbitly Fintech', partner: 'Talentbridge HR Consultants', event: 'Held: replacement period ends 31 Jan 2027', debit: 0, credit: 0, ref: '—', date: '—' },
  { id: 'l7', mandate: 'MND-2063', org: 'Lumen Health', partner: 'Vertex Talent Partners', event: 'Escrow funded at offer acceptance · Aisha Khan', debit: 0, credit: 96000, ref: 'pay_Nc44Pa', date: '19 Nov' },
  { id: 'l8', mandate: 'MND-2063', org: 'Lumen Health', partner: 'Vertex Talent Partners', event: 'Refund: candidate did not join (replacement not wanted)', debit: 96000, credit: 0, ref: 'rfnd_0063', date: '10 Dec' },
]

export const PAYOUTS = [
  { id: 'po1', partner: 'Vertex Talent Partners', mandates: 1, gross: 127500, tds: 12750, net: 114750, due: '18 Dec 2026', status: 'Scheduled' },
  { id: 'po2', partner: 'Talentbridge HR Consultants', mandates: 1, gross: 178500, tds: 17850, net: 160650, due: '2 Feb 2027', status: 'In escrow' },
  { id: 'po3', partner: 'Konkan Staffing Services', mandates: 2, gross: 102000, tds: 10200, net: 91800, due: '14 Dec 2026', status: 'Blocked · bank unverified' },
  { id: 'po4', partner: 'SkillForge Assessments', mandates: 0, gross: 64800, tds: 6480, net: 58320, due: '15 Dec 2026', status: 'Scheduled' },
]

export const REFUNDS = [
  { id: 'rf1', who: 'Cobalt Robotics LLP', what: 'Duplicate Growth charge (card retry)', amount: 14999, status: 'Pending approval' },
  { id: 'rf2', who: 'Lumen Health', what: 'Escrow refund, MND-2063 no-join', amount: 96000, status: 'Completed' },
  { id: 'rf3', who: 'Neha Joshi (candidate)', what: 'Pro plan cancelled within 7 days', amount: 149, status: 'Pending approval' },
]

export interface Dispute {
  id: string
  title: string
  type: 'Ownership' | 'Fee' | 'Replacement' | 'Review'
  parties: [string, string]
  amount?: number
  opened: string
  dayOf: number
  claimA: string[]
  claimB: string[]
  timeline: { when: string; what: string }[]
  ai: string
}

export const DISPUTES: Dispute[] = [
  {
    id: 'DSP-118', title: 'Who owns candidate Rahul Verma for Backend Engineer II?', type: 'Ownership', parties: ['Vertex Talent Partners', 'Talentbridge HR Consultants'], amount: 141000, opened: '5 Dec 2026', dayOf: 6,
    claimA: ['Submission at 10:42, 3 Dec, with candidate OTP consent at 10:39', 'Candidate pipeline note dated 28 Nov'],
    claimB: ['Shared candidate CV with Kestrel by email on 1 Dec', 'Says it sourced the candidate first'],
    timeline: [
      { when: '3 Dec 10:39', what: 'Candidate consented to Vertex submission by OTP' },
      { when: '3 Dec 10:42', what: 'Vertex submission passed duplicate check (1.2 s)' },
      { when: '4 Dec 16:05', what: 'Talentbridge submission rejected as duplicate' },
      { when: '5 Dec 09:12', what: 'Talentbridge opened a dispute' },
      { when: '8 Dec 14:30', what: 'Evidence window closed' },
    ],
    ai: 'Under BR-06 the first valid, consented submission on the platform owns the candidate; an off-platform email does not count, so Vertex owns him.',
  },
  {
    id: 'DSP-121', title: 'Replacement owed after early exit at Lumen Health', type: 'Replacement', parties: ['Lumen Health', 'Vertex Talent Partners'], amount: 96000, opened: '9 Dec 2026', dayOf: 3,
    claimA: ['Hire left on day 41, inside the 60-day replacement period', 'Wants a replacement or a full refund'],
    claimB: ['Exit was caused by a role change after joining', 'Offers a replacement within 30 days'],
    timeline: [
      { when: '19 Nov', what: 'Escrow funded at offer acceptance' },
      { when: '30 Nov', what: 'Joining confirmed by HRIS sync' },
      { when: '9 Dec', what: 'Candidate exit recorded; dispute opened' },
    ],
    ai: 'The exit is inside the replacement period, so the default is a replacement; a refund applies only if none is found within 30 days.',
  },
]

/* ------------------------------------------------------------------ config & flags (ADM-14/15) */

export interface ConfigItem {
  key: string
  label: string
  help: string
  value: string
  kind: 'number' | 'text' | 'select'
  options?: string[]
  unit?: string
  rule: string
  min?: number
  max?: number
}

export const CONFIG: ConfigItem[] = [
  { key: 'priority_apply_per_week', label: 'Priority Apply allowance', help: 'Priority applications per candidate per week; unused allowances do not roll over.', value: '3', kind: 'number', unit: 'per week', rule: 'BR-08', min: 0, max: 10 },
  { key: 'response_guarantee_days', label: 'Response Guarantee', help: 'Days before an application without a status update closes automatically with a reason.', value: '14', kind: 'number', unit: 'days', rule: 'BR-03', min: 7, max: 30 },
  { key: 'sla_alert_day', label: 'SLA alert day', help: 'Day on which employers get an alert for applications without a status.', value: '10', kind: 'number', unit: 'days', rule: 'ORG-12', min: 3, max: 13 },
  { key: 'job_expiry_days', label: 'Job expiry', help: 'Jobs expire unless the employer confirms they are still open.', value: '30', kind: 'number', unit: 'days', rule: 'BR-04', min: 7, max: 90 },
  { key: 'salary_max_ratio', label: 'Salary range ratio cap', help: 'Maximum of the salary range may not exceed this multiple of the minimum.', value: '2', kind: 'number', unit: '× minimum', rule: 'BR-02', min: 1, max: 3 },
  { key: 'partner_fee_cap', label: 'Partner fee cap', help: 'Highest agency fee an organization can set on a mandate.', value: '15', kind: 'number', unit: '% of CTC', rule: 'BR-07', min: 5, max: 25 },
  { key: 'replacement_days', label: 'Default replacement period', help: 'Escrow is released after joining plus this period.', value: '60', kind: 'number', unit: 'days', rule: 'BR-07', min: 30, max: 120 },
  { key: 'quiet_hours', label: 'Quiet hours', help: 'No notifications in this local-time window unless the user opts in.', value: '21:00–08:00', kind: 'select', options: ['21:00–08:00', '22:00–07:00', '20:00–09:00'], rule: 'PLT-07' },
  { key: 'marketing_cap', label: 'Marketing frequency cap', help: 'Marketing messages per user per day across email, SMS, WhatsApp and push.', value: '1', kind: 'number', unit: 'per day', rule: 'ADM-15', min: 0, max: 1 },
]

export interface Flag { key: string; name: string; release: 'MVP' | 'R2' | 'R3'; rollout: number; on: boolean; audience: string }

export const FLAGS: Flag[] = [
  { key: 'whatsapp_onboarding', name: 'WhatsApp profile builder', release: 'MVP', rollout: 100, on: true, audience: 'All candidates' },
  { key: 'blind_mode_default', name: 'Blind mode on by default for new jobs', release: 'MVP', rollout: 25, on: true, audience: 'Organizations on Growth' },
  { key: 'priority_apply', name: 'Priority Apply', release: 'R2', rollout: 10, on: true, audience: 'Pune and Bengaluru candidates' },
  { key: 'open_to_offers', name: 'Open-to-Offers anonymous card', release: 'R2', rollout: 0, on: false, audience: 'Internal staff' },
  { key: 'partner_exchange', name: 'Partner Exchange with escrow', release: 'R2', rollout: 5, on: true, audience: '20 design-partner agencies' },
  { key: 'career_copilot', name: 'Career Copilot mock interviews', release: 'R2', rollout: 15, on: true, audience: 'Final-year students' },
  { key: 'shift_gig', name: 'Shift and gig work', release: 'R3', rollout: 0, on: false, audience: 'None' },
  { key: 'employer_reviews', name: 'Verified employer reviews', release: 'R3', rollout: 0, on: false, audience: 'None' },
]

export const EXPERIMENTS = [
  { name: 'Match card: 3 reasons versus 2 reasons + 1 gap', metric: 'Apply rate', a: 11.2, b: 12.6, lift: '+12.5%', conf: 96, status: 'Significant' },
  { name: 'Response Guarantee badge on job cards', metric: 'Employer 7-day response', a: 71.4, b: 78.9, lift: '+10.5%', conf: 99, status: 'Shipped' },
  { name: 'Voice-first onboarding in Hindi', metric: 'Profile completion', a: 64.0, b: 66.1, lift: '+3.3%', conf: 71, status: 'Running' },
]

/* ------------------------------------------------------------------ audit log (ADM-01, PLT-12) */

export interface AuditEvent { id: string; ts: string; actor: string; actorRole: string; action: string; object: string; category: 'Admin action' | 'Consent' | 'Data access' | 'Config' | 'AI'; ip: string; hash: string; prev: string; elevated?: boolean }

const H = ['9f3a', 'c21e', '7b0d', 'e48a', '1fc9', 'a6b2', '5d71', '08ef', 'bb34', '62ca', 'f017', '3e8d', 'd9a5', '4c60']
const full = (h: string, i: number) => `${h}${(i * 7919).toString(16).padStart(4, '0')}${h.split('').reverse().join('')}e1${i}a7`

export const AUDIT: AuditEvent[] = [
  ['13 Dec 2026 10:41:07', 'Meera Iyer', 'Trust and Safety', 'Suspended organization pending review', 'Swift Hire Solutions (BR-01)', 'Admin action', '10.20.4.18', true],
  ['13 Dec 2026 10:38:52', 'Scam scorer v2.9.3', 'System', 'Held job before publishing · risk 0.94', 'Job "Work from home data entry"', 'AI', '—', false],
  ['13 Dec 2026 10:22:15', 'Priya Sharma', 'Candidate', 'Granted contact access', 'Kestrel Software · Associate Frontend Engineer', 'Consent', '49.36.x.x', false],
  ['13 Dec 2026 10:05:44', 'Arvind Rao', 'Support', 'Viewed user profile, read-only, with consent', 'Candidate #U-88231 (ticket SUP-5521)', 'Data access', '10.20.4.33', false],
  ['13 Dec 2026 09:58:10', 'Divya Menon', 'Super Admin', 'Changed config sla_alert_day 9 → 10', 'Business config', 'Config', '10.20.4.11', true],
  ['13 Dec 2026 09:41:36', 'Nikhil Batra', 'Finance', 'Approved payout batch', 'PB-1207 · 14 partners · ₹18,42,300', 'Admin action', '10.20.4.27', false],
  ['13 Dec 2026 09:30:02', 'Rohit Pawar', 'Candidate', 'Revoked contact access', 'Tidewater Logistics', 'Consent', '106.51.x.x', false],
  ['13 Dec 2026 09:12:47', 'Operations bot', 'System', 'Auto-closed 412 applications at day 14 with reason', 'Response Guarantee run', 'Admin action', '—', false],
  ['13 Dec 2026 08:55:19', 'Kavya Reddy', 'Organization', 'Requested data export', 'Indus Cloudworks analytics', 'Data access', '183.82.x.x', false],
  ['12 Dec 2026 19:44:03', 'Ishaan Gupta', 'Taxonomy Manager', 'Published taxonomy v41', '38 synonym changes', 'Config', '10.20.4.40', false],
  ['12 Dec 2026 18:21:55', 'Meera Iyer', 'Trust and Safety', 'Rejected appeal', 'SkyRoute Aviation Services', 'Admin action', '10.20.4.18', false],
  ['12 Dec 2026 17:02:31', 'Divya Menon', 'Super Admin', 'Granted just-in-time access to Compliance', 'Farah Siddiqui · 2 h', 'Admin action', '10.20.4.11', true],
].map((r, i, arr) => ({
  id: 'ev' + i, ts: r[0] as string, actor: r[1] as string, actorRole: r[2] as string, action: r[3] as string, object: r[4] as string,
  category: r[5] as AuditEvent['category'], ip: r[6] as string, elevated: r[7] as boolean,
  hash: full(H[i], i + 1), prev: full(H[i + 1] ?? H[0], i + 2),
}))

/* ------------------------------------------------------------------ privacy operations (ADM-12, DPDP) */

export interface DPR { id: string; who: string; type: 'Access' | 'Correction' | 'Erasure' | 'Nomination' | 'Grievance'; filed: string; daysOpen: number; limit: number; channel: string; status: 'New' | 'In progress' | 'Awaiting user' | 'Done'; note: string }

export const DPRS: DPR[] = [
  { id: 'DPR-3301', who: 'Rohit Pawar (candidate)', type: 'Erasure', filed: '20 Nov 2026', daysOpen: 23, limit: 30, channel: 'In-app', status: 'In progress', note: 'Account deletion; 2 applications under active hiring hold until employers are notified.' },
  { id: 'DPR-3315', who: 'Fatima Sheikh (candidate)', type: 'Access', filed: '11 Dec 2026', daysOpen: 2, limit: 1, channel: 'In-app', status: 'Done', note: 'Export generated in 6 h (target ≤ 24 h).' },
  { id: 'DPR-3318', who: 'Vivek Nair (candidate)', type: 'Correction', filed: '12 Dec 2026', daysOpen: 1, limit: 30, channel: 'Email', status: 'New', note: 'Employer name wrong on an Employer-verified job; needs re-attestation.' },
  { id: 'DPR-3320', who: 'Guardian of Aman Verma (17)', type: 'Erasure', filed: '12 Dec 2026', daysOpen: 1, limit: 30, channel: 'WhatsApp', status: 'New', note: 'Minor\'s data; guardian consent withdrawn (BR-14).' },
  { id: 'GRV-0412', who: 'Sunita Devi (candidate)', type: 'Grievance', filed: '6 Dec 2026', daysOpen: 7, limit: 90, channel: 'Phone', status: 'Awaiting user', note: 'Says her number was shared with an agency without consent; consent ledger shows OTP consent on 2 Dec.' },
]

export const CONSENTS = [
  { purpose: 'Share profile with an employer after a contact request', granted: 1284300, revoked: 18400, items: 'Name, phone, email, Talent Passport' },
  { purpose: 'Partner submission to a specific job', granted: 96200, revoked: 2100, items: 'Talent Passport, expected pay' },
  { purpose: 'Institution roster link', granted: 211800, revoked: 900, items: 'Academic records, readiness score' },
  { purpose: 'WhatsApp job alerts', granted: 2840000, revoked: 163000, items: 'Phone number, preferences' },
  { purpose: 'Background verification order', granted: 22400, revoked: 140, items: 'Identity, education, employment' },
]

export const BREACH_STEPS = [
  { step: 'Detect and contain', detail: 'Isolate the affected system; preserve logs' },
  { step: 'Assess', detail: 'Data items, number of people, likely harm' },
  { step: 'Notify the Data Protection Board', detail: 'Intimation without delay; detailed report within 72 hours' },
  { step: 'Notify affected people', detail: 'Plain-language notice in their language, with steps to protect themselves' },
  { step: 'Remediate and review', detail: 'Root cause, fixes, DPIA update, post-incident report' },
]

/* ------------------------------------------------------------------ taxonomy (ADM-05) */

export interface TaxSkill {
  id: string
  name: string
  family: string
  codes: string
  synonyms: { lang: string; text: string }[]
  adjacent: string[]
  jobs: number
  profiles: number
}

export const TAXONOMY: TaxSkill[] = [
  { id: 'react', name: 'React', family: 'Frontend engineering', codes: 'ESCO S1.2.3 · NCO 2512.0100', jobs: 14200, profiles: 188400,
    synonyms: [{ lang: 'en', text: 'React.js' }, { lang: 'en', text: 'ReactJS' }, { lang: 'hi', text: 'रिएक्ट' }, { lang: 'mr', text: 'रिॲक्ट' }],
    adjacent: ['JavaScript', 'TypeScript', 'Next.js', 'Redux', 'React Native'] },
  { id: 'sql', name: 'SQL', family: 'Data', codes: 'ESCO S5.6.1 · O*NET 15-1243', jobs: 22900, profiles: 241000,
    synonyms: [{ lang: 'en', text: 'Structured Query Language' }, { lang: 'en', text: 'MySQL queries' }, { lang: 'ta', text: 'எஸ்க்யூஎல்' }],
    adjacent: ['PostgreSQL', 'Data analysis', 'Excel', 'Power BI', 'Python'] },
  { id: 'forklift', name: 'Forklift operation', family: 'Warehouse and logistics', codes: 'NCO 8344.0200 · NSQF L3', jobs: 6800, profiles: 52400,
    synonyms: [{ lang: 'en', text: 'Forklift driver' }, { lang: 'hi', text: 'फोर्कलिफ्ट चलाना' }, { lang: 'bn', text: 'ফর্কলিফ্ট চালনা' }, { lang: 'te', text: 'ఫోర్క్‌లిఫ్ట్ ఆపరేషన్' }],
    adjacent: ['Warehouse safety', 'Inventory scanning', 'Reach truck operation'] },
  { id: 'telesales', name: 'Telesales', family: 'Sales', codes: 'NCO 5244.0100 · NSQF L4', jobs: 11300, profiles: 97300,
    synonyms: [{ lang: 'en', text: 'Inside sales' }, { lang: 'en', text: 'Tele-calling' }, { lang: 'hi', text: 'टेलीकॉलिंग' }, { lang: 'mr', text: 'टेलिसेल्स' }],
    adjacent: ['CRM tools', 'Negotiation', 'Customer service', 'Lead generation'] },
]

export const TAX_CHANGES = [
  { id: 'tc1', change: 'Merge "Tele-calling" into Telesales as a synonym', by: 'Ishaan Gupta', impact: '+3,140 profiles now match 11,300 Telesales jobs; average match score +2.1', status: 'Draft' },
  { id: 'tc2', change: 'Add Kannada synonym "ರಿಯಾಕ್ಟ್" to React', by: 'Ishaan Gupta', impact: '+410 Kannada-language profiles gain React matches', status: 'Draft' },
  { id: 'tc3', change: 'Split "Driving" into LMV and HMV driving', by: 'Pooja Nair', impact: '2,880 jobs re-mapped; 640 candidates lose matches to HMV-only jobs', status: 'Needs review' },
]
