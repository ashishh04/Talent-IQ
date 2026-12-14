/**
 * Admin-only seed data for the SkillIQ sections of the unified console: data health, collection runs,
 * review queues and audit entries. All names, sources and URLs are fictional.
 * Traces to the SkillIQ BRD (OBJ-x, AC-x, CR-x) and PRD (FR-Dx, FR-Mx, section 13).
 */
import type { AuditEvent } from './data'

/* ------------------------------------------------------------------ coverage (FR-D13, AC-1) */

export const COVERAGE_CATS = [
  { id: 'music', short: 'Music and audio' },
  { id: 'video', short: 'Video and photo' },
  { id: 'writing', short: 'Writing and editing' },
  { id: 'design', short: 'Design' },
  { id: 'marketing', short: 'Marketing' },
  { id: 'spaces', short: 'Studios and venues' },
] as const

export interface MarketRow {
  market: string
  status: 'Live · alpha' | 'Measuring' | 'Not launched'
  note: string
  /** Share of the 50 agreed test searches per category that return 10 or more relevant results. Null when not measured. */
  cells: (number | null)[]
  listings: number
}

export const MARKETS: MarketRow[] = [
  { market: 'Bengaluru', status: 'Live · alpha', note: 'Launch market · km', cells: [86, 90, 74, 82, 78, 84], listings: 6118 },
  { market: 'Mumbai', status: 'Measuring', note: 'Pre-launch coverage test', cells: [71, 80, 62, 69, 66, 58], listings: 3940 },
  { market: 'Bay Area', status: 'Not launched', note: 'Example in the brief · miles · sources not approved', cells: [null, null, null, null, null, null], listings: 0 },
  { market: 'Dubai', status: 'Not launched', note: 'Awaiting legal review (UAE PDPL)', cells: [null, null, null, null, null, null], listings: 0 },
]

/** Weakest skill per category in Bengaluru, used to explain a selected heat cell. */
export const THIN_SKILLS: Record<string, { skill: string; avg: number; fix: string }> = {
  music: { skill: 'Sitar player', avg: 4, fix: 'On-demand collection adds 3 more per search; seed classical ensembles directly' },
  video: { skill: 'Drone pilot', avg: 6, fix: 'Licensed drone crews list on maps; raise the maps refresh tier for this skill' },
  writing: { skill: 'Ghostwriter', avg: 4, fix: 'Writers rarely list a city; allow "remote is fine" results by default for this skill' },
  design: { skill: 'Thumbnail designer', avg: 7, fix: 'Map the synonym "thumbnail artist" and include remote results' },
  marketing: { skill: 'PR', avg: 6, fix: 'Agencies are under-tagged; review low-confidence tags in the marketing category' },
  spaces: { skill: 'Event venue', avg: 8, fix: 'Events listings site is still in legal review; seed venues through provider sign-ups' },
}

export const FRESHNESS = [
  { label: 'Verified in the last 7 days', value: 46, color: '#15803d' },
  { label: '8 to 30 days', value: 41, color: '#4f46e5' },
  { label: 'Older than 30 days (marked older)', value: 13, color: '#b45309' },
]

export const MATCH_MIX = [
  { label: 'Shared link or handle', value: 61, color: '#15803d' },
  { label: 'Name and place', value: 24, color: '#0e7490' },
  { label: 'AI triage', value: 11, color: '#7c3aed' },
  { label: 'Human review', value: 4, color: '#475569' },
]

export interface SkillKpi { id: string; label: string; value: string; target: string; met: boolean; trend: number[]; objective: string; lowerIsBetter?: boolean }
export const SKILL_KPIS: SkillKpi[] = [
  { id: 'success', label: 'Search success', value: '82%', target: '80%', met: true, trend: [71, 74, 75, 78, 79, 80, 81, 82], objective: 'OBJ-1' },
  { id: 'shortlist', label: 'Time to shortlist', value: '3m 40s', target: '< 5 min', met: true, trend: [6.8, 6.1, 5.6, 5.2, 4.6, 4.2, 3.9, 3.7], objective: 'OBJ-2', lowerIsBetter: true },
  { id: 'contact', label: 'Contact rate', value: '27%', target: '30%', met: false, trend: [18, 20, 21, 23, 24, 25, 26, 27], objective: 'OBJ-3' },
  { id: 'accept', label: 'Invitation acceptance', value: '17%', target: '15%', met: true, trend: [9, 10, 12, 13, 14, 15, 16, 17], objective: 'OBJ-4' },
  { id: 'quality', label: 'Listing quality', value: '96%', target: '95%', met: true, trend: [92, 93, 93, 94, 95, 95, 96, 96], objective: 'OBJ-6' },
  { id: 'removal', label: 'Removals within 72 h', value: '100%', target: '100%', met: true, trend: [100, 100, 100, 100, 100, 100, 100, 100], objective: 'OBJ-8' },
  { id: 'cost', label: 'Cost per search', value: '₹1.84', target: '< ₹2.60', met: true, trend: [3.1, 2.9, 2.6, 2.4, 2.2, 2.0, 1.9, 1.84], objective: 'NFR-9', lowerIsBetter: true },
  { id: 'north', label: 'Creators contacting a provider weekly', value: '1,240', target: 'north star', met: true, trend: [310, 420, 560, 690, 820, 960, 1110, 1240], objective: 'PRD 13' },
]

