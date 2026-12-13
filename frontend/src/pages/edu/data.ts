/** Fictional demo data for the Education workspace (Sahyadri Institute of Technology, Nashik). Today is 13 Dec 2026. */

export const INSTITUTION = {
  name: 'Sahyadri Institute of Technology',
  city: 'Nashik',
  aishe: 'C-41827',
  approval: 'AICTE approved · affiliated to Savitribai Phule Pune University',
  students: 3000,
  signatory: 'Prof. Vinay Deshpande, Principal',
  domain: 'sitnashik.edu.in',
}

export const PROGRAMS = ['B.Tech CSE', 'B.Tech IT', 'B.Tech E&TC', 'B.Tech Mechanical', 'B.Tech Civil', 'MCA'] as const
export type Program = (typeof PROGRAMS)[number]
export const PROGRAM_SIZE: Record<Program, number> = {
  'B.Tech CSE': 180, 'B.Tech IT': 120, 'B.Tech E&TC': 110, 'B.Tech Mechanical': 100, 'B.Tech Civil': 50, MCA: 60,
}

/** Synthetic final-year roster (batch 2027, 620 students) for live eligibility counts. Deterministic. */
export interface RosterRow { program: Program; cgpa: number; backlogs: number }
function rng(seed: number) {
  let s = seed
  return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296 }
}
export const ROSTER: RosterRow[] = (() => {
  const r = rng(2027)
  const out: RosterRow[] = []
  const base: Record<Program, number> = { 'B.Tech CSE': 7.9, 'B.Tech IT': 7.6, 'B.Tech E&TC': 7.3, 'B.Tech Mechanical': 7.0, 'B.Tech Civil': 6.9, MCA: 7.7 }
  for (const p of PROGRAMS) {
    for (let i = 0; i < PROGRAM_SIZE[p]; i++) {
      const g = (r() + r() + r() - 1.5) * 1.6
      const cgpa = Math.max(5.2, Math.min(9.8, Math.round((base[p] + g) * 10) / 10))
      const x = r()
      const backlogs = cgpa < 6.5 ? (x < 0.5 ? 1 : x < 0.8 ? 2 : 0) : x < 0.08 ? 1 : x < 0.1 ? 2 : 0
      out.push({ program: p, cgpa, backlogs })
    }
  }
  return out
})()

export type LinkStatus = 'linked' | 'pending' | 'not-invited'
export type PlacementStatus = 'Placed' | 'Interviewing' | 'Seeking' | 'Higher studies' | 'Opted out'

export interface Student {
  id: string
  name: string
  program: Program | 'Diploma Computer' | 'Diploma Mechanical'
  batch: number
  cgpa: number
  backlogs: number
  readiness: number
  link: LinkStatus
  age: number
  guardian?: 'granted' | 'pending'
  status: PlacementStatus
  offer?: string
  color: string
}

