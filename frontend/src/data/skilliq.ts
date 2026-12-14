/**
 * SkillIQ data: creators find people, businesses and spaces with a skill near a place, then form a team.
 * Every provider, studio, source and URL here is fictional. URLs use the reserved .example domain.
 * Traces to the SkillIQ BRD (BR-x.x, CR-x) and PRD (FR-Sx, FR-Dx, FR-Cx, FR-Px, FR-Ax, FR-Bx, FR-Mx).
 */
import type { VerifyLevel } from './types'

/* ------------------------------------------------------------------ taxonomy (PRD 6.1) */

export type ListingType = 'Person' | 'Business' | 'Space'
/** Geocoding precision (FR-D7): area-level listings show as an area, never a pin on a street. */
export type Precision = 'exact' | 'area' | 'city'

export interface SkillDef {
  name: string
  type: ListingType
  specialities: string[]
  synonyms: string[]
  /** Skills that do not need presence can include "remote is fine" results (FR-S4). */
  remoteOk: boolean
}
export interface CategoryDef { id: string; name: string; color: string; skills: SkillDef[] }

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'music', name: 'Music and audio', color: '#db2777', skills: [
      { name: 'Composer', type: 'Person', specialities: ['Short-form video scoring', 'Jingles', 'Film score'], synonyms: ['music composer', 'composer', 'music producer', 'background score', 'theme music', 'jingle'], remoteOk: true },
      { name: 'Vocalist', type: 'Person', specialities: ['Playback', 'Carnatic', 'Voice-over'], synonyms: ['singer', 'vocalist', 'voice'], remoteOk: false },
      { name: 'Sound engineer', type: 'Person', specialities: ['Mixing', 'Mastering', 'Field recording'], synonyms: ['sound engineer', 'mixing', 'mastering', 'audio engineer'], remoteOk: true },
      { name: 'Sitar player', type: 'Person', specialities: ['Fusion sessions', 'Classical'], synonyms: ['sitar'], remoteOk: false },
      { name: 'Podcast editor', type: 'Person', specialities: ['Interview edits', 'Show notes'], synonyms: ['podcast editor', 'audio editor'], remoteOk: true },
    ],
  },
  {
    id: 'video', name: 'Video and photo', color: '#0e7490', skills: [
      { name: 'Video editor', type: 'Person', specialities: ['Short-form', 'Long-form YouTube', 'Colour grading'], synonyms: ['video editor', 'editor', 'video editing', 'reels editor'], remoteOk: true },
      { name: 'Cinematographer', type: 'Person', specialities: ['Food and travel', 'Documentary'], synonyms: ['cinematographer', 'videographer', 'camera person', 'dop'], remoteOk: false },
      { name: 'Photographer', type: 'Person', specialities: ['Food photography', 'Portraits', 'Product'], synonyms: ['photographer', 'photo shoot', 'shoot', 'food photographer'], remoteOk: false },
      { name: 'Drone pilot', type: 'Person', specialities: ['Aerial b-roll'], synonyms: ['drone'], remoteOk: false },
    ],
  },
  {
    id: 'writing', name: 'Writing and editing', color: '#b45309', skills: [
      { name: 'Copy editor', type: 'Person', specialities: ['Captions', 'Long-form blogs'], synonyms: ['copy editor', 'proofreader', 'blog editor'], remoteOk: true },
      { name: 'Scriptwriter', type: 'Person', specialities: ['YouTube scripts', 'Podcast scripts'], synonyms: ['scriptwriter', 'script writer', 'script'], remoteOk: true },
      { name: 'Ghostwriter', type: 'Person', specialities: ['Newsletters', 'Books'], synonyms: ['ghostwriter', 'writer'], remoteOk: true },
    ],
  },
  {
    id: 'design', name: 'Design', color: '#7c3aed', skills: [
      { name: 'Illustrator', type: 'Person', specialities: ['Cover art', 'Editorial'], synonyms: ['illustrator', 'illustration', 'cover art', 'artist'], remoteOk: true },
      { name: 'Motion designer', type: 'Business', specialities: ['Titles', 'Explainers'], synonyms: ['motion designer', 'motion graphics', 'animator', 'animation'], remoteOk: true },
      { name: 'Thumbnail designer', type: 'Person', specialities: ['YouTube thumbnails'], synonyms: ['thumbnail'], remoteOk: true },
    ],
  },
  {
    id: 'marketing', name: 'Marketing and promotion', color: '#15803d', skills: [
      { name: 'Social media manager', type: 'Person', specialities: ['Instagram growth', 'Community'], synonyms: ['social media manager', 'social media', 'smm'], remoteOk: true },
      { name: 'Influencer marketing', type: 'Business', specialities: ['Brand partnerships', 'Campaigns'], synonyms: ['influencer marketing', 'marketing agency', 'agency', 'brand deals'], remoteOk: true },
      { name: 'PR', type: 'Business', specialities: ['Launch PR'], synonyms: ['pr', 'public relations', 'press'], remoteOk: true },
    ],
  },
  {
    id: 'spaces', name: 'Studios and venues', color: '#0369a1', skills: [
      { name: 'Recording studio', type: 'Space', specialities: ['Vocals', 'Band sessions'], synonyms: ['recording studio', 'music studio', 'studio'], remoteOk: false },
      { name: 'Podcast studio', type: 'Space', specialities: ['Two to four mics', 'Video podcast'], synonyms: ['podcast studio', 'podcast room', 'podcast'], remoteOk: false },
      { name: 'Photo studio', type: 'Space', specialities: ['Daylight', 'Cyclorama'], synonyms: ['photo studio', 'shoot space'], remoteOk: false },
      { name: 'Event venue', type: 'Space', specialities: ['Live sessions', 'Screenings'], synonyms: ['venue', 'event space', 'live session'], remoteOk: false },
    ],
  },
]

export const ALL_SKILLS = CATEGORIES.flatMap(c => c.skills.map(s => ({ ...s, category: c.id })))
export const skillDef = (name: string) => ALL_SKILLS.find(s => s.name === name)
export const categoryOf = (skill: string) => CATEGORIES.find(c => c.skills.some(s => s.name === skill))

/* ------------------------------------------------------------------ the city map (Bengaluru, launch market) */

