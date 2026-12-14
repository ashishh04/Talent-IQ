import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react'
import {
  COLLECTABLE, CREATOR, DEFAULT_WEIGHTS, LISTINGS, planByKey, SEED_INVITES, SEED_PROJECTS, SEED_REMOVALS, SEED_REPORTS,
} from './data/skilliq'
import type {
  Invitation, Listing, Permission, PlanKey, Project, RankWeights, RemovalRequest, Report, Task,
} from './data/skilliq'

/**
 * The SkillIQ side of the shared graph. The creator, provider and admin workspaces all read and write here,
 * so an invitation a creator sends shows up in the provider's inbox, and a removal request hides a listing
 * from search at once and lands in the admin queue (FR-C11, FR-M4).
 */

export interface ShortlistItem { listingId: string; note: string }
export interface Shortlist { id: string; name: string; items: ShortlistItem[] }
export interface SavedSearch { id: string; query: string; place: string; radiusKm: number; alert: 'Off' | 'Daily' | 'Weekly'; newCount: number }
export interface CollectionJob { skill: string; state: 'queued' | 'running' | 'done' | 'failed'; found: number; sources: string[] }
export interface Usage { searches: number; collections: number; invitesToday: number }

interface SkillStore {
  /** Every listing the platform holds, including ones a removal hid. Use `visible` for search. */
  listings: Listing[]
  visible: Listing[]
  listing: (id: string) => Listing | undefined
  hidden: string[]
  suppressed: string[]

  shortlists: Shortlist[]
  createShortlist: (name: string, firstListingId?: string) => string
  toggleShortlist: (listId: string, listingId: string) => void
  setNote: (listId: string, listingId: string, note: string) => void
  deleteShortlist: (listId: string) => void
  inAnyShortlist: (listingId: string) => boolean

  savedSearches: SavedSearch[]
  saveSearch: (query: string, place: string, radiusKm: number) => void
  setAlert: (id: string, alert: SavedSearch['alert']) => void
  deleteSearch: (id: string) => void

  plan: PlanKey
  usage: Usage
  /** Counts a search against the plan. Returns false at the limit, so the caller offers an upgrade (FR-S16). */
  recordSearch: () => boolean
  upgrade: (p: PlanKey) => void

  job: CollectionJob | null
  /** Starts an on-demand collection from approved sources (FR-S9, FR-D4). Returns false at the plan limit. */
  collect: (skill: string) => boolean

  weights: RankWeights
  setWeights: (w: RankWeights) => void

  contactClicks: Record<string, number>
  recordContact: (listingId: string) => void

  projects: Project[]
  createProject: (p: { title: string; brief: string; location: string; start: string; end: string; roles: string[] }) => string
  updateProject: (id: string, patch: Partial<Pick<Project, 'title' | 'brief' | 'location' | 'start' | 'end' | 'status'>>) => void
  addRole: (projectId: string, skill: string, count: number, notes?: string) => void
  removeRole: (projectId: string, roleId: string) => void
  setPermission: (projectId: string, memberId: string, p: Permission) => void
  removeMember: (projectId: string, memberId: string) => void
  addTask: (projectId: string, t: Omit<Task, 'id'>) => void
  setTaskStatus: (projectId: string, taskId: string, s: Task['status']) => void
  postMessage: (projectId: string, author: string, body: string, color?: string) => void
  addLink: (projectId: string, title: string, url: string, owner: string) => void

  invites: Invitation[]
  /** One invitation per person per role, within the daily limit (FR-P4, FR-C9). */
  invite: (projectId: string, roleId: string, listingId: string, note: string) => { ok: boolean; reason?: string }
  withdrawInvite: (id: string) => void
  markViewed: (id: string) => void
  respondInvite: (id: string, accept: boolean) => void

  claimListing: (listingId: string) => void
  /** Provider edits override collected data (FR-C6). */
  updateListing: (listingId: string, patch: Partial<Listing>) => void
  setHidden: (listingId: string, hidden: boolean) => void

