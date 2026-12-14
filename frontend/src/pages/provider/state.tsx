import { createContext, ReactNode, useCallback, useContext, useState } from 'react'

/**
 * State that only the provider workspace needs: direct messages, invitation preferences and blocked senders.
 * Cross-role state (listings, invitations, projects, removals) lives in the shared SkillIQ store.
 */

export interface DirectMsg { id: string; me: boolean; body: string; time: string }

interface PvState {
  dms: Record<string, DirectMsg[]>
  sendDm: (to: string, body: string) => void
  receiveDm: (from: string, body: string) => void
  /** Opt out of invitations from people who are not members yet (CR-8). */
  optOutNonMembers: boolean
  setOptOutNonMembers: (v: boolean) => void
  blocked: string[]
  block: (name: string) => void
  unblock: (name: string) => void
  /** How the claim was proved, shown on the claimed listing (FR-C5). */
  claimMethod: string | null
  setClaimMethod: (m: string) => void
  /** Removal ids reversed with the demo-only restore, so hiding later is not mistaken for a removal. */
  restored: string[]
  markRestored: (id: string) => void
}

const Ctx = createContext<PvState | null>(null)

const stamp = () => {
  const d = new Date()
  return `Today, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function ProviderStateProvider({ children }: { children: ReactNode }) {
  // Direct messages start empty: messaging opens only once both people are members (FR-C8).
  const [dms, setDms] = useState<Record<string, DirectMsg[]>>({})
  const [optOutNonMembers, setOptOutNonMembers] = useState(false)
  const [blocked, setBlocked] = useState<string[]>([])
  const [claimMethod, setClaimMethod] = useState<string | null>(null)
  const [restored, setRestored] = useState<string[]>([])
  const markRestored = useCallback((id: string) => setRestored(r => [...r, id]), [])

  const sendDm = useCallback((to: string, body: string) => {
    setDms(d => ({ ...d, [to]: [...(d[to] ?? []), { id: `d-${Date.now()}`, me: true, body, time: stamp() }] }))
  }, [])
  const receiveDm = useCallback((from: string, body: string) => {
    setDms(d => ({ ...d, [from]: [...(d[from] ?? []), { id: `d-${Date.now()}`, me: false, body, time: stamp() }] }))
  }, [])
  const block = useCallback((name: string) => setBlocked(b => b.includes(name) ? b : [...b, name]), [])
  const unblock = useCallback((name: string) => setBlocked(b => b.filter(x => x !== name)), [])

  return (
    <Ctx.Provider value={{ dms, sendDm, receiveDm, optOutNonMembers, setOptOutNonMembers, blocked, block, unblock, claimMethod, setClaimMethod, restored, markRestored }}>
      {children}
    </Ctx.Provider>
  )
}

export function usePv() {
  const c = useContext(Ctx)
  if (!c) throw new Error('usePv must be used inside ProviderStateProvider')
  return c
}