/** Map space is 100 × 75 units. One unit is about 0.4 km, so distances on the map and in cards agree. */
export const KM_PER_UNIT = 0.4
export const MARKET = { city: 'Bengaluru', units: 'km', defaultRadiusKm: 10 }

export interface Area { name: string; x: number; y: number }
export const AREAS: Area[] = [
  { name: 'Hebbal', x: 55, y: 8 },
  { name: 'Malleshwaram', x: 35, y: 20 },
  { name: 'Frazer Town', x: 60, y: 22 },
  { name: 'Rajajinagar', x: 23, y: 29 },
  { name: 'MG Road', x: 50, y: 33 },
  { name: 'Indiranagar', x: 67, y: 32 },
  { name: 'Whitefield', x: 92, y: 35 },
  { name: 'Koramangala', x: 60, y: 46 },
  { name: 'Jayanagar', x: 42, y: 50 },
  { name: 'HSR Layout', x: 69, y: 55 },
  { name: 'Banashankari', x: 29, y: 58 },
  { name: 'JP Nagar', x: 44, y: 62 },
  { name: 'Electronic City', x: 70, y: 70 },
]
export const areaByName = (n: string) => AREAS.find(a => a.name.toLowerCase() === n.toLowerCase())
/** The creator's consented device location (FR-S3). */
export const HOME = { label: 'Near me · Indiranagar', x: 67, y: 32 }

export const distKm = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.round(Math.hypot(a.x - b.x, a.y - b.y) * KM_PER_UNIT * 10) / 10

/* ------------------------------------------------------------------ sources (FR-D1, CR-1) */

export type SourceKind = 'Official API' | 'Public page' | 'Maps and places' | 'Provider-submitted'
export type SourceStatus = 'Approved' | 'Pending review' | 'Rejected' | 'Paused'
export interface SourceDef {
  id: string; name: string; kind: SourceKind; status: SourceStatus
  method: string; terms: string; rateLimit: string; owner: string
  /** Monthly request budget in ₹ and spend so far (FR-D14, NFR-9). */
  budget: number; spent: number
  refresh: string; listings: number; lastRun: string
}

export const SOURCES: SourceDef[] = [
  { id: 'maps', name: 'Maps and places service', kind: 'Maps and places', status: 'Approved', method: 'Licensed places API', terms: 'Commercial licence; attribution shown on every card', rateLimit: '10 req/s', owner: 'Data team', budget: 40000, spent: 26400, refresh: 'Weekly', listings: 1840, lastRun: '2 h ago' },
  { id: 'music', name: 'Music platform API', kind: 'Official API', status: 'Approved', method: 'Official API, public artist profiles only', terms: 'Developer terms allow search and link-out; no audio stored', rateLimit: '5 req/s', owner: 'Data team', budget: 12000, spent: 7100, refresh: 'Fortnightly', listings: 640, lastRun: '5 h ago' },
  { id: 'video', name: 'Video platform API', kind: 'Official API', status: 'Approved', method: 'Official API, public channel metadata', terms: 'Quota-based; channel links only, no video copied', rateLimit: 'Daily quota', owner: 'Data team', budget: 15000, spent: 13900, refresh: 'Fortnightly', listings: 910, lastRun: '1 h ago' },
  { id: 'dir', name: 'City business directory', kind: 'Public page', status: 'Approved', method: 'Public page collector', terms: 'robots.txt allows listing pages; 1 request every 2 s', rateLimit: '0.5 req/s', owner: 'Data team', budget: 6000, spent: 2300, refresh: 'Monthly', listings: 1210, lastRun: 'Yesterday' },
  { id: 'folio', name: 'Portfolio sites', kind: 'Public page', status: 'Approved', method: 'Public page collector, per-site robots respected', terms: 'Only pages the owner made public; contact forms linked, never copied', rateLimit: '1 req/s per site', owner: 'Data team', budget: 8000, spent: 4100, refresh: 'Monthly', listings: 770, lastRun: '3 h ago' },
  { id: 'free', name: 'Freelance marketplace API', kind: 'Official API', status: 'Approved', method: 'Partner API', terms: 'Partner agreement; link to the provider’s marketplace page', rateLimit: '20 req/min', owner: 'Partnerships', budget: 10000, spent: 3800, refresh: 'Weekly', listings: 530, lastRun: '6 h ago' },
  { id: 'self', name: 'Provider-submitted', kind: 'Provider-submitted', status: 'Approved', method: 'Claimed profiles and direct sign-ups', terms: 'Provider owns the data and can edit or remove it', rateLimit: 'n/a', owner: 'Product', budget: 0, spent: 0, refresh: 'Live', listings: 214, lastRun: 'Live' },
  { id: 'events', name: 'Events listings site', kind: 'Public page', status: 'Pending review', method: 'Proposed: public page collector', terms: 'Legal review in progress; no collection until approved', rateLimit: 'n/a', owner: 'Legal', budget: 0, spent: 0, refresh: 'n/a', listings: 0, lastRun: 'Never' },
  { id: 'social', name: 'Short-video social platform', kind: 'Public page', status: 'Rejected', method: 'Not permitted', terms: 'Terms prohibit automated collection and no official API covers this use', rateLimit: 'n/a', owner: 'Legal', budget: 0, spent: 0, refresh: 'n/a', listings: 0, lastRun: 'Never' },
]
export const sourceById = (id: string) => SOURCES.find(s => s.id === id)!

/* ------------------------------------------------------------------ listings (BR-1.4, FR-S6) */

export type MatchMethod = 'Shared link' | 'Name and place' | 'AI triage' | 'Human review'
export interface ListingSource { sourceId: string; url: string; found: string; method: MatchMethod; confidence: number }

export interface Listing {
  id: string
  name: string
  type: ListingType
  skills: string[]
  speciality?: string
  area: string
  x: number
  y: number
  precision: Precision
  /** Two-line summary written by AI from the listing's own source text (PRD 10). */
  summary: string
  sources: ListingSource[]
  verifiedDays: number
  claimed: boolean
  rating?: number
  ratings?: number
  /** Times the listing appeared in searches this month (FR-S13). */
  appearances: number
  contactRoute: { label: string; url: string }
  remoteOk: boolean
  availability?: string
  /** A skill this provider verified on Talent-IQ: the shared skills graph. */
  talentVerified?: { skill: string; level: VerifyLevel }
  featured?: boolean
  /** True for listings added by an on-demand collection (FR-S9). */
  fresh?: boolean
}