export const ACCEPTANCE = [
  { id: 'AC-1', text: '50 test searches per market: 10+ relevant results for 80% of them', how: 'Coverage report', status: 'Met', detail: '82% in Bengaluru' },
  { id: 'AC-2', text: '100 sampled listings: 95% have a working source link and correct location', how: 'Manual audit', status: 'Met', detail: '96 of 100 on 9 Dec' },
  { id: 'AC-3', text: 'Every listing shows its source and verified date', how: 'Sampled results', status: 'Met', detail: '0 cards without provenance' },
  { id: 'AC-4', text: 'Removal without an account completes and does not return after the next collection', how: 'Seeded test', status: 'Met', detail: 'Passed 11 Dec, re-run weekly' },
  { id: 'AC-5', text: 'A user creates a project, invites three providers and sees each status', how: 'User acceptance test', status: 'Met', detail: 'Beta cohort, 12 of 12 passed' },
  { id: 'AC-6', text: 'An invited provider claims a listing, joins the project and exchanges messages', how: 'User acceptance test', status: 'In progress', detail: '9 of 12 passed; claim by domain email pending' },
  { id: 'AC-7', text: 'A user subscribes, is billed and plan limits are enforced', how: 'Billing test', status: 'Planned', detail: 'Scheduled for general availability' },
  { id: 'AC-8', text: 'No collector runs against a source that is not on the approved register', how: 'Audit log review', status: 'Met', detail: '1 attempt blocked, 0 runs' },
] as const

/* ------------------------------------------------------------------ collection runs (FR-M1, FR-D3, FR-D4) */

export type RunStatus = 'Done' | 'Running' | 'Failed' | 'Blocked' | 'Quarantined'
export interface Run {
  id: string; sourceId: string; trigger: 'Scheduled' | 'On-demand' | 'Manual'; market: string; category: string; started: string
  status: RunStatus; fetched: number; added: number; updated: number; retired: number; quarantined: number; note?: string
}

export const RUNS: Run[] = [
  { id: 'RUN-8814', sourceId: 'music', trigger: 'On-demand', market: 'Bengaluru', category: 'Music and audio', started: '14 Dec, 09:41', status: 'Done', fetched: 22, added: 3, updated: 0, retired: 0, quarantined: 0, note: 'Search: "sitar player near me"' },
  { id: 'RUN-8813', sourceId: 'events', trigger: 'Manual', market: 'Bengaluru', category: 'Studios and venues', started: '14 Dec, 08:15', status: 'Blocked', fetched: 0, added: 0, updated: 0, retired: 0, quarantined: 0, note: 'Source is not on the approved register' },
  { id: 'RUN-8812', sourceId: 'video', trigger: 'Scheduled', market: 'Bengaluru', category: 'Video and photo', started: '14 Dec, 06:00', status: 'Done', fetched: 1180, added: 38, updated: 112, retired: 4, quarantined: 1 },
  { id: 'RUN-8811', sourceId: 'maps', trigger: 'Scheduled', market: 'Bengaluru', category: 'Studios and venues', started: '14 Dec, 04:00', status: 'Done', fetched: 2240, added: 21, updated: 190, retired: 9, quarantined: 0 },
  { id: 'RUN-8810', sourceId: 'folio', trigger: 'Scheduled', market: 'Bengaluru', category: 'Design', started: '13 Dec, 22:00', status: 'Done', fetched: 640, added: 14, updated: 48, retired: 2, quarantined: 2 },
  { id: 'RUN-8809', sourceId: 'free', trigger: 'Scheduled', market: 'Mumbai', category: 'Writing and editing', started: '13 Dec, 18:00', status: 'Failed', fetched: 120, added: 0, updated: 0, retired: 0, quarantined: 0, note: 'Partner API returned 503; retried 3 times with backoff' },
  { id: 'RUN-8807', sourceId: 'dir', trigger: 'Scheduled', market: 'Bengaluru', category: 'Music and audio', started: '13 Dec, 12:00', status: 'Quarantined', fetched: 410, added: 6, updated: 31, retired: 1, quarantined: 12, note: '12 records failed validation; held for review' },
  { id: 'RUN-8806', sourceId: 'music', trigger: 'Scheduled', market: 'Bengaluru', category: 'Music and audio', started: '13 Dec, 06:00', status: 'Done', fetched: 880, added: 17, updated: 64, retired: 3, quarantined: 0 },
]

