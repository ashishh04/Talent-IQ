import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react'
import type { Candidate } from '../../data/types'
import { DRIVES, Drive, Mandate, MANDATES, OFFERS, Offer, RG_APPS, RgApp } from './data'

/** Session state for the Organization workspace, so changes survive moving between pages. */

type Stage = Candidate['stage']
type Consent = Candidate['consent']

interface OrgState {
  stages: Record<string, Stage>
  consents: Record<string, Consent>
  rejected: Record<string, string>
  setStage: (id: string, s: Stage) => void
  setConsent: (id: string, c: Consent) => void
  reject: (id: string, reason: string) => void
  unreject: (id: string, prev: Stage) => void
  rgApps: RgApp[]
  setRgApps: (f: (a: RgApp[]) => RgApp[]) => void
  offers: Offer[]
  setOffers: (f: (o: Offer[]) => Offer[]) => void
  mandates: Mandate[]
  setMandates: (f: (m: Mandate[]) => Mandate[]) => void
  drives: Drive[]
  setDrives: (f: (d: Drive[]) => Drive[]) => void
  /** Jobs published in this session and then moved back to draft with Undo. */
  drafts: string[]
  setDrafts: (f: (d: string[]) => string[]) => void
}

const Ctx = createContext<OrgState | null>(null)

export function OrgProvider({ children }: { children: ReactNode }) {
  const [stages, setStages] = useState<Record<string, Stage>>({})
  const [consents, setConsents] = useState<Record<string, Consent>>({})
  const [rejected, setRejected] = useState<Record<string, string>>({})
  const [rgApps, setRgApps] = useState(RG_APPS)
  const [offers, setOffers] = useState(OFFERS)
  const [mandates, setMandates] = useState(MANDATES)
  const [drives, setDrives] = useState(DRIVES)
  const [drafts, setDrafts] = useState<string[]>([])

  const setStage = useCallback((id: string, s: Stage) => setStages(m => ({ ...m, [id]: s })), [])
  const setConsent = useCallback((id: string, c: Consent) => setConsents(m => ({ ...m, [id]: c })), [])
  const reject = useCallback((id: string, reason: string) => {
    setRejected(m => ({ ...m, [id]: reason }))
    setStages(m => ({ ...m, [id]: 'Closed' }))
  }, [])
  const unreject = useCallback((id: string, prev: Stage) => {
    setRejected(m => { const n = { ...m }; delete n[id]; return n })
    setStages(m => ({ ...m, [id]: prev }))
  }, [])

  const value = useMemo<OrgState>(() => ({
    stages, consents, rejected, setStage, setConsent, reject, unreject,
    rgApps, setRgApps, offers, setOffers, mandates, setMandates, drives, setDrives, drafts, setDrafts,
  }), [stages, consents, rejected, setStage, setConsent, reject, unreject, rgApps, offers, mandates, drives, drafts])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useOrg() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useOrg outside OrgProvider')
  return s
}

/** Candidate with session overrides applied. */
export function useCandidateView() {
  const { stages, consents, rejected } = useOrg()
  return useCallback((c: Candidate): Candidate & { rejectedReason?: string } => ({
    ...c,
    stage: stages[c.id] ?? c.stage,
    consent: consents[c.id] ?? c.consent,
    rejectedReason: rejected[c.id],
  }), [stages, consents, rejected])
}