const L = (l: Listing) => l

export const LISTINGS: Listing[] = [
  L({ id: 'l-kabir', name: 'Kabir Menon', type: 'Person', skills: ['Composer', 'Sound engineer'], speciality: 'Short-form video scoring', area: 'Indiranagar', x: 68, y: 30, precision: 'area',
    summary: 'Composer and sound designer who scores short-form food and travel videos. Releases instrumental work on a music platform and takes commissions through his portfolio.',
    sources: [{ sourceId: 'music', url: 'music.example/artist/kabir-menon', found: '2 Nov 2026', method: 'Shared link', confidence: 0.98 }, { sourceId: 'folio', url: 'kabirmenon.example', found: '9 Nov 2026', method: 'Shared link', confidence: 0.98 }],
    verifiedDays: 6, claimed: false, appearances: 312, contactRoute: { label: 'Portfolio contact form', url: 'kabirmenon.example/contact' }, remoteOk: true }),
  L({ id: 'l-tara', name: 'Tara Fernandes', type: 'Person', skills: ['Composer', 'Vocalist'], speciality: 'Jingles', area: 'Koramangala', x: 61, y: 44, precision: 'area',
    summary: 'Writes jingles and sung hooks for brand videos, with more than 40 released ad spots. Works from her own home studio.',
    sources: [{ sourceId: 'free', url: 'freelance.example/tara-fernandes', found: '21 Oct 2026', method: 'Shared link', confidence: 0.97 }, { sourceId: 'self', url: 'skilliq.example/p/tara', found: '30 Oct 2026', method: 'Shared link', confidence: 1 }],
    verifiedDays: 3, claimed: true, rating: 4.8, ratings: 12, appearances: 488, contactRoute: { label: 'Message on SkillIQ', url: 'skilliq.example/p/tara' }, remoteOk: true, availability: 'Booking from 2 Jan',
    talentVerified: { skill: 'Music production', level: 'employer' } }),
  L({ id: 'l-arjunb', name: 'Arjun Bhat', type: 'Person', skills: ['Sound engineer'], speciality: 'Mixing', area: 'Jayanagar', x: 43, y: 48, precision: 'area',
    summary: 'Mix and mastering engineer for independent musicians and podcasts. Lists credits on a music platform.',
    sources: [{ sourceId: 'music', url: 'music.example/credits/arjun-bhat', found: '14 Oct 2026', method: 'Name and place', confidence: 0.91 }, { sourceId: 'folio', url: 'arjunbhat-audio.example', found: '15 Oct 2026', method: 'Shared link', confidence: 0.96 }],
    verifiedDays: 12, claimed: true, rating: 4.6, ratings: 9, appearances: 201, contactRoute: { label: 'Portfolio booking form', url: 'arjunbhat-audio.example/book' }, remoteOk: true }),
  L({ id: 'l-nila', name: 'Nila Krishnan', type: 'Person', skills: ['Vocalist'], speciality: 'Carnatic', area: 'Malleshwaram', x: 34, y: 21, precision: 'area',
    summary: 'Carnatic-trained vocalist who records playback and fusion vocals. Performs at live sessions across the city.',
    sources: [{ sourceId: 'video', url: 'video.example/@nilasings', found: '1 Oct 2026', method: 'AI triage', confidence: 0.84 }],
    verifiedDays: 41, claimed: false, appearances: 96, contactRoute: { label: 'Business enquiry page', url: 'video.example/@nilasings/about' }, remoteOk: false }),
  L({ id: 'l-bassline', name: 'Bassline Studios', type: 'Space', skills: ['Recording studio'], speciality: 'Vocals', area: 'Koramangala', x: 58, y: 47, precision: 'exact',
    summary: 'Recording studio with a vocal booth and a live room for five. Hourly slots with an engineer included.',
    sources: [{ sourceId: 'maps', url: 'maps.example/place/bassline-studios', found: '5 Sep 2026', method: 'Shared link', confidence: 0.99 }, { sourceId: 'dir', url: 'citydirectory.example/bassline', found: '8 Sep 2026', method: 'Name and place', confidence: 0.93 }],
    verifiedDays: 2, claimed: true, rating: 4.7, ratings: 31, appearances: 640, contactRoute: { label: 'Hourly booking page', url: 'basslinestudios.example/book' }, remoteOk: false, availability: 'Slots this week' }),
  L({ id: 'l-echo', name: 'Echo Room Podcasts', type: 'Space', skills: ['Podcast studio'], speciality: 'Video podcast', area: 'Indiranagar', x: 65, y: 34, precision: 'exact',
    summary: 'Four-mic podcast room with three cameras for video podcasts. Booked by the hour, editing available on request.',
    sources: [{ sourceId: 'maps', url: 'maps.example/place/echo-room', found: '12 Sep 2026', method: 'Shared link', confidence: 0.99 }, { sourceId: 'self', url: 'skilliq.example/p/echo-room', found: '1 Oct 2026', method: 'Shared link', confidence: 1 }],
    verifiedDays: 1, claimed: true, rating: 4.9, ratings: 22, appearances: 530, contactRoute: { label: 'Hourly booking page', url: 'echoroom.example/book' }, remoteOk: false, availability: 'Weekend slots open', featured: true }),
  L({ id: 'l-micshed', name: 'The Mic Shed', type: 'Space', skills: ['Podcast studio'], speciality: 'Two to four mics', area: 'HSR Layout', x: 70, y: 56, precision: 'exact',
    summary: 'Small, quiet podcast room for two to four guests. Self-serve booking with a basic edit add-on.',
    sources: [{ sourceId: 'maps', url: 'maps.example/place/the-mic-shed', found: '20 Aug 2026', method: 'Shared link', confidence: 0.99 }],
    verifiedDays: 19, claimed: false, appearances: 188, contactRoute: { label: 'Booking page', url: 'micshed.example' }, remoteOk: false }),
  L({ id: 'l-ravi', name: 'Ravi Kulkarni', type: 'Person', skills: ['Video editor'], speciality: 'Long-form YouTube', area: 'Frazer Town', x: 61, y: 23, precision: 'area',
    summary: 'Edits long-form YouTube travel episodes and short cut-downs. Known for fast turnaround and clean colour.',
    sources: [{ sourceId: 'free', url: 'freelance.example/ravi-kulkarni', found: '3 Oct 2026', method: 'Shared link', confidence: 0.97 }, { sourceId: 'video', url: 'video.example/@ravicuts', found: '4 Oct 2026', method: 'Shared link', confidence: 0.97 }],
    verifiedDays: 5, claimed: true, rating: 4.7, ratings: 18, appearances: 402, contactRoute: { label: 'Message on SkillIQ', url: 'skilliq.example/p/ravi' }, remoteOk: true }),
  L({ id: 'l-zoya', name: 'Zoya Siddiqui', type: 'Person', skills: ['Cinematographer', 'Drone pilot'], speciality: 'Food and travel', area: 'HSR Layout', x: 68, y: 53, precision: 'area',
    summary: 'Cinematographer for food and travel series, with licensed drone b-roll. Shot two city food documentaries.',
    sources: [{ sourceId: 'video', url: 'video.example/@zoyaframes', found: '27 Sep 2026', method: 'Shared link', confidence: 0.96 }, { sourceId: 'folio', url: 'zoyasiddiqui.example', found: '28 Sep 2026', method: 'Shared link', confidence: 0.96 }],
    verifiedDays: 8, claimed: true, rating: 4.9, ratings: 14, appearances: 377, contactRoute: { label: 'Portfolio contact form', url: 'zoyasiddiqui.example/contact' }, remoteOk: false,
    talentVerified: { skill: 'Video production', level: 'assessed' } }),
  L({ id: 'l-frame', name: 'Frame & Fable Photo', type: 'Business', skills: ['Photographer'], speciality: 'Food photography', area: 'Jayanagar', x: 41, y: 51, precision: 'exact',
    summary: 'Food and product photography studio that shoots for restaurants and creators. Packages listed on its site.',
    sources: [{ sourceId: 'maps', url: 'maps.example/place/frame-and-fable', found: '2 Sep 2026', method: 'Shared link', confidence: 0.99 }, { sourceId: 'dir', url: 'citydirectory.example/frame-fable', found: '2 Sep 2026', method: 'Name and place', confidence: 0.92 }],
    verifiedDays: 9, claimed: true, rating: 4.5, ratings: 27, appearances: 455, contactRoute: { label: 'Enquiry page', url: 'frameandfable.example/enquire' }, remoteOk: false }),
  L({ id: 'l-lightbox', name: 'Lightbox Studio', type: 'Space', skills: ['Photo studio'], speciality: 'Daylight', area: 'MG Road', x: 51, y: 34, precision: 'exact',
    summary: 'Daylight photo studio with a white cyclorama and props. Half-day and full-day hire.',
    sources: [{ sourceId: 'maps', url: 'maps.example/place/lightbox-studio', found: '11 Aug 2026', method: 'Shared link', confidence: 0.99 }],
    verifiedDays: 36, claimed: false, appearances: 142, contactRoute: { label: 'Booking page', url: 'lightboxstudio.example' }, remoteOk: false }),
  L({ id: 'l-ananya', name: 'Ananya Ghosh', type: 'Person', skills: ['Copy editor', 'Scriptwriter'], speciality: 'Captions', area: 'Whitefield', x: 91, y: 36, precision: 'area',
    summary: 'Copy editor and scriptwriter for food and lifestyle creators. Edits captions, blogs and episode scripts.',
    sources: [{ sourceId: 'free', url: 'freelance.example/ananya-ghosh', found: '19 Oct 2026', method: 'Shared link', confidence: 0.97 }],
    verifiedDays: 11, claimed: true, rating: 4.8, ratings: 8, appearances: 233, contactRoute: { label: 'Marketplace profile', url: 'freelance.example/ananya-ghosh' }, remoteOk: true }),
  L({ id: 'l-dev', name: 'Dev Narayan', type: 'Person', skills: ['Scriptwriter'], speciality: 'YouTube scripts', area: 'Banashankari', x: 30, y: 57, precision: 'area',
    summary: 'Writes scripts for explainer and travel channels. Publishes writing samples on his portfolio.',
    sources: [{ sourceId: 'folio', url: 'devnarayan.example', found: '25 Sep 2026', method: 'Shared link', confidence: 0.95 }],
    verifiedDays: 27, claimed: false, appearances: 87, contactRoute: { label: 'Portfolio contact form', url: 'devnarayan.example/contact' }, remoteOk: true }),
  L({ id: 'l-sana', name: 'Sana Qureshi', type: 'Person', skills: ['Illustrator', 'Thumbnail designer'], speciality: 'Cover art', area: 'Indiranagar', x: 66, y: 29, precision: 'area',
    summary: 'Illustrator for book covers, podcast art and thumbnails. Warm, hand-drawn style.',
    sources: [{ sourceId: 'folio', url: 'sanaqureshi.example', found: '7 Oct 2026', method: 'Shared link', confidence: 0.96 }, { sourceId: 'self', url: 'skilliq.example/p/sana', found: '12 Oct 2026', method: 'Shared link', confidence: 1 }],
    verifiedDays: 4, claimed: true, rating: 4.9, ratings: 16, appearances: 361, contactRoute: { label: 'Message on SkillIQ', url: 'skilliq.example/p/sana' }, remoteOk: true }),
  L({ id: 'l-pixel', name: 'Pixel Pulse Motion', type: 'Business', skills: ['Motion designer'], speciality: 'Titles', area: 'Koramangala', x: 62, y: 48, precision: 'exact',
    summary: 'Three-person motion design studio for titles, lower thirds and short explainers.',
    sources: [{ sourceId: 'dir', url: 'citydirectory.example/pixel-pulse', found: '18 Sep 2026', method: 'Name and place', confidence: 0.9 }, { sourceId: 'video', url: 'video.example/@pixelpulse', found: '19 Sep 2026', method: 'AI triage', confidence: 0.82 }],
    verifiedDays: 15, claimed: false, appearances: 174, contactRoute: { label: 'Studio enquiry page', url: 'pixelpulse.example/contact' }, remoteOk: true }),
  L({ id: 'l-kavya', name: 'Kavya Reddy', type: 'Person', skills: ['Social media manager'], speciality: 'Instagram growth', area: 'HSR Layout', x: 71, y: 54, precision: 'area',
    summary: 'Manages social calendars and community for food creators and cafés. Shares growth case studies.',
    sources: [{ sourceId: 'free', url: 'freelance.example/kavya-reddy', found: '9 Oct 2026', method: 'Shared link', confidence: 0.97 }],
    verifiedDays: 7, claimed: true, rating: 4.6, ratings: 11, appearances: 298, contactRoute: { label: 'Marketplace profile', url: 'freelance.example/kavya-reddy' }, remoteOk: true }),
  L({ id: 'l-buzz', name: 'Buzzline Collective', type: 'Business', skills: ['Influencer marketing', 'PR'], speciality: 'Campaigns', area: 'MG Road', x: 49, y: 32, precision: 'exact',
    summary: 'Influencer marketing agency that assembles creator teams for brand launches across South India.',
    sources: [{ sourceId: 'maps', url: 'maps.example/place/buzzline', found: '30 Aug 2026', method: 'Shared link', confidence: 0.99 }, { sourceId: 'dir', url: 'citydirectory.example/buzzline', found: '1 Sep 2026', method: 'Name and place', confidence: 0.94 }],
    verifiedDays: 10, claimed: true, rating: 4.4, ratings: 19, appearances: 266, contactRoute: { label: 'Business enquiry page', url: 'buzzline.example/contact' }, remoteOk: true }),
  L({ id: 'l-terrace', name: 'Terrace Stage', type: 'Space', skills: ['Event venue'], speciality: 'Live sessions', area: 'Rajajinagar', x: 24, y: 30, precision: 'exact',
    summary: 'Rooftop venue for acoustic live sessions and small screenings, up to 60 guests.',
    sources: [{ sourceId: 'maps', url: 'maps.example/place/terrace-stage', found: '15 Jul 2026', method: 'Shared link', confidence: 0.99 }],
    verifiedDays: 52, claimed: false, appearances: 58, contactRoute: { label: 'Venue booking page', url: 'terracestage.example' }, remoteOk: false }),
]