export const REFRESH_TIERS = [
  { tier: 'Tier 1', what: 'Studios, composers and video editors in Bengaluru', freq: 'Weekly', listings: 2140 },
  { tier: 'Tier 2', what: 'Other skills in live markets', freq: 'Fortnightly', listings: 3310 },
  { tier: 'Tier 3', what: 'Markets being measured', freq: 'Monthly', listings: 3940 },
  { tier: 'Retire', what: 'Missing from every source for this long', freq: '60 days', listings: 0 },
]
export const FREQS = ['Daily', 'Weekly', 'Fortnightly', 'Monthly', '30 days', '60 days', '90 days']

/* ------------------------------------------------------------------ review queues (FR-M3, FR-D8, FR-D9, FR-D12) */

export interface MatchItem {
  id: string
  a: { name: string; source: string; detail: string; url: string }
  b: { name: string; source: string; detail: string; url: string }
  suggestion: 'Same provider' | 'Separate providers'
  confidence: number
  runnerUp: 'Same provider' | 'Separate providers'
  runnerConf: number
  reason: string
  flagged?: string
}

export const MATCH_QUEUE: MatchItem[] = [
  {
    id: 'MQ-221',
    a: { name: 'Nila Krishnan', source: 'Video platform API', detail: 'Carnatic and playback vocals · Malleshwaram · posts live-session clips', url: 'video.example/@nilasings' },
    b: { name: 'Nila K.', source: 'City business directory', detail: 'Nila K. Music Classes · Jayanagar · vocal tuition for children', url: 'citydirectory.example/nila-k-music' },
    suggestion: 'Separate providers', confidence: 0.58, runnerUp: 'Same provider', runnerConf: 0.42,
    reason: 'Same first name and skill, but different areas, different contact routes, and one record is a music school. The merged listing was reported by a member.',
    flagged: 'RP-309',
  },
  {
    id: 'MQ-220',
    a: { name: 'Pixel Pulse Motion', source: 'City business directory', detail: 'Motion design studio · Koramangala · 3 staff', url: 'citydirectory.example/pixel-pulse' },
    b: { name: 'pixelpulse', source: 'Video platform API', detail: 'Title sequences and explainers · links to pixelpulse.example', url: 'video.example/@pixelpulse' },
    suggestion: 'Same provider', confidence: 0.82, runnerUp: 'Separate providers', runnerConf: 0.18,
    reason: 'The channel links to the same website as the directory entry, and both name Koramangala. Below the 0.9 auto-merge threshold because the handle differs from the business name.',
  },
  {
    id: 'MQ-219',
    a: { name: 'Echo Room Podcasts', source: 'Maps and places service', detail: 'Podcast studio · Indiranagar · 4 mics', url: 'maps.example/place/echo-room' },
    b: { name: 'Echo Studio Rentals', source: 'City business directory', detail: 'Camera and lighting rental · Indiranagar', url: 'citydirectory.example/echo-studio-rentals' },
    suggestion: 'Separate providers', confidence: 0.71, runnerUp: 'Same provider', runnerConf: 0.29,
    reason: 'Similar names on the same street, but one rents equipment and the other is a podcast room. Phone numbers differ and neither page links to the other.',
  },
]