export const STUDENTS: Student[] = [
  { id: 'st1', name: 'Priya Sharma', program: 'B.Tech CSE', batch: 2027, cgpa: 8.7, backlogs: 0, readiness: 86, link: 'linked', age: 21, status: 'Interviewing', offer: 'Orbitly Fintech · technical round 15 Dec', color: '#4f46e5' },
  { id: 'st2', name: 'Aniket Deshmukh', program: 'B.Tech CSE', batch: 2027, cgpa: 9.1, backlogs: 0, readiness: 91, link: 'linked', age: 21, status: 'Placed', offer: 'Kestrel Software · ₹10 LPA', color: '#0e7490' },
  { id: 'st3', name: 'Kavya Joshi', program: 'B.Tech CSE', batch: 2027, cgpa: 8.9, backlogs: 0, readiness: 83, link: 'linked', age: 22, status: 'Interviewing', offer: 'Orbitly Fintech · HR round 16 Dec', color: '#be185d' },
  { id: 'st4', name: 'Sakshi Patil', program: 'B.Tech IT', batch: 2027, cgpa: 8.2, backlogs: 0, readiness: 78, link: 'linked', age: 21, status: 'Interviewing', offer: 'Northstar Insurance · registered', color: '#7c3aed' },
  { id: 'st5', name: 'Fatima Sayyed', program: 'MCA', batch: 2027, cgpa: 8.0, backlogs: 0, readiness: 74, link: 'linked', age: 23, status: 'Placed', offer: 'Quanta Analytics · ₹7.5 LPA', color: '#15803d' },
  { id: 'st6', name: 'Aarti Bhosale', program: 'B.Tech E&TC', batch: 2027, cgpa: 8.5, backlogs: 0, readiness: 72, link: 'linked', age: 22, status: 'Placed', offer: 'Northstar Insurance · ₹6.5 LPA', color: '#0369a1' },
  { id: 'st7', name: 'Neha Kulkarni', program: 'B.Tech CSE', batch: 2027, cgpa: 7.8, backlogs: 0, readiness: 69, link: 'linked', age: 21, status: 'Seeking', color: '#ea580c' },
  { id: 'st8', name: 'Yash Thakare', program: 'B.Tech Mechanical', batch: 2027, cgpa: 7.6, backlogs: 0, readiness: 61, link: 'linked', age: 22, status: 'Placed', offer: 'Tidewater Logistics · ₹5.2 LPA', color: '#b45309' },
  { id: 'st9', name: 'Rohan Gaikwad', program: 'B.Tech E&TC', batch: 2027, cgpa: 7.4, backlogs: 1, readiness: 58, link: 'linked', age: 22, status: 'Seeking', color: '#475569' },
  { id: 'st10', name: 'Siddharth Wagh', program: 'B.Tech IT', batch: 2027, cgpa: 7.0, backlogs: 0, readiness: 55, link: 'pending', age: 22, status: 'Seeking', color: '#9333ea' },
  { id: 'st11', name: 'Mehul Jain', program: 'B.Tech Mechanical', batch: 2027, cgpa: 6.9, backlogs: 0, readiness: 52, link: 'pending', age: 22, status: 'Seeking', color: '#1e2a4a' },
  { id: 'st12', name: 'Omkar Pawar', program: 'B.Tech Civil', batch: 2027, cgpa: 7.1, backlogs: 2, readiness: 44, link: 'linked', age: 23, status: 'Seeking', color: '#0e7490' },
  { id: 'st13', name: 'Tejas More', program: 'B.Tech IT', batch: 2027, cgpa: 6.4, backlogs: 1, readiness: 39, link: 'not-invited', age: 22, status: 'Seeking', color: '#be185d' },
  { id: 'st14', name: 'Ishaan Kale', program: 'MCA', batch: 2027, cgpa: 7.9, backlogs: 0, readiness: 66, link: 'linked', age: 24, status: 'Higher studies', offer: 'M.S. admit, 2027 intake', color: '#15803d' },
  { id: 'st15', name: 'Om Gaikwad', program: 'Diploma Mechanical', batch: 2029, cgpa: 7.2, backlogs: 0, readiness: 31, link: 'pending', age: 17, guardian: 'pending', status: 'Seeking', color: '#b45309' },
  { id: 'st16', name: 'Pooja Shinde', program: 'Diploma Computer', batch: 2029, cgpa: 8.4, backlogs: 0, readiness: 47, link: 'linked', age: 16, guardian: 'granted', status: 'Seeking', color: '#7c3aed' },
]

export const BATCH_2027 = { finalYear: 620, eligible: 548, placed: 214, offers: 241, interviewing: 132, median: 6.4, highest: 18 }

export const SKILLS = ['DSA', 'SQL', 'Cloud basics', 'Web (TS/React)', 'Aptitude', 'Communication', 'Core domain', 'System design'] as const
export type SkillName = (typeof SKILLS)[number]

/** Share of students verified at the job-ready bar, by program × skill (EDU-05). */
export const HEAT: Record<Program, number[]> = {
  'B.Tech CSE': [72, 46, 15, 31, 78, 64, 70, 28],
  'B.Tech IT': [64, 48, 14, 29, 74, 61, 66, 22],
  'B.Tech E&TC': [48, 30, 10, 12, 70, 58, 72, 12],
  'B.Tech Mechanical': [22, 18, 6, 5, 66, 55, 74, 6],
  'B.Tech Civil': [15, 12, 4, 3, 62, 52, 71, 4],
  MCA: [58, 60, 16, 36, 69, 60, 63, 18],
}

/** Share of live jobs matching our students that ask for each skill (EDU-11). */
export const DEMAND: Record<SkillName, number> = {
  DSA: 52, SQL: 61, 'Cloud basics': 44, 'Web (TS/React)': 39, Aptitude: 35, Communication: 70, 'Core domain': 30, 'System design': 27,
}

