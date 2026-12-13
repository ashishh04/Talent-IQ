import type { Application, Skill } from './types'

/** Priya — the BRD's primary candidate persona: final-year engineering student, tier-2 college, mobile-first. */
export const PRIYA = {
  name: 'Priya Sharma',
  headline: 'Final-year B.Tech, Computer Science · Frontend developer',
  city: 'Nashik',
  preferredCities: ['Pune', 'Bengaluru'],
  college: 'Sahyadri Institute of Technology, Nashik',
  graduation: 'July 2027',
  cgpa: 8.7,
  languages: ['English', 'Hindi', 'Marathi'],
  expectation: '₹8–12 LPA',
  workMode: 'Hybrid or remote',
  phone: '+91 98•••• ••42',
  profileStrength: 82,
}

export const PRIYA_SKILLS: Skill[] = [
  { name: 'React', level: 'assessed', source: 'Talent-IQ adaptive test · scored 88 (top 12%)', proficiency: 'Advanced', expires: 'Nov 2028', visible: true },
  { name: 'JavaScript', level: 'assessed', source: 'Talent-IQ adaptive test · scored 84', proficiency: 'Advanced', expires: 'Oct 2028', visible: true },
  { name: 'Data Structures & Algorithms', level: 'institution', source: 'Sahyadri Institute of Technology · Grade A+', proficiency: 'Advanced', visible: true },
  { name: 'Python', level: 'institution', source: 'Sahyadri Institute of Technology · Grade A', proficiency: 'Intermediate', visible: true },
  { name: 'REST APIs', level: 'employer', source: 'Orbitly Fintech · attested by engineering manager', proficiency: 'Intermediate', visible: true },
  { name: 'TypeScript', level: 'self', source: 'Self-declared', proficiency: 'Intermediate', visible: true },
  { name: 'SQL', level: 'self', source: 'Self-declared', proficiency: 'Intermediate', visible: true },
  { name: 'Node.js', level: 'self', source: 'Self-declared', proficiency: 'Beginner', visible: false },
]

export const PRIYA_CREDENTIALS = [
  { title: 'B.Tech Computer Science (expected 2027)', issuer: 'Sahyadri Institute of Technology', level: 'institution' as const, via: 'DigiLocker · APAAR linked', date: 'Semester 7 marksheet, Dec 2026' },
  { title: 'Class XII, Science', issuer: 'Maharashtra State Board', level: 'institution' as const, via: 'DigiLocker', date: 'May 2023' },
  { title: 'Frontend Engineering Intern', issuer: 'Orbitly Fintech', level: 'employer' as const, via: 'Employer attestation', date: 'May–Jul 2026' },
  { title: 'React — Advanced', issuer: 'Talent-IQ Assessments', level: 'assessed' as const, via: 'Proctored adaptive test', date: 'Nov 2026' },
]

export const PRIYA_WORK = [
  { role: 'Frontend Engineering Intern', org: 'Orbitly Fintech', period: 'May–Jul 2026 · 3 months', level: 'employer' as const,
    points: ['Built the refunds status screen used by 40,000 merchants', 'Cut bundle size of the checkout page by 18%'] },
  { role: 'Team lead, Smart India Hackathon', org: 'Sahyadri Institute of Technology', period: 'Sep 2025', level: 'institution' as const,
    points: ['Led a 6-person team to the national finals with a Marathi voice-form app'] },
]

/** Pre-existing applications so the tracker and Response Guarantee have history. */
export const SEED_APPLICATIONS: Application[] = [
  {
    id: 'a-orb', jobId: 'j-orb-sde', day: 9, status: 'Interview', priority: true, source: 'Direct',
    history: [
      { status: 'Applied', day: 0, note: 'Priority application sent' },
      { status: 'Viewed', day: 1, note: 'Recruiter opened your Talent Passport' },
      { status: 'Shortlisted', day: 3, note: 'Shortlisted by hiring manager' },
      { status: 'Interview', day: 6, note: 'Technical interview booked for Tue 15 Dec, 11:00' },
    ],
  },
  {
    id: 'a-qua', jobId: 'j-qua-da', day: 11, status: 'Viewed', priority: false, source: 'Direct',
    history: [
      { status: 'Applied', day: 0, note: 'Applied with tailored resume' },
      { status: 'Viewed', day: 4, note: 'Recruiter viewed your application' },
    ],
  },
  {
    id: 'a-nor', jobId: 'j-nor-qa', day: 14, status: 'Closed', priority: false, source: 'Direct', closedReason: 'Role filled by an internal candidate',
    history: [
      { status: 'Applied', day: 0, note: 'Applied' },
      { status: 'Closed', day: 12, note: 'Closed with reason: role filled internally. Your profile stays in their talent pool with consent.' },
    ],
  },
]