export interface TagItem { id: string; listing: string; source: string; text: string; suggestion: string; confidence: number; runnerUp: string; runnerConf: number }
export const TAG_QUEUE: TagItem[] = [
  { id: 'TQ-88', listing: 'Strings Collective', source: 'City business directory', text: 'Indian classical ensemble that books sitar, violin and vocals for recordings and events.', suggestion: 'Sitar player', confidence: 0.64, runnerUp: 'Event venue', runnerConf: 0.31 },
  { id: 'TQ-87', listing: 'Terrace Stage', source: 'Maps and places service', text: 'Rooftop venue for acoustic live sessions and small screenings, up to 60 guests. Sound system included.', suggestion: 'Event venue', confidence: 0.69, runnerUp: 'Recording studio', runnerConf: 0.22 },
  { id: 'TQ-86', listing: 'Dev Narayan', source: 'Portfolio sites', text: 'I write scripts for explainer and travel channels, and sometimes cut the first edit myself.', suggestion: 'Scriptwriter', confidence: 0.66, runnerUp: 'Video editor', runnerConf: 0.3 },
]

export interface QuarantineItem { id: string; run: string; source: string; record: string; reason: string; dropped?: string; kind: 'field-policy' | 'geocode' | 'age' }
export const QUARANTINE: QuarantineItem[] = [
  { id: 'QR-55', run: 'RUN-8807', source: 'City business directory', record: 'Groove Garage · drum lessons and rehearsal room', kind: 'field-policy',
    reason: 'The description contained a private mobile number. Field policy dropped it at ingestion; the record is held because no public contact route remains.',
    dropped: 'Private phone +91 98xxx xx210 · dropped, never stored' },
  { id: 'QR-54', run: 'RUN-8810', source: 'Portfolio sites', record: 'Aarav Illustrates · editorial illustration', kind: 'geocode',
    reason: 'Place text "near the big temple, old city side" could not be geocoded to an area with enough precision.' },
  { id: 'QR-53', run: 'RUN-8812', source: 'Video platform API', record: 'Young drummer channel', kind: 'age',
    reason: 'The profile says the performer is 16. No listing for anyone under 18; the record is discarded and the source link suppressed.' },
]

/* ------------------------------------------------------------------ audit entries (FR-M7, BR-6.4) */

type Row = [string, string, string, string, string, AuditEvent['category'], string]
const SK: Row[] = [
  ['14 Dec 2026 09:41:52', 'Collector · music platform', 'System', 'On-demand run RUN-8814 completed · 3 new listings', 'Search "sitar player near me" · Bengaluru', 'Data access', '—'],
  ['14 Dec 2026 09:41:20', 'Skill tagger v1.4', 'System', 'AI call: tagged 3 listings, 1 below confidence threshold', 'RUN-8814 · model call logged with input reference', 'AI', '—'],
  ['14 Dec 2026 08:15:03', 'Collector guard', 'System', 'Blocked run on a source not on the approved register', 'Events listings site · RUN-8813', 'Config', '—'],
  ['14 Dec 2026 07:58:44', 'Meera Iyer', 'Trust and Safety', 'Approved removal and added 2 links to the suppression list', 'RM-1039 · Northside Drum School', 'Admin action', '10.20.4.18'],
  ['14 Dec 2026 06:00:00', 'Collector · video platform', 'System', 'Scheduled run RUN-8812 completed · 38 new, 112 updated, 4 retired', 'Video platform API · Bengaluru', 'Data access', '—'],
  ['13 Dec 2026 16:40:12', 'Public removal form', 'Visitor', 'Removal requested; listing hidden at once', 'RM-1041 · private individual', 'Consent', '106.51.x.x'],
  ['13 Dec 2026 12:04:31', 'Field policy', 'System', 'Dropped a private phone number at ingestion', 'QR-55 · City business directory', 'Data access', '—'],
  ['13 Dec 2026 11:20:09', 'Divya Menon', 'Super Admin', 'Rejected source: terms prohibit automated collection', 'Short-video social platform', 'Config', '10.20.4.22'],
]
const hx = (i: number) => (0x5a3c91 + i * 104729).toString(16).padStart(6, '0')
export const SKILL_AUDIT: AuditEvent[] = SK.map((r, i) => ({
  id: `sk-${i}`, ts: r[0], actor: r[1], actorRole: r[2], action: r[3], object: r[4], category: r[5], ip: r[6],
  hash: `${hx(i)}d2${hx(i + 7)}`, prev: `${hx(i + 1)}d2${hx(i + 8)}`,
}))

/** Parses "13 Dec 2026 10:41:07" for sorting. */
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export function tsValue(ts: string) {
  const m = ts.match(/^(\d{1,2}) (\w{3}) (\d{4}),? (\d{2}):(\d{2})(?::(\d{2}))?/)
  if (!m) return 0
  return new Date(Number(m[3]), MON.indexOf(m[2]), Number(m[1]), Number(m[4]), Number(m[5]), Number(m[6] ?? 0)).getTime()
}