/** Listings an on-demand collection can add when stored results are thin (FR-S9, BR-1.7). */
export const COLLECTABLE: Listing[] = [
  L({ id: 'l-irfan', name: 'Irfan Ali', type: 'Person', skills: ['Sitar player'], speciality: 'Fusion sessions', area: 'Frazer Town', x: 59, y: 21, precision: 'area',
    summary: 'Sitar player for fusion sessions and recorded sessions. Posts session clips on a video platform.',
    sources: [{ sourceId: 'video', url: 'video.example/@irfansitar', found: 'Today', method: 'Shared link', confidence: 0.95 }], verifiedDays: 0, claimed: false, appearances: 1, contactRoute: { label: 'Business enquiry page', url: 'video.example/@irfansitar/about' }, remoteOk: false, fresh: true }),
  L({ id: 'l-meghana', name: 'Meghana Rao', type: 'Person', skills: ['Sitar player'], speciality: 'Classical', area: 'Jayanagar', x: 44, y: 52, precision: 'area',
    summary: 'Classical sitar and tanpura for recordings and live sets. Teaches on weekends.',
    sources: [{ sourceId: 'folio', url: 'meghanarao.example', found: 'Today', method: 'Shared link', confidence: 0.94 }], verifiedDays: 0, claimed: false, appearances: 1, contactRoute: { label: 'Portfolio contact form', url: 'meghanarao.example/contact' }, remoteOk: false, fresh: true }),
  L({ id: 'l-strings', name: 'Strings Collective', type: 'Business', skills: ['Sitar player', 'Vocalist'], speciality: 'Fusion sessions', area: 'Malleshwaram', x: 36, y: 19, precision: 'exact',
    summary: 'Indian classical ensemble that books sitar, violin and vocals for recordings and events.',
    sources: [{ sourceId: 'dir', url: 'citydirectory.example/strings-collective', found: 'Today', method: 'Name and place', confidence: 0.92 }], verifiedDays: 0, claimed: false, appearances: 1, contactRoute: { label: 'Enquiry page', url: 'stringscollective.example' }, remoteOk: false, fresh: true }),
  L({ id: 'l-podpro', name: 'Rhea Thomas', type: 'Person', skills: ['Podcast editor'], speciality: 'Interview edits', area: 'Koramangala', x: 63, y: 45, precision: 'area',
    summary: 'Edits interview podcasts and writes show notes. Turnaround within 48 hours.',
    sources: [{ sourceId: 'free', url: 'freelance.example/rhea-thomas', found: 'Today', method: 'Shared link', confidence: 0.96 }], verifiedDays: 0, claimed: false, appearances: 1, contactRoute: { label: 'Marketplace profile', url: 'freelance.example/rhea-thomas' }, remoteOk: true, fresh: true }),
  L({ id: 'l-skyline', name: 'Skyline Aerials', type: 'Business', skills: ['Drone pilot'], speciality: 'Aerial b-roll', area: 'Hebbal', x: 54, y: 9, precision: 'exact',
    summary: 'Licensed drone crew for aerial b-roll, with permits handled for city shoots.',
    sources: [{ sourceId: 'maps', url: 'maps.example/place/skyline-aerials', found: 'Today', method: 'Shared link', confidence: 0.99 }], verifiedDays: 0, claimed: false, appearances: 1, contactRoute: { label: 'Booking page', url: 'skylineaerials.example' }, remoteOk: false, fresh: true }),
]

