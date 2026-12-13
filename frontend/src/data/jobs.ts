import type { Company, Job } from './types'

/** All companies are fictional demo data. */
export const COMPANIES: Company[] = [
  { id: 'kestrel', name: 'Kestrel Software', color: '#0e7490', industry: 'B2B SaaS', size: '2,000 employees', city: 'Pune', verified: true, responsiveness: 94 },
  { id: 'orbitly', name: 'Orbitly Fintech', color: '#4f46e5', industry: 'Fintech', size: '650 employees', city: 'Bengaluru', verified: true, responsiveness: 88 },
  { id: 'lumen', name: 'Lumen Health', color: '#be185d', industry: 'Healthtech', size: '420 employees', city: 'Hyderabad', verified: true, responsiveness: 81 },
  { id: 'tidewater', name: 'Tidewater Logistics', color: '#b45309', industry: 'Logistics', size: '9,000 employees', city: 'Delhi NCR', verified: true, responsiveness: 72 },
  { id: 'quanta', name: 'Quanta Analytics', color: '#7c3aed', industry: 'Data & AI', size: '180 employees', city: 'Bengaluru', verified: true, responsiveness: 91 },
  { id: 'saffron', name: 'Saffron Retail', color: '#ea580c', industry: 'Retail', size: '12,000 employees', city: 'Delhi NCR', verified: true, responsiveness: 64 },
  { id: 'monsoon', name: 'Monsoon Payments', color: '#0369a1', industry: 'Payments', size: '300 employees', city: 'Pune', verified: true, responsiveness: 86 },
  { id: 'pixelmint', name: 'Pixelmint Studio', color: '#15803d', industry: 'Design agency', size: '60 employees', city: 'Remote', verified: true, responsiveness: 97 },
  { id: 'northstar', name: 'Northstar Insurance', color: '#1e2a4a', industry: 'Insurance', size: '5,500 employees', city: 'Hyderabad', verified: true, responsiveness: 77 },
]

export const companyById = (id: string) => COMPANIES.find(c => c.id === id) ?? COMPANIES[0]

