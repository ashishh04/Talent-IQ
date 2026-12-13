import { createContext, ReactNode, useContext, useMemo, useState } from 'react'
import { Mandate, MANDATES, Submission, SUBMISSIONS } from './data'

/** Partner-workspace state shared across its pages: accepted mandates and submissions. */
interface PartnerState {
  mandates: Mandate[]
  submissions: Submission[]
  setMandateStatus: (id: string, status: Mandate['status'] | 'declined') => void
  restoreMandate: (m: Mandate) => void
  addSubmission: (s: Submission) => void
  updateSubmission: (id: string, patch: Partial<Submission>) => void
  removeSubmission: (id: string) => void
}

const Ctx = createContext<PartnerState | null>(null)

export function PartnerProvider({ children }: { children: ReactNode }) {
  const [mandates, setMandates] = useState<Mandate[]>(MANDATES)
  const [submissions, setSubmissions] = useState<Submission[]>(SUBMISSIONS)

  const value = useMemo<PartnerState>(() => ({
    mandates,
    submissions,
    setMandateStatus: (id, status) => setMandates(ms => status === 'declined'
      ? ms.filter(m => m.id !== id)
      : ms.map(m => (m.id === id ? { ...m, status } : m))),
    restoreMandate: m => setMandates(ms => {
      const without = ms.filter(x => x.id !== m.id)
      const idx = MANDATES.findIndex(x => x.id === m.id)
      const copy = [...without]
      copy.splice(Math.min(idx, copy.length), 0, m)
      return copy
    }),
    addSubmission: s => {
      setSubmissions(list => [s, ...list])
      setMandates(ms => ms.map(m => (m.id === s.mandateId ? { ...m, mySubmissions: m.mySubmissions + 1, locked: true } : m)))
    },
    updateSubmission: (id, patch) => setSubmissions(list => list.map(s => (s.id === id ? { ...s, ...patch } : s))),
    removeSubmission: id => {
      const s = submissions.find(x => x.id === id)
      setSubmissions(list => list.filter(x => x.id !== id))
      if (s) setMandates(ms => ms.map(m => (m.id === s.mandateId ? { ...m, mySubmissions: Math.max(0, m.mySubmissions - 1) } : m)))
    },
  }), [mandates, submissions])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function usePartner() {
  const s = useContext(Ctx)
  if (!s) throw new Error('usePartner outside PartnerProvider')
  return s
}