/** Below this many stored results, a search offers a fresh collection (FR-S9). */
export const THIN_THRESHOLD = 3

/* ------------------------------------------------------------------ query understanding (FR-S1, FR-S2) */

export interface ParsedNeed {
  skill?: string
  type?: ListingType
  place: string
  center: { x: number; y: number }
  radiusKm: number
  remote: boolean
  /** Words the parser could not place, shown so the user can fix the chips. */
  rest: string
}

/** Rules-based parsing that still works if the AI service is down (PRD 10.1). */
export function parseNeed(text: string): ParsedNeed {
  const t = ` ${text.toLowerCase().replace(/[“”"]/g, ' ')} `
  let skill: string | undefined
  let best = 0
  for (const s of ALL_SKILLS) {
    for (const syn of [s.name.toLowerCase(), ...s.synonyms]) {
      if (t.includes(` ${syn}`) && syn.length > best) { skill = s.name; best = syn.length }
    }
  }
  let place = HOME.label
  let center = { x: HOME.x, y: HOME.y }
  for (const a of AREAS) {
    if (t.includes(a.name.toLowerCase())) { place = a.name; center = { x: a.x, y: a.y } }
  }
  const r = t.match(/(?:within|under|in)\s+(\d{1,2})\s*km/)
  const radiusKm = r ? Number(r[1]) : MARKET.defaultRadiusKm
  const remote = /remote|online|anywhere/.test(t)
  const rest = t.replace(/near me|nearby|in |within \d+ ?km|remote( is fine)?/g, ' ').trim()
  return { skill, type: skill ? skillDef(skill)?.type : undefined, place, center, radiusKm, remote, rest }
}

