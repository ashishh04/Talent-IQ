import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react'
import { CircleCheck, Undo2 } from 'lucide-react'
import { JOBS } from './data/jobs'
import { SEED_APPLICATIONS } from './data/persona'
import type { Application, Job } from './data/types'

/**
 * One shared talent graph for the demo (BRD PLT-01): every role reads from and writes to the same state,
 * so a job an organization publishes appears in the candidate feed, and a candidate's application appears
 * in the organization's shortlist.
 */

export const LANGUAGES = [
  { code: 'en', label: 'English', native: 'English', release: 'MVP' },
  { code: 'hi', label: 'Hindi', native: 'हिन्दी', release: 'MVP' },
  { code: 'bn', label: 'Bengali', native: 'বাংলা', release: 'MVP' },
  { code: 'mr', label: 'Marathi', native: 'मराठी', release: 'MVP' },
  { code: 'te', label: 'Telugu', native: 'తెలుగు', release: 'MVP' },
  { code: 'ta', label: 'Tamil', native: 'தமிழ்', release: 'MVP' },
  { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી', release: 'R2' },
  { code: 'ur', label: 'Urdu', native: 'اردو', release: 'R2' },
  { code: 'kn', label: 'Kannada', native: 'ಕನ್ನಡ', release: 'R2' },
  { code: 'or', label: 'Odia', native: 'ଓଡ଼ିଆ', release: 'R2' },
  { code: 'ml', label: 'Malayalam', native: 'മലയാളം', release: 'R2' },
  { code: 'pa', label: 'Punjabi', native: 'ਪੰਜਾਬੀ', release: 'R2' },
  { code: 'as', label: 'Assamese', native: 'অসমীয়া', release: 'R2' },
] as const

export interface ToastItem { id: number; msg: ReactNode; undo?: () => void }

interface Store {
  jobs: Job[]
  applications: Application[]
  /** Priority Apply allowance left this week (BR-08: 3 per week, no roll-over). */
  priorityLeft: number
  savedJobIds: string[]
  lang: string
  setLang: (c: string) => void
  apply: (jobId: string, priority: boolean) => void
  withdraw: (jobId: string) => void
  toggleSave: (jobId: string) => void
  publishJob: (job: Job) => void
  unpublishJob: (jobId: string) => void
  /** Toast with optional 10-second Undo (UX principle 7: undo over confirm). */
  toast: (msg: ReactNode, undo?: () => void) => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [jobs, setJobs] = useState<Job[]>(JOBS)
  const [applications, setApplications] = useState<Application[]>(SEED_APPLICATIONS)
  const [priorityLeft, setPriorityLeft] = useState(2)
  const [savedJobIds, setSaved] = useState<string[]>(['j-mon-fs'])
  const [lang, setLang] = useState('en')
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const seq = useRef(1)

  const dismiss = useCallback((id: number) => setToasts(t => t.filter(x => x.id !== id)), [])

  const toast = useCallback((msg: ReactNode, undo?: () => void) => {
    const id = seq.current++
    setToasts(t => [...t.slice(-2), { id, msg, undo }])
    setTimeout(() => dismiss(id), undo ? 10000 : 4000)
  }, [dismiss])

  const apply = useCallback((jobId: string, priority: boolean) => {
    setApplications(a => a.some(x => x.jobId === jobId) ? a : [{
      id: 'a-' + jobId, jobId, day: 0, status: 'Applied', priority, source: 'Direct',
      history: [{ status: 'Applied', day: 0, note: priority ? 'Priority application sent with tailored resume' : 'Applied with tailored resume' }],
    }, ...a])
    if (priority) setPriorityLeft(p => Math.max(0, p - 1))
  }, [])

  const withdraw = useCallback((jobId: string) => {
    setApplications(a => {
      const app = a.find(x => x.jobId === jobId)
      if (app?.priority) setPriorityLeft(p => p + 1)
      return a.filter(x => x.jobId !== jobId)
    })
  }, [])

  const toggleSave = useCallback((jobId: string) => {
    setSaved(s => s.includes(jobId) ? s.filter(x => x !== jobId) : [...s, jobId])
  }, [])

  const publishJob = useCallback((job: Job) => {
    setJobs(j => [{ ...job, isNew: true }, ...j.filter(x => x.id !== job.id)])
  }, [])

  const unpublishJob = useCallback((jobId: string) => {
    setJobs(j => j.filter(x => x.id !== jobId))
  }, [])

  const value = useMemo<Store>(() => ({
    jobs, applications, priorityLeft, savedJobIds, lang, setLang, apply, withdraw, toggleSave, publishJob, unpublishJob, toast,
  }), [jobs, applications, priorityLeft, savedJobIds, lang, apply, withdraw, toggleSave, publishJob, unpublishJob, toast])

  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map(t => (
          <div key={t.id} className="toast">
            <CircleCheck />
            <span>{t.msg}</span>
            {t.undo && <button onClick={() => { t.undo!(); dismiss(t.id) }}><span className="row gap-4"><Undo2 width={13} height={13} />Undo</span></button>}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

export function useStore() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useStore outside StoreProvider')
  return s
}
