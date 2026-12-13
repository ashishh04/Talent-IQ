import type { Candidate } from './types'

/** Fictional applicants to Kestrel Software's "Backend Engineer II" role (j-kes-be). */
export const CANDIDATES: Candidate[] = [
  {
    id: 'c1', name: 'Arjun Mehta', headline: 'Backend Engineer · 4 yrs · Java, Kafka', city: 'Pune', experience: '4 yrs', college: 'COEP Technological University',
    gender: 'M', age: 27, match: 92, color: '#0e7490',
    reasons: ['Kafka pipeline at 2M events/day, Employer-verified', 'Java and Spring Assessed at Expert', 'Already in Pune; 30-day notice'],
    gaps: ['AWS certification expired in 2025', 'No people-management experience', 'Expects top of band'],
    skills: [{ name: 'Java', level: 'assessed' }, { name: 'Spring Boot', level: 'employer' }, { name: 'Kafka', level: 'employer' }, { name: 'PostgreSQL', level: 'assessed' }],
    source: 'Direct', priority: true, expectedLpa: 21, notice: '30 days', stage: 'Interview', appliedDaysAgo: 2, consent: 'granted',
  },
  {
    id: 'c2', name: 'Sneha Kulkarni', headline: 'Software Engineer · 5 yrs · Microservices', city: 'Pune', experience: '5 yrs', college: 'PICT Pune',
    gender: 'F', age: 29, match: 89, color: '#be185d',
    reasons: ['Led migration of 14 services to Spring Boot, Employer-verified', 'AWS Solutions Architect, Assessed', 'Priority Apply: strong intent'],
    gaps: ['Kafka exposure limited to consumer side', '60-day notice period', 'Last role at a services firm'],
    skills: [{ name: 'Java', level: 'employer' }, { name: 'Spring Boot', level: 'employer' }, { name: 'AWS', level: 'assessed' }, { name: 'Kafka', level: 'self' }],
    source: 'Direct', priority: true, expectedLpa: 20, notice: '60 days', stage: 'Screening', appliedDaysAgo: 1, consent: 'granted',
  },
  {
    id: 'c3', name: 'Rahul Verma', headline: 'Backend Developer · 3 yrs · Java, AWS', city: 'Hyderabad', experience: '3 yrs', college: 'JNTU Hyderabad',
    gender: 'M', age: 26, match: 86, color: '#7c3aed',
    reasons: ['AWS and PostgreSQL Assessed at Advanced', 'Open to relocate to Pune', 'Submitted by a partner with 4.6 Partner Score'],
    gaps: ['Minimum experience only', 'No streaming systems work', 'Relocation adds joining risk'],
    skills: [{ name: 'Java', level: 'assessed' }, { name: 'AWS', level: 'assessed' }, { name: 'PostgreSQL', level: 'assessed' }, { name: 'Spring Boot', level: 'self' }],
    source: 'Partner', partner: 'Vertex Talent Partners', priority: false, expectedLpa: 17, notice: '30 days', stage: 'New', appliedDaysAgo: 1, consent: 'granted',
  },
  {
    id: 'c4', name: 'Fatima Sheikh', headline: 'SDE II · 6 yrs · Distributed systems', city: 'Bengaluru', experience: '6 yrs', college: 'NIT Surathkal',
    gender: 'F', age: 30, match: 84, color: '#15803d',
    reasons: ['Kafka and Kubernetes, Employer-verified', 'Mentored 4 engineers', 'Remote-first preference fits hybrid policy'],
    gaps: ['Above band: expects ₹26 LPA', 'Based in Bengaluru', 'Java last used 2 years ago'],
    skills: [{ name: 'Kafka', level: 'employer' }, { name: 'Go', level: 'employer' }, { name: 'Java', level: 'self' }, { name: 'AWS', level: 'assessed' }],
    source: 'Direct', priority: false, expectedLpa: 26, notice: '90 days', stage: 'New', appliedDaysAgo: 3, consent: 'pending',
  },
  {
    id: 'c5', name: 'Karthik Iyer', headline: 'Java Developer · 3.5 yrs · Fintech', city: 'Pune', experience: '3.5 yrs', college: 'VIT Vellore',
    gender: 'M', age: 27, match: 81, color: '#b45309',
    reasons: ['Payments ledger in Spring Boot, Employer-verified', 'In Pune, 15-day notice', 'PostgreSQL Assessed'],
    gaps: ['No Kafka', 'No AWS', 'Smaller-scale systems'],
    skills: [{ name: 'Java', level: 'employer' }, { name: 'Spring Boot', level: 'employer' }, { name: 'PostgreSQL', level: 'assessed' }],
    source: 'Partner', partner: 'Vertex Talent Partners', priority: false, expectedLpa: 18, notice: '15 days', stage: 'Screening', appliedDaysAgo: 4, consent: 'granted',
  },
  {
    id: 'c6', name: 'Neha Agarwal', headline: 'Backend Engineer · 4 yrs · Kotlin, Spring', city: 'Delhi NCR', experience: '4 yrs', college: 'DTU Delhi',
    gender: 'F', age: 28, match: 79, color: '#0369a1',
    reasons: ['Spring Boot Assessed at Expert', 'Event-driven design experience', 'Open to Pune'],
    gaps: ['Kotlin rather than Java', 'No AWS', 'Relocation needed'],
    skills: [{ name: 'Kotlin', level: 'employer' }, { name: 'Spring Boot', level: 'assessed' }, { name: 'Kafka', level: 'self' }],
    source: 'Direct', priority: false, expectedLpa: 19, notice: '60 days', stage: 'New', appliedDaysAgo: 5, consent: 'granted',
  },
  {
    id: 'c7', name: 'Vivek Nair', headline: 'Senior Developer · 7 yrs · Java EE', city: 'Pune', experience: '7 yrs', college: 'University of Mumbai',
    gender: 'M', age: 33, match: 72, color: '#475569',
    reasons: ['7 years of Java', 'In Pune', 'Domain: enterprise SaaS'],
    gaps: ['Legacy Java EE, little Spring Boot', 'No cloud experience verified', 'Cover letter matches 140 other applications'],
    skills: [{ name: 'Java', level: 'self' }, { name: 'Oracle', level: 'self' }],
    source: 'Direct', priority: false, expectedLpa: 22, notice: '30 days', stage: 'New', appliedDaysAgo: 2, consent: 'none',
    aiFlag: 'Near-duplicate: cover letter text is 96% identical to 140 applications sent in 24 h',
  },
  {
    id: 'c8', name: 'Ananya Rao', headline: 'Graduate Engineer · 1 yr · Java', city: 'Pune', experience: '1 yr', college: 'Sahyadri Institute of Technology',
    gender: 'F', age: 23, match: 61, color: '#9333ea',
    reasons: ['Institution-verified CGPA 9.1', 'Java Assessed at Intermediate', 'Campus partner institution'],
    gaps: ['Below 3-year minimum', 'No production backend work', 'Better fit for Associate roles'],
    skills: [{ name: 'Java', level: 'assessed' }, { name: 'DSA', level: 'institution' }],
    source: 'Campus', priority: false, expectedLpa: 9, notice: 'Immediate', stage: 'New', appliedDaysAgo: 1, consent: 'granted',
  },
  {
    id: 'c9', name: 'Deepak Singh', headline: 'Developer · 2 yrs · Python, Django', city: 'Pune', experience: '2 yrs', college: 'MIT-WPU Pune',
    gender: 'M', age: 25, match: 48, color: '#ea580c',
    reasons: ['PostgreSQL Assessed', 'In Pune', 'Quick learner per referee'],
    gaps: ['Python stack, not Java', 'Below experience minimum', 'Skills list does not match profile history'],
    skills: [{ name: 'Python', level: 'assessed' }, { name: 'PostgreSQL', level: 'assessed' }],
    source: 'Direct', priority: false, expectedLpa: 14, notice: '30 days', stage: 'New', appliedDaysAgo: 6, consent: 'none',
    aiFlag: 'Mismatch: 11 skills listed that do not appear in any role on the Talent Passport',
  },
]

export const ORG_PERSONA = { name: 'Anita Desai', title: 'Talent Acquisition Lead', company: 'Kestrel Software' }