/** Taxonomy suggestions as the user types (FR-S1): "compos" suggests Composer. */
export function suggest(text: string, n = 6): string[] {
  const q = text.trim().toLowerCase()
  if (q.length < 2) return []
  return ALL_SKILLS.filter(s => s.name.toLowerCase().includes(q) || s.synonyms.some(x => x.startsWith(q))).slice(0, n).map(s => s.name)
}

/* ------------------------------------------------------------------ ranking (FR-S8) */

export interface RankWeights { skill: number; distance: number; freshness: number; completeness: number; claimed: number; rating: number }
export const DEFAULT_WEIGHTS: RankWeights = { skill: 35, distance: 25, freshness: 15, completeness: 10, claimed: 8, rating: 7 }

export function rankScore(l: Listing, need: { skill?: string; center: { x: number; y: number }; radiusKm: number }, w: RankWeights) {
  const skillFit = !need.skill ? 0.6 : l.skills[0] === need.skill ? 1 : l.skills.includes(need.skill) ? 0.8 : 0
  const d = distKm(l, need.center)
  const distance = Math.max(0, 1 - d / Math.max(need.radiusKm * 1.5, 1))
  const freshness = l.verifiedDays <= 7 ? 1 : l.verifiedDays <= 30 ? 0.7 : 0.3
  const completeness = Math.min(1, (l.sources.length * 0.3) + (l.summary ? 0.3 : 0) + (l.availability ? 0.2 : 0) + 0.2)
  const claimed = l.claimed ? 1 : 0
  const rating = l.rating ? (l.rating - 3) / 2 : 0.4
  const total = w.skill + w.distance + w.freshness + w.completeness + w.claimed + w.rating || 1
  return Math.round((skillFit * w.skill + distance * w.distance + freshness * w.freshness + completeness * w.completeness + claimed * w.claimed + rating * w.rating) / total * 100)
}

/* ------------------------------------------------------------------ personas */

export const CREATOR = {
  name: 'Ishita Rao', title: 'Food and travel creator', handle: 'Monsoon Kitchen Diaries', followers: '240K followers',
  personas: ['Influencer or content creator', 'Podcaster'], home: 'Indiranagar, Bengaluru',
}
export const PROVIDER = {
  name: 'Kabir Menon', title: 'Composer and sound designer', listingId: 'l-kabir', home: 'Indiranagar, Bengaluru',
}

/* ------------------------------------------------------------------ projects and teams (FR-P1 to FR-P14) */

export type InviteState = 'sent' | 'viewed' | 'accepted' | 'declined' | 'expired' | 'withdrawn'
export type Permission = 'owner' | 'contributor' | 'viewer'

export interface Role { id: string; skill: string; count: number; notes?: string }
export interface Member { id: string; name: string; listingId?: string; roleId?: string; permission: Permission; joined: string; color: string }
export interface Invitation {
  id: string; projectId: string; projectTitle: string; ownerName: string; roleId: string; roleSkill: string
  /** A listing (unclaimed or claimed) or a member. */
  listingId: string; name: string
  state: InviteState; note: string; sent: string; updated: string
  /** Personal link the creator sends through the provider's own contact route (FR-C3). */
  link: string
}
export interface Task { id: string; title: string; assignee?: string; due: string; status: 'To do' | 'In progress' | 'Done' }
export interface Msg { id: string; author: string; body: string; time: string; color: string }
export interface ProjectLink { id: string; title: string; url: string; owner: string }
export interface Activity { id: string; text: string; time: string }
export interface Project {
  id: string; title: string; brief: string; location: string; start: string; end: string
  status: 'Active' | 'Planning' | 'Archived'; cover: string; owner: string
  roles: Role[]; members: Member[]; tasks: Task[]; messages: Msg[]; links: ProjectLink[]; activity: Activity[]
}