export const COURSES: Record<SkillName, { title: string; provider: string; hours: number }> = {
  DSA: { title: 'DSA sprint: 40 interview problems', provider: 'Sahyadri faculty · Talent-IQ practice', hours: 20 },
  SQL: { title: 'SQL for analysts and developers', provider: 'CodeKul Academy (Partner)', hours: 12 },
  'Cloud basics': { title: 'Cloud foundations with labs', provider: 'SkyBridge Bootcamp (Partner)', hours: 16 },
  'Web (TS/React)': { title: 'TypeScript and React essentials', provider: 'CodeKul Academy (Partner)', hours: 18 },
  Aptitude: { title: 'Quantitative aptitude drills', provider: 'Sahyadri T&P cell', hours: 10 },
  Communication: { title: 'Interview communication in English and Marathi', provider: 'Sahyadri T&P cell', hours: 8 },
  'Core domain': { title: 'Core domain refresher', provider: 'Department faculty', hours: 12 },
  'System design': { title: 'System design basics for freshers', provider: 'SkyBridge Bootcamp (Partner)', hours: 10 },
}

export type DriveStatus = 'Registration open' | 'In progress' | 'Scheduled' | 'Completed'
export interface Round { name: string; inCount: number; outCount?: number; when: string; state: 'done' | 'now' | 'next' }
export interface Drive {
  id: string
  companyId?: string
  title: string
  role: string
  ctc: string
  mode: 'On-campus' | 'Virtual' | 'Pooled virtual'
  status: DriveStatus
  dates: string
  seats: number
  registered: number
  eligible: number
  rules: string
  rounds: Round[]
  offers?: number
  institutions?: string[]
}

export const DRIVES: Drive[] = [
  {
    id: 'd-orb', companyId: 'orbitly', title: 'Orbitly Fintech', role: 'Software Engineer I, Payments UI', ctc: '₹12–16 LPA', mode: 'On-campus', status: 'In progress',
    dates: '2–16 Dec 2026', seats: 10, registered: 146, eligible: 171, rules: 'CGPA ≥ 7.5 · CSE, IT, MCA · 0 active backlogs',
    rounds: [
      { name: 'Online assessment', inCount: 146, outCount: 84, when: '2 Dec', state: 'done' },
      { name: 'Technical interview', inCount: 84, outCount: 38, when: '9–12 Dec', state: 'done' },
      { name: 'HR interview', inCount: 38, when: '16 Dec', state: 'now' },
    ],
  },
  {
    id: 'd-nor', companyId: 'northstar', title: 'Northstar Insurance', role: 'QA Automation Engineer', ctc: '₹6–9 LPA', mode: 'Virtual', status: 'Registration open',
    dates: 'Registration closes 20 Dec', seats: 15, registered: 212, eligible: 318, rules: 'CGPA ≥ 6.5 · CSE, IT, E&TC, MCA · ≤ 1 backlog',
    rounds: [
      { name: 'Online assessment', inCount: 0, when: '6 Jan 2027', state: 'next' },
      { name: 'Technical interview', inCount: 0, when: '13 Jan 2027', state: 'next' },
    ],
  },
  {
    id: 'd-pool', title: 'Pune Fintech Pooled Drive', role: '6 employers · 9 roles', ctc: '₹6–16 LPA', mode: 'Pooled virtual', status: 'Scheduled',
    dates: '12–14 Mar 2027', seats: 64, registered: 0, eligible: 402, rules: 'Per-employer rules · CSE, IT, E&TC, MCA',
    institutions: ['Sahyadri Institute of Technology', 'Godavari College of Engineering', 'Deccan Institute of Engineering'],
    rounds: [
      { name: 'Common assessment', inCount: 0, when: '12 Mar 2027', state: 'next' },
      { name: 'Employer interviews', inCount: 0, when: '13–14 Mar 2027', state: 'next' },
    ],
  },
  {
    id: 'd-tid', companyId: 'tidewater', title: 'Tidewater Logistics', role: 'Graduate Engineer Trainee', ctc: '₹4.5–5.5 LPA', mode: 'On-campus', status: 'Completed',
    dates: '4–6 Nov 2026', seats: 25, registered: 118, eligible: 150, rules: 'CGPA ≥ 6.0 · Mechanical, Civil', offers: 22,
    rounds: [
      { name: 'Aptitude test', inCount: 118, outCount: 61, when: '4 Nov', state: 'done' },
      { name: 'Group discussion', inCount: 61, outCount: 34, when: '5 Nov', state: 'done' },
      { name: 'Interview', inCount: 34, outCount: 22, when: '6 Nov', state: 'done' },
    ],
  },
  {
    id: 'd-qua', companyId: 'quanta', title: 'Quanta Analytics', role: 'Graduate Data Analyst', ctc: '₹7–10 LPA', mode: 'Virtual', status: 'Completed',
    dates: '21–24 Oct 2026', seats: 8, registered: 203, eligible: 260, rules: 'CGPA ≥ 7.0 · all branches · 0 backlogs', offers: 9,
    rounds: [
      { name: 'SQL and statistics test', inCount: 203, outCount: 41, when: '21 Oct', state: 'done' },
      { name: 'Case interview', inCount: 41, outCount: 9, when: '24 Oct', state: 'done' },
    ],
  },
]