  removals: RemovalRequest[]
  requestRemoval: (r: Omit<RemovalRequest, 'id' | 'state' | 'submitted' | 'hoursOpen'>) => string
  resolveRemoval: (id: string, approve: boolean) => void
  /** Demo only: lifts identifiers off the suppression list so "Restore demo" fully undoes a removal. */
  unsuppress: (ids: string[]) => void

  reports: Report[]
  report: (target: string, kind: Report['kind'], reason: string) => void
  actOnReport: (id: string, state: Report['state']) => void

  rate: (listingId: string, score: number) => void
}

const Ctx = createContext<SkillStore | null>(null)

const now = () => {
  const d = new Date()
  return `Today, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}
let seq = 100
const uid = (p: string) => `${p}-${++seq}`

export function SkillStoreProvider({ children }: { children: ReactNode }) {
  const [listings, setListings] = useState<Listing[]>(LISTINGS)
  const [hidden, setHiddenIds] = useState<string[]>([])
  const [suppressed, setSuppressed] = useState<string[]>(['saffronsound.example', 'maps.example/place/northside-drums'])
  const [shortlists, setShortlists] = useState<Shortlist[]>([
    { id: 'sl-comp', name: 'Composers for Monsoon Food Trail', items: [{ listingId: 'l-kabir', note: 'Monsoon ambience piece is perfect' }, { listingId: 'l-tara', note: 'Jingle hooks, maybe for reels' }] },
    { id: 'sl-pod', name: 'Podcast rooms', items: [{ listingId: 'l-echo', note: 'Used for season 1' }, { listingId: 'l-micshed', note: '' }] },
    { id: 'sl-fest', name: 'Festive campaign', items: [{ listingId: 'l-pixel', note: '' }, { listingId: 'l-sana', note: 'Pattern work' }] },
  ])
  const [savedSearches, setSaved] = useState<SavedSearch[]>([
    { id: 'ss-1', query: 'music composer near me', place: 'Near me · Indiranagar', radiusKm: 10, alert: 'Weekly', newCount: 2 },
    { id: 'ss-2', query: 'podcast studio in Koramangala', place: 'Koramangala', radiusKm: 5, alert: 'Off', newCount: 0 },
    { id: 'ss-3', query: 'food photographer', place: 'Near me · Indiranagar', radiusKm: 15, alert: 'Daily', newCount: 1 },
  ])
  const [plan, setPlan] = useState<PlanKey>('Free')
  const [usage, setUsage] = useState<Usage>({ searches: 16, collections: 1, invitesToday: 2 })
  const [job, setJob] = useState<CollectionJob | null>(null)
  const [weights, setWeights] = useState<RankWeights>(DEFAULT_WEIGHTS)
  const [contactClicks, setClicks] = useState<Record<string, number>>({ 'l-echo': 4, 'l-kabir': 2, 'l-bassline': 3 })
  const [projects, setProjects] = useState<Project[]>(SEED_PROJECTS)
  const [invites, setInvites] = useState<Invitation[]>(SEED_INVITES)
  const [removals, setRemovals] = useState<RemovalRequest[]>(SEED_REMOVALS)
  const [reports, setReports] = useState<Report[]>(SEED_REPORTS)
  const timers = useRef<number[]>([])

  const visible = useMemo(() => listings.filter(l => !hidden.includes(l.id)), [listings, hidden])
  const listing = useCallback((id: string) => listings.find(l => l.id === id), [listings])

  /* shortlists */
  const createShortlist = useCallback((name: string, first?: string) => {
    const id = uid('sl')
    setShortlists(s => [...s, { id, name, items: first ? [{ listingId: first, note: '' }] : [] }])
    return id
  }, [])
  const toggleShortlist = useCallback((listId: string, listingId: string) => {
    setShortlists(s => s.map(l => l.id !== listId ? l : l.items.some(i => i.listingId === listingId)
      ? { ...l, items: l.items.filter(i => i.listingId !== listingId) }
      : { ...l, items: [...l.items, { listingId, note: '' }] }))
  }, [])
  const setNote = useCallback((listId: string, listingId: string, note: string) => {
    setShortlists(s => s.map(l => l.id !== listId ? l : { ...l, items: l.items.map(i => i.listingId === listingId ? { ...i, note } : i) }))
  }, [])
  const deleteShortlist = useCallback((listId: string) => setShortlists(s => s.filter(l => l.id !== listId)), [])
  const inAnyShortlist = useCallback((id: string) => shortlists.some(l => l.items.some(i => i.listingId === id)), [shortlists])

  /* saved searches */
  const saveSearch = useCallback((query: string, place: string, radiusKm: number) => {
    setSaved(s => s.some(x => x.query.toLowerCase() === query.toLowerCase() && x.place === place) ? s : [{ id: uid('ss'), query, place, radiusKm, alert: 'Off', newCount: 0 }, ...s])
  }, [])
  const setAlert = useCallback((id: string, alert: SavedSearch['alert']) => setSaved(s => s.map(x => x.id === id ? { ...x, alert } : x)), [])
  const deleteSearch = useCallback((id: string) => setSaved(s => s.filter(x => x.id !== id)), [])

  /* plan and usage */
  const recordSearch = useCallback(() => {
    if (usage.searches >= planByKey(plan).searches) return false
    setUsage(u => ({ ...u, searches: u.searches + 1 }))
    return true
  }, [plan, usage.searches])
  const upgrade = useCallback((p: PlanKey) => setPlan(p), [])

  const collect = useCallback((skill: string) => {
    if (usage.collections >= planByKey(plan).collections) return false
    setUsage(u => ({ ...u, collections: u.collections + 1 }))
    const pool = COLLECTABLE.filter(l => l.skills.includes(skill) && !listings.some(x => x.id === l.id))
    const sources = ['Maps and places service', 'Music platform API', 'Portfolio sites', 'City business directory']
    timers.current.forEach(clearTimeout)
    timers.current = []
    setJob({ skill, state: 'queued', found: 0, sources })
    timers.current.push(window.setTimeout(() => setJob(j => j && { ...j, state: 'running' }), 500))
    pool.forEach((l, i) => {
      timers.current.push(window.setTimeout(() => {
        setListings(ls => ls.some(x => x.id === l.id) ? ls : [...ls, l])
        setJob(j => j && { ...j, found: j.found + 1 })
      }, 1300 + i * 900))
    })
    timers.current.push(window.setTimeout(() => setJob(j => j && { ...j, state: 'done' }), 1500 + pool.length * 900))
    return true
  }, [usage.collections, plan, listings])

  const recordContact = useCallback((id: string) => setClicks(c => ({ ...c, [id]: (c[id] ?? 0) + 1 })), [])

  /* projects */
  const patchProject = (id: string, f: (p: Project) => Project) => setProjects(ps => ps.map(p => p.id === id ? f(p) : p))
  const log = (p: Project, text: string): Project => ({ ...p, activity: [...p.activity, { id: uid('a'), text, time: now() }] })

  const createProject = useCallback((d: { title: string; brief: string; location: string; start: string; end: string; roles: string[] }) => {
    const id = uid('p')
    setProjects(ps => [{
      id, title: d.title, brief: d.brief, location: d.location, start: d.start, end: d.end, status: 'Planning',
      cover: 'linear-gradient(135deg,#db2777,#7c3aed)', owner: CREATOR.name,
      roles: d.roles.map(skill => ({ id: uid('r'), skill, count: 1 })),
      members: [{ id: uid('m'), name: CREATOR.name, permission: 'owner', joined: 'Today', color: '#db2777' }],
      tasks: [], messages: [], links: [], activity: [{ id: uid('a'), text: `${CREATOR.name} created the project`, time: now() }],
    }, ...ps])
    return id
  }, [])
  const updateProject = useCallback((id: string, patch: Partial<Project>) => patchProject(id, p => ({ ...p, ...patch })), [])
  const addRole = useCallback((projectId: string, skill: string, count: number, notes?: string) =>
    patchProject(projectId, p => log({ ...p, roles: [...p.roles, { id: uid('r'), skill, count, notes }] }, `Role added: ${skill}`)), [])
  const removeRole = useCallback((projectId: string, roleId: string) =>
    patchProject(projectId, p => ({ ...p, roles: p.roles.filter(r => r.id !== roleId) })), [])
  const setPermission = useCallback((projectId: string, memberId: string, perm: Permission) =>
    patchProject(projectId, p => ({ ...p, members: p.members.map(m => m.id === memberId ? { ...m, permission: perm } : m) })), [])
  const removeMember = useCallback((projectId: string, memberId: string) =>
    patchProject(projectId, p => {
      const m = p.members.find(x => x.id === memberId)
      return log({ ...p, members: p.members.filter(x => x.id !== memberId) }, `${m?.name ?? 'A member'} was removed and lost access`)
    }), [])
  const addTask = useCallback((projectId: string, t: Omit<Task, 'id'>) =>
    patchProject(projectId, p => log({ ...p, tasks: [...p.tasks, { ...t, id: uid('t') }] }, `Task added: ${t.title}`)), [])
  const setTaskStatus = useCallback((projectId: string, taskId: string, s: Task['status']) =>
    patchProject(projectId, p => ({ ...p, tasks: p.tasks.map(t => t.id === taskId ? { ...t, status: s } : t) })), [])
  const postMessage = useCallback((projectId: string, author: string, body: string, color = '#db2777') =>
    patchProject(projectId, p => ({ ...p, messages: [...p.messages, { id: uid('mg'), author, body, time: now(), color }] })), [])
  const addLink = useCallback((projectId: string, title: string, url: string, owner: string) =>
    patchProject(projectId, p => ({ ...p, links: [...p.links, { id: uid('k'), title, url, owner }] })), [])

  /* invitations */
  const invite = useCallback((projectId: string, roleId: string, listingId: string, note: string) => {
    const limit = planByKey(plan).invitesPerDay
    if (usage.invitesToday >= limit) return { ok: false, reason: `Daily invitation limit reached (${limit} on the ${plan} plan)` }
    if (invites.some(i => i.roleId === roleId && i.listingId === listingId && i.state !== 'withdrawn'))
      return { ok: false, reason: 'Already invited to this role. One invitation per person per role.' }
    const p = projects.find(x => x.id === projectId)
    const role = p?.roles.find(r => r.id === roleId)
    const l = listings.find(x => x.id === listingId)
    if (!p || !role || !l) return { ok: false, reason: 'Project, role or listing not found' }
    const inv: Invitation = {
      id: uid('i'), projectId, projectTitle: p.title, ownerName: p.owner, roleId, roleSkill: role.skill, listingId, name: l.name,
      state: 'sent', note, sent: 'Today', updated: 'Today', link: `skilliq.example/i/${Math.random().toString(36).slice(2, 6)}`,
    }
    setInvites(is => [inv, ...is])
    setUsage(u => ({ ...u, invitesToday: u.invitesToday + 1 }))
    patchProject(projectId, pr => log(pr, `Invitation sent to ${l.name} for ${role.skill}`))
    return { ok: true }
  }, [plan, usage.invitesToday, invites, projects, listings])
  const withdrawInvite = useCallback((id: string) => setInvites(is => is.map(i => i.id === id ? { ...i, state: 'withdrawn', updated: 'Today' } : i)), [])
  const markViewed = useCallback((id: string) => setInvites(is => is.map(i => i.id === id && i.state === 'sent' ? { ...i, state: 'viewed', updated: 'Today' } : i)), [])
  const respondInvite = useCallback((id: string, accept: boolean) => {
    const inv = invites.find(i => i.id === id)
    if (!inv) return
    setInvites(is => is.map(i => i.id === id ? { ...i, state: accept ? 'accepted' : 'declined', updated: 'Today' } : i))
    patchProject(inv.projectId, p => {
      const next = log(p, `${inv.name} ${accept ? 'accepted' : 'declined'} the ${inv.roleSkill} role`)
      if (!accept || p.members.some(m => m.listingId === inv.listingId && m.roleId === inv.roleId)) return next
      return {
        ...next,
        members: [...next.members, { id: uid('m'), name: inv.name, listingId: inv.listingId, roleId: inv.roleId, permission: 'contributor', joined: 'Today', color: '#7c3aed' }],
        messages: [...next.messages, { id: uid('mg'), author: inv.name, body: `Hi all, excited to join as ${inv.roleSkill.toLowerCase()}!`, time: now(), color: '#7c3aed' }],
      }
    })
  }, [invites])

  /* provider control */
  const claimListing = useCallback((id: string) => setListings(ls => ls.map(l => l.id !== id ? l : {
    ...l, claimed: true, verifiedDays: 0,
    sources: l.sources.some(s => s.sourceId === 'self') ? l.sources : [...l.sources, { sourceId: 'self', url: `skilliq.example/p/${id.slice(2)}`, found: 'Today', method: 'Shared link', confidence: 1 }],
  })), [])
  const updateListing = useCallback((id: string, patch: Partial<Listing>) => setListings(ls => ls.map(l => l.id === id ? { ...l, ...patch } : l)), [])
  const setHidden = useCallback((id: string, h: boolean) => setHiddenIds(hs => h ? (hs.includes(id) ? hs : [...hs, id]) : hs.filter(x => x !== id)), [])

  /* removals and reports */
  const requestRemoval = useCallback((r: Omit<RemovalRequest, 'id' | 'state' | 'submitted' | 'hoursOpen'>) => {
    const id = `RM-${1043 + Math.floor(Math.random() * 900)}`
    setRemovals(rs => [{ ...r, id, state: 'Hidden, in review', submitted: now(), hoursOpen: 0 }, ...rs])
    setHiddenIds(hs => hs.includes(r.listingId) ? hs : [...hs, r.listingId])
    return id
  }, [])
  const resolveRemoval = useCallback((id: string, approve: boolean) => {
    const r = removals.find(x => x.id === id)
    setRemovals(rs => rs.map(x => x.id === id ? { ...x, state: approve ? 'Completed' : 'Rejected' } : x))
    if (!r) return
    if (approve) {
      const l = listings.find(x => x.id === r.listingId)
      setSuppressed(s => [...s, ...(l ? l.sources.map(x => x.url) : [r.listingName])])
    } else {
      setHiddenIds(hs => hs.filter(x => x !== r.listingId))
    }
  }, [removals, listings])
  const unsuppress = useCallback((ids: string[]) => setSuppressed(s => s.filter(x => !ids.includes(x))), [])
  const report = useCallback((target: string, kind: Report['kind'], reason: string) =>
    setReports(rs => [{ id: `RP-${312 + rs.length}`, target, kind, reason, by: 'A member', time: now(), state: 'Open' }, ...rs]), [])
  const actOnReport = useCallback((id: string, state: Report['state']) => setReports(rs => rs.map(r => r.id === id ? { ...r, state } : r)), [])

  const rate = useCallback((listingId: string, score: number) => setListings(ls => ls.map(l => {
    if (l.id !== listingId) return l
    const n = (l.ratings ?? 0) + 1
    return { ...l, ratings: n, rating: Math.round((((l.rating ?? 0) * (n - 1)) + score) / n * 10) / 10 }
  })), [])

  const value: SkillStore = {
    listings, visible, listing, hidden, suppressed,
    shortlists, createShortlist, toggleShortlist, setNote, deleteShortlist, inAnyShortlist,
    savedSearches, saveSearch, setAlert, deleteSearch,
    plan, usage, recordSearch, upgrade, job, collect, weights, setWeights, contactClicks, recordContact,
    projects, createProject, updateProject, addRole, removeRole, setPermission, removeMember, addTask, setTaskStatus, postMessage, addLink,
    invites, invite, withdrawInvite, markViewed, respondInvite,
    claimListing, updateListing, setHidden,
    removals, requestRemoval, resolveRemoval, unsuppress, reports, report, actOnReport, rate,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSkill() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useSkill must be used inside SkillStoreProvider')
  return c
}