export const SEED_PROJECTS: Project[] = [
  {
    id: 'p-monsoon', title: 'Monsoon Food Trail', brief: 'A six-episode series on street food across Bengaluru in the monsoon. Each episode is a 12-minute YouTube cut plus three reels. Needs an original theme, a podcast companion episode and stills for the blog.',
    location: 'Bengaluru', start: '5 Jan 2027', end: '28 Feb 2027', status: 'Active', cover: 'linear-gradient(135deg,#db2777,#f59e0b)', owner: 'Ishita Rao',
    roles: [
      { id: 'r-comp', skill: 'Composer', count: 1, notes: 'Original theme and six short stings, warm and percussive' },
      { id: 'r-edit', skill: 'Video editor', count: 1 },
      { id: 'r-cine', skill: 'Cinematographer', count: 1 },
      { id: 'r-pod', skill: 'Podcast studio', count: 1, notes: 'Two-hour slot every other Saturday' },
      { id: 'r-photo', skill: 'Photographer', count: 1 },
      { id: 'r-copy', skill: 'Copy editor', count: 1 },
    ],
    members: [
      { id: 'm-ishita', name: 'Ishita Rao', permission: 'owner', joined: '28 Nov', color: '#db2777' },
      { id: 'm-ravi', name: 'Ravi Kulkarni', listingId: 'l-ravi', roleId: 'r-edit', permission: 'contributor', joined: '2 Dec', color: '#0e7490' },
      { id: 'm-zoya', name: 'Zoya Siddiqui', listingId: 'l-zoya', roleId: 'r-cine', permission: 'contributor', joined: '4 Dec', color: '#7c3aed' },
      { id: 'm-neha', name: 'Neha Sharma', permission: 'viewer', joined: '6 Dec', color: '#64748b' },
    ],
    tasks: [
      { id: 't1', title: 'Lock the episode 1 location list', assignee: 'Ishita Rao', due: '12 Dec', status: 'Done' },
      { id: 't2', title: 'Shot list for the Malleshwaram market', assignee: 'Zoya Siddiqui', due: '18 Dec', status: 'In progress' },
      { id: 't3', title: 'Rough cut of the teaser', assignee: 'Ravi Kulkarni', due: '22 Dec', status: 'To do' },
      { id: 't4', title: 'Theme music brief', due: '20 Dec', status: 'To do' },
      { id: 't5', title: 'Book podcast studio for 10 Jan', assignee: 'Ishita Rao', due: '19 Dec', status: 'To do' },
    ],
    messages: [
      { id: 'mg1', author: 'Ishita Rao', body: 'Welcome aboard! Episode 1 is VV Puram food street. @Zoya Siddiqui can you scout on Saturday evening?', time: '4 Dec, 18:10', color: '#db2777' },
      { id: 'mg2', author: 'Zoya Siddiqui', body: 'Yes. I’ll bring the gimbal and check the drone rules for the area.', time: '4 Dec, 18:32', color: '#7c3aed' },
      { id: 'mg3', author: 'Ravi Kulkarni', body: 'Teaser rough cut by 22 Dec works. I’ll leave room for the theme once we have a composer.', time: '9 Dec, 11:05', color: '#0e7490' },
    ],
    links: [
      { id: 'k1', title: 'Shot list (shared drive)', url: 'drive.example/monsoon/shotlist', owner: 'Zoya Siddiqui' },
      { id: 'k2', title: 'Mood board', url: 'board.example/monsoon-food-trail', owner: 'Ishita Rao' },
    ],
    activity: [
      { id: 'a1', text: 'Ishita Rao created the project', time: '28 Nov' },
      { id: 'a2', text: 'Ravi Kulkarni accepted the Video editor role', time: '2 Dec' },
      { id: 'a3', text: 'Zoya Siddiqui accepted the Cinematographer role', time: '4 Dec' },
      { id: 'a4', text: 'Ananya Ghosh declined the Copy editor role', time: '8 Dec' },
      { id: 'a5', text: 'Invitation sent to Kabir Menon for Composer', time: '11 Dec' },
    ],
  },
  {
    id: 'p-festive', title: 'Festive lights brand campaign', brief: 'Four reels and a launch event for a home-decor brand’s festive range. Agency-style team with a motion designer, social lead and illustrator.',
    location: 'Bengaluru', start: '15 Jan 2027', end: '15 Mar 2027', status: 'Planning', cover: 'linear-gradient(135deg,#7c3aed,#db2777)', owner: 'Ishita Rao',
    roles: [
      { id: 'r-motion', skill: 'Motion designer', count: 1 },
      { id: 'r-social', skill: 'Social media manager', count: 1 },
      { id: 'r-illus', skill: 'Illustrator', count: 1 },
      { id: 'r-venue', skill: 'Event venue', count: 1 },
    ],
    members: [
      { id: 'm-ishita2', name: 'Ishita Rao', permission: 'owner', joined: '9 Dec', color: '#db2777' },
      { id: 'm-kavya', name: 'Kavya Reddy', listingId: 'l-kavya', roleId: 'r-social', permission: 'contributor', joined: '11 Dec', color: '#15803d' },
    ],
    tasks: [{ id: 't6', title: 'Agree the campaign brief with the brand', assignee: 'Ishita Rao', due: '20 Dec', status: 'In progress' }],
    messages: [{ id: 'mg4', author: 'Kavya Reddy', body: 'Drafted a four-week posting calendar. Sharing it once the brief is signed.', time: '12 Dec, 10:20', color: '#15803d' }],
    links: [],
    activity: [{ id: 'a6', text: 'Ishita Rao created the project', time: '9 Dec' }, { id: 'a7', text: 'Kavya Reddy accepted the Social media manager role', time: '11 Dec' }],
  },
  {
    id: 'p-podcast', title: 'Bengaluru Bites podcast, season 1', brief: 'Eight-episode companion podcast. Wrapped in October.',
    location: 'Bengaluru', start: '1 Aug 2026', end: '20 Oct 2026', status: 'Archived', cover: 'linear-gradient(135deg,#0369a1,#14b8a6)', owner: 'Ishita Rao',
    roles: [{ id: 'r-pod2', skill: 'Podcast studio', count: 1 }, { id: 'r-pedit', skill: 'Podcast editor', count: 1 }],
    members: [{ id: 'm-ishita3', name: 'Ishita Rao', permission: 'owner', joined: '1 Aug', color: '#db2777' }, { id: 'm-echo', name: 'Echo Room Podcasts', listingId: 'l-echo', roleId: 'r-pod2', permission: 'contributor', joined: '3 Aug', color: '#0369a1' }],
    tasks: [], messages: [], links: [], activity: [{ id: 'a8', text: 'Project archived', time: '22 Oct' }],
  },
]