export const JOBS: Job[] = [
  {
    id: 'j-kes-fe', title: 'Associate Frontend Engineer', companyId: 'kestrel', city: 'Pune', workMode: 'Hybrid', type: 'Full-time',
    salaryMin: 8, salaryMax: 12, experience: '0–2 years', family: 'Technology',
    skills: ['React', 'TypeScript', 'JavaScript', 'CSS', 'Testing'],
    match: 91, reasons: ['React skill Assessed at Advanced (top 12%)', 'Internship at Orbitly is Employer-verified', 'Pune is in your preferred cities'],
    gaps: ['TypeScript is self-declared, not verified', 'No unit-testing project on your Passport', 'Notice: joins after July 2027 graduation'],
    postedDaysAgo: 1, applicants: 64,
    summary: 'Build the design-system components behind Kestrel\'s hiring analytics product, pairing with a senior engineer for your first 90 days.',
  },
  {
    id: 'j-orb-sde', title: 'Software Engineer I, Payments UI', companyId: 'orbitly', city: 'Bengaluru', workMode: 'Hybrid', type: 'Full-time',
    salaryMin: 12, salaryMax: 16, experience: '0–2 years', family: 'Technology',
    skills: ['React', 'JavaScript', 'REST APIs', 'Git'],
    match: 87, reasons: ['You interned on this team; manager attested your work', 'React and JavaScript both Assessed', 'Salary band matches your expectation'],
    gaps: ['Bengaluru is your second city preference', 'Redux not on your Passport', 'Accessibility testing experience is light'],
    postedDaysAgo: 3, applicants: 212,
    summary: 'Ship the checkout and refunds screens used by 40,000 merchants. Strong mentoring culture and a 6-week onboarding plan.',
  },
  {
    id: 'j-qua-da', title: 'Graduate Data Analyst', companyId: 'quanta', city: 'Bengaluru', workMode: 'Remote', type: 'Full-time',
    salaryMin: 7, salaryMax: 10, experience: '0–1 years', family: 'Data',
    skills: ['SQL', 'Python', 'Statistics', 'Dashboards'],
    match: 78, reasons: ['Python is Institution-verified', 'Remote matches your work-mode preference', 'Strong DSA scores signal analytical skill'],
    gaps: ['SQL is self-declared; a 15-min test would verify it', 'No dashboarding tool on your Passport', 'Statistics coursework not imported yet'],
    postedDaysAgo: 2, applicants: 340,
    summary: 'Turn product usage data into weekly insights for a 12-person analytics team serving retail and FMCG clients.',
  },
  {
    id: 'j-mon-fs', title: 'Full-Stack Developer (Node + React)', companyId: 'monsoon', city: 'Pune', workMode: 'On-site', type: 'Full-time',
    salaryMin: 9, salaryMax: 14, experience: '0–2 years', family: 'Technology',
    skills: ['Node.js', 'React', 'PostgreSQL', 'Docker'],
    match: 83, reasons: ['React Assessed at Advanced', 'Pune matches your preference', 'Node.js listed on your Passport'],
    gaps: ['Node.js is self-declared', 'No Docker experience', 'PostgreSQL not verified'],
    postedDaysAgo: 5, applicants: 98,
    summary: 'Own features end-to-end on the merchant onboarding platform: API, database and UI.',
  },
  {
    id: 'j-lum-int', title: 'Product Engineering Intern', companyId: 'lumen', city: 'Hyderabad', workMode: 'Hybrid', type: 'Internship',
    salaryMin: 0.6, salaryMax: 0.9, experience: 'Students', family: 'Technology',
    skills: ['JavaScript', 'React', 'Figma'],
    match: 74, reasons: ['Open to final-year students', 'JavaScript Assessed', 'Healthcare interest in your profile'],
    gaps: ['Hyderabad is not in your preferred cities', 'Figma not on your Passport', 'Stipend below your expectation'],
    postedDaysAgo: 4, applicants: 156,
    summary: '6-month internship building patient-facing appointment flows; pre-placement offer for strong performers. Stipend shown as annualised range.',
  },
  {
    id: 'j-pix-ui', title: 'UI Engineer, Design Systems', companyId: 'pixelmint', city: 'Remote', workMode: 'Remote', type: 'Full-time',
    salaryMin: 10, salaryMax: 15, experience: '1–3 years', family: 'Design',
    skills: ['React', 'CSS', 'Accessibility', 'Storybook'],
    match: 69, reasons: ['React Assessed at Advanced', 'Fully remote', 'Studio replies to 97% of applicants within 7 days'],
    gaps: ['Asks for 1+ year of experience', 'Accessibility not verified', 'Storybook not on your Passport'],
    postedDaysAgo: 6, applicants: 77,
    summary: 'Build and document accessible component libraries for product teams at three client companies.',
  },
  {
    id: 'j-nor-qa', title: 'QA Automation Engineer', companyId: 'northstar', city: 'Hyderabad', workMode: 'On-site', type: 'Full-time',
    salaryMin: 6, salaryMax: 9, experience: '0–2 years', family: 'Technology',
    skills: ['Selenium', 'Java', 'Testing', 'SQL'],
    match: 58, reasons: ['Open to freshers', 'SQL on your Passport', 'Large structured graduate programme'],
    gaps: ['No Selenium or Java on your Passport', 'Hyderabad not preferred', 'Testing not verified'],
    postedDaysAgo: 8, applicants: 410,
    summary: 'Automate regression suites for the policy-servicing platform used by 3 million customers.',
  },
  {
    id: 'j-tid-ops', title: 'Customer Operations Associate (Hindi, English)', companyId: 'tidewater', city: 'Delhi NCR', workMode: 'On-site', type: 'Full-time',
    salaryMin: 3.2, salaryMax: 4.5, experience: '0–2 years', family: 'Customer operations',
    skills: ['Communication', 'Hindi', 'CRM tools'],
    match: 52, reasons: ['Hindi and English on your Passport', 'Open to freshers', 'Day shift'],
    gaps: ['Role is outside your target job family', 'Delhi NCR not preferred', 'No CRM experience'],
    postedDaysAgo: 2, applicants: 890,
    summary: 'Resolve shipment queries for business customers over phone, chat and WhatsApp.',
  },
  {
    id: 'j-sfr-sales', title: 'Inside Sales Executive, B2B', companyId: 'saffron', city: 'Delhi NCR', workMode: 'On-site', type: 'Full-time',
    salaryMin: 4, salaryMax: 6.5, experience: '0–3 years', family: 'Sales',
    skills: ['Sales', 'Negotiation', 'CRM tools'],
    match: 44, reasons: ['Open to freshers', 'Communication rated strong in mock interview', 'Clear incentive structure'],
    gaps: ['Outside your target job family', 'No sales experience', 'Delhi NCR not preferred'],
    postedDaysAgo: 10, applicants: 260,
    summary: 'Grow wholesale accounts across North India with a fixed salary plus monthly incentives.',
  },
  {
    id: 'j-kes-be', title: 'Backend Engineer II', companyId: 'kestrel', city: 'Pune', workMode: 'Hybrid', type: 'Full-time',
    salaryMin: 16, salaryMax: 22, experience: '3–6 years', family: 'Technology',
    skills: ['Java', 'Spring Boot', 'PostgreSQL', 'Kafka', 'AWS'],
    match: 41, reasons: ['Pune matches your preference', 'Verified employer, 94% responsiveness', 'Strong DSA foundation'],
    gaps: ['Needs 3+ years of experience', 'No Java or Spring on your Passport', 'Kafka and AWS missing'],
    postedDaysAgo: 2, applicants: 812,
    summary: 'Scale the event pipeline that powers real-time hiring analytics for 3,000 customers. Five open seats.',
  },
]

export const jobById = (id: string) => JOBS.find(j => j.id === id)

/** Market pay bands (USR-14) — shown only when backed by ≥ 30 data points. */
export const PAY_BANDS = [
  { role: 'Frontend Engineer (0–2 yrs)', city: 'Pune', p25: 7.5, p50: 10, p75: 13, n: 412 },
  { role: 'Frontend Engineer (0–2 yrs)', city: 'Bengaluru', p25: 9, p50: 12.5, p75: 16, n: 1288 },
  { role: 'Full-Stack Developer (0–2 yrs)', city: 'Pune', p25: 8, p50: 11, p75: 14.5, n: 365 },
  { role: 'Data Analyst (0–1 yrs)', city: 'Bengaluru', p25: 6, p50: 8, p75: 10.5, n: 744 },
  { role: 'QA Automation (0–2 yrs)', city: 'Hyderabad', p25: 5, p50: 6.8, p75: 8.5, n: 230 },
]