export interface DriveRequest { id: string; companyId: string; role: string; seats: number; ctc: string; when: string; rules: string; mode: string; note: string }
export const REQUESTS: DriveRequest[] = [
  { id: 'r1', companyId: 'kestrel', role: 'Associate Frontend Engineer', seats: 12, ctc: '₹8–12 LPA', when: '20–22 Jan 2027', rules: 'CGPA ≥ 7.0 · CSE, IT, MCA', mode: 'On-campus', note: 'Hired 4 Sahyadri graduates in 2026; all still on the team.' },
  { id: 'r2', companyId: 'monsoon', role: 'Full-Stack Developer', seats: 6, ctc: '₹9–14 LPA', when: '12–14 Mar 2027', rules: 'CGPA ≥ 7.5 · CSE, IT', mode: 'Join pooled drive', note: 'Wants to join the Pune Fintech Pooled Drive.' },
  { id: 'r3', companyId: 'saffron', role: 'Management Trainee, Store Operations', seats: 20, ctc: '₹4–6.5 LPA', when: 'Feb 2027', rules: 'Any branch · CGPA ≥ 6.0', mode: 'Virtual', note: 'Volume hiring across North India; relocation required.' },
]

export type CredType = 'Degree' | 'Marksheet' | 'Certificate' | 'Internship completion'
export interface Credential { id: string; type: CredType; title: string; student: string; issued: string; status: 'Active' | 'Revoked'; digilocker: boolean }

export const CREDENTIALS: Credential[] = [
  { id: 'SIT-VC-2026-04412', type: 'Marksheet', title: 'B.Tech CSE · Semester 6 marksheet', student: 'Priya Sharma', issued: '18 Jul 2026', status: 'Active', digilocker: true },
  { id: 'SIT-VC-2026-04398', type: 'Internship completion', title: 'Internship · Orbitly Fintech (May–Jul 2026)', student: 'Priya Sharma', issued: '6 Aug 2026', status: 'Active', digilocker: true },
  { id: 'SIT-VC-2026-03977', type: 'Certificate', title: 'Smart India Hackathon national finalist', student: 'Priya Sharma', issued: '2 Oct 2025', status: 'Active', digilocker: true },
  { id: 'SIT-VC-2026-04120', type: 'Degree', title: 'B.Tech Mechanical (2026)', student: 'Rutuja Pawar', issued: '28 Jul 2026', status: 'Active', digilocker: true },
  { id: 'SIT-VC-2026-04121', type: 'Degree', title: 'B.Tech CSE (2026)', student: 'Harshad Nikam', issued: '28 Jul 2026', status: 'Active', digilocker: true },
  { id: 'SIT-VC-2025-00871', type: 'Certificate', title: 'Industrial training certificate', student: 'Vishal Ahire', issued: '11 Jun 2025', status: 'Revoked', digilocker: false },
  { id: 'SIT-VC-2026-04450', type: 'Internship completion', title: 'Internship · Kestrel Software (Jun–Aug 2026)', student: 'Aniket Deshmukh', issued: '30 Aug 2026', status: 'Active', digilocker: true },
]

export const PENDING_SIGN = [
  { type: 'Marksheet' as CredType, title: 'Semester 7 marksheets · B.Tech CSE', count: 24, note: 'Results approved by Exam Cell on 11 Dec' },
  { type: 'Internship completion' as CredType, title: 'Internship completion · confirmed by employers', count: 9, note: 'Employers confirmed completion (EDU-07)' },
  { type: 'Certificate' as CredType, title: 'Cloud foundations course completion', count: 31, note: 'Pushed by SkyBridge Bootcamp API' },
]

export const REPORT_YEARS = [
  { year: '2023–24', eligible: 512, placed: 352, median: 5.6, highest: 14, higher: 34, entre: 3 },
  { year: '2024–25', eligible: 526, placed: 381, median: 6.1, highest: 16, higher: 41, entre: 5 },
  { year: '2025–26', eligible: 538, placed: 412, median: 6.8, highest: 21, higher: 47, entre: 6 },
]