export const SEED_INVITES: Invitation[] = [
  { id: 'i-kabir', projectId: 'p-monsoon', projectTitle: 'Monsoon Food Trail', ownerName: 'Ishita Rao', roleId: 'r-comp', roleSkill: 'Composer', listingId: 'l-kabir', name: 'Kabir Menon', state: 'viewed', note: 'Loved your monsoon ambience piece. Would you score our six-episode food series?', sent: '11 Dec', updated: '12 Dec', link: 'skilliq.example/i/7Hq2' },
  { id: 'i-frame', projectId: 'p-monsoon', projectTitle: 'Monsoon Food Trail', ownerName: 'Ishita Rao', roleId: 'r-photo', roleSkill: 'Photographer', listingId: 'l-frame', name: 'Frame & Fable Photo', state: 'sent', note: 'Stills for six episodes and the blog.', sent: '12 Dec', updated: '12 Dec', link: 'skilliq.example/i/9Kd4' },
  { id: 'i-ananya', projectId: 'p-monsoon', projectTitle: 'Monsoon Food Trail', ownerName: 'Ishita Rao', roleId: 'r-copy', roleSkill: 'Copy editor', listingId: 'l-ananya', name: 'Ananya Ghosh', state: 'declined', note: 'Captions and blog edits, about 6 hours a week.', sent: '5 Dec', updated: '8 Dec', link: 'skilliq.example/i/2Pa8' },
  { id: 'i-ravi', projectId: 'p-monsoon', projectTitle: 'Monsoon Food Trail', ownerName: 'Ishita Rao', roleId: 'r-edit', roleSkill: 'Video editor', listingId: 'l-ravi', name: 'Ravi Kulkarni', state: 'accepted', note: '', sent: '30 Nov', updated: '2 Dec', link: 'skilliq.example/i/5Rv1' },
  { id: 'i-zoya', projectId: 'p-monsoon', projectTitle: 'Monsoon Food Trail', ownerName: 'Ishita Rao', roleId: 'r-cine', roleSkill: 'Cinematographer', listingId: 'l-zoya', name: 'Zoya Siddiqui', state: 'accepted', note: '', sent: '1 Dec', updated: '4 Dec', link: 'skilliq.example/i/6Zs3' },
  { id: 'i-sana', projectId: 'p-festive', projectTitle: 'Festive lights brand campaign', ownerName: 'Ishita Rao', roleId: 'r-illus', roleSkill: 'Illustrator', listingId: 'l-sana', name: 'Sana Qureshi', state: 'sent', note: 'Festive pattern set for reels and packaging.', sent: '12 Dec', updated: '12 Dec', link: 'skilliq.example/i/3Sq7' },
  { id: 'i-kavya', projectId: 'p-festive', projectTitle: 'Festive lights brand campaign', ownerName: 'Ishita Rao', roleId: 'r-social', roleSkill: 'Social media manager', listingId: 'l-kavya', name: 'Kavya Reddy', state: 'accepted', note: '', sent: '10 Dec', updated: '11 Dec', link: 'skilliq.example/i/8Kr2' },
  // Invitations to Kabir from other seekers, so the provider side has a real inbox.
  { id: 'i-kabir-buzz', projectId: 'p-ext-launch', projectTitle: 'Café chain launch reels', ownerName: 'Buzzline Collective', roleId: 'r-ext-jingle', roleSkill: 'Composer', listingId: 'l-kabir', name: 'Kabir Menon', state: 'sent', note: 'Three 15-second jingles for a café launch. Brief attached on acceptance.', sent: '13 Dec', updated: '13 Dec', link: 'skilliq.example/i/4Bz9' },
  { id: 'i-kabir-old', projectId: 'p-ext-doc', projectTitle: 'Lakes of Bengaluru short documentary', ownerName: 'Arnav Shetty', roleId: 'r-ext-score', roleSkill: 'Composer', listingId: 'l-kabir', name: 'Kabir Menon', state: 'expired', note: 'Ambient score for a 20-minute documentary.', sent: '2 Nov', updated: '16 Nov', link: 'skilliq.example/i/1Ar5' },
]

/** Role status from its invitations (FR-P2): filled, invited or open. */
export function roleStatus(role: Role, invites: Invitation[]): 'filled' | 'invited' | 'open' {
  const mine = invites.filter(i => i.roleId === role.id)
  if (mine.filter(i => i.state === 'accepted').length >= role.count) return 'filled'
  if (mine.some(i => i.state === 'sent' || i.state === 'viewed')) return 'invited'
  return 'open'
}

/* ------------------------------------------------------------------ plans (BRD 7, FR-B1) */

export type PlanKey = 'Free' | 'Creator' | 'Team'
export interface PlanDef { key: PlanKey; price: string; for: string; searches: number; collections: number; invitesPerDay: number; projects: number; seats: number; features: string[] }
/** Prices are indicative: the BRD leaves them to a pricing test in beta. Limits are configuration, not code (FR-B1). */
export const PLANS: PlanDef[] = [
  { key: 'Free', price: '₹0', for: 'Any creator', searches: 20, collections: 3, invitesPerDay: 5, projects: 1, seats: 1, features: ['20 searches a month', '3 fresh collections', '1 new project a month', 'Shortlists and removal tools'] },
  { key: 'Creator', price: '₹499/mo', for: 'Individual creators', searches: 300, collections: 40, invitesPerDay: 25, projects: 10, seats: 1, features: ['300 searches a month', 'Saved-search alerts', '10 active projects', 'Higher invitation limits'] },
  { key: 'Team', price: '₹1,999/mo', for: 'Agencies and studios', searches: 1500, collections: 200, invitesPerDay: 80, projects: 50, seats: 5, features: ['5 seats, reassignable', 'Shared shortlists and projects', 'Team administration', 'Invoices with GST fields'] },
]
export const planByKey = (k: PlanKey) => PLANS.find(p => p.key === k)!

/* ------------------------------------------------------------------ removals and reports (BR-6.1, BR-6.2) */

export interface RemovalRequest {
  id: string; listingId: string; listingName: string; requester: string; relation: 'I control a source' | 'Someone else' | 'Legal or privacy request'
  reason: string; state: 'Hidden, in review' | 'Completed' | 'Rejected'; submitted: string; hoursOpen: number
}
export const SEED_REMOVALS: RemovalRequest[] = [
  { id: 'RM-1042', listingId: 'l-old-1', listingName: 'Saffron Sound Studio', requester: 'owner@saffronsound.example', relation: 'I control a source', reason: 'Studio closed in October', state: 'Hidden, in review', submitted: '13 Dec, 09:12', hoursOpen: 31 },
  { id: 'RM-1041', listingId: 'l-old-2', listingName: 'Private individual (name withheld)', requester: 'Withheld', relation: 'Legal or privacy request', reason: 'Does not want to be listed', state: 'Hidden, in review', submitted: '12 Dec, 16:40', hoursOpen: 48 },
  { id: 'RM-1039', listingId: 'l-old-3', listingName: 'Northside Drum School', requester: 'hello@northsidedrums.example', relation: 'I control a source', reason: 'Wrong location shown', state: 'Completed', submitted: '10 Dec, 11:05', hoursOpen: 20 },
]

export interface Report { id: string; target: string; kind: 'Listing' | 'Member'; reason: string; by: string; time: string; state: 'Open' | 'Dismissed' | 'Edited' | 'Hidden' | 'Suspended' }
export const SEED_REPORTS: Report[] = [
  { id: 'RP-311', target: 'Terrace Stage', kind: 'Listing', reason: 'Venue says it no longer hosts events', by: 'A member', time: 'Today, 10:14', state: 'Open' },
  { id: 'RP-310', target: 'promo-blast-22', kind: 'Member', reason: 'Sent the same invitation to 40 providers', by: 'Three members', time: 'Yesterday', state: 'Open' },
  { id: 'RP-309', target: 'Nila Krishnan', kind: 'Listing', reason: 'Two different singers merged into one listing', by: 'A member', time: '11 Dec', state: 'Open' },
]
