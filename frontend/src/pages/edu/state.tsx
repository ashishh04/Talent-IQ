import { createContext, ReactNode, useContext, useMemo, useState } from 'react'
import { Credential, CREDENTIALS, Drive, DRIVES, DriveRequest, REQUESTS, Student, STUDENTS } from './data'

/** Education-workspace state shared across its pages. */
interface EduState {
  drives: Drive[]
  requests: DriveRequest[]
  students: Student[]
  credentials: Credential[]
  addDrive: (d: Drive) => void
  removeDrive: (id: string) => void
  updateDrive: (id: string, patch: Partial<Drive>) => void
  removeRequest: (id: string) => void
  restoreRequest: (r: DriveRequest) => void
  setStudents: (fn: (s: Student[]) => Student[]) => void
  setCredentials: (fn: (c: Credential[]) => Credential[]) => void
}

const Ctx = createContext<EduState | null>(null)

export function EduProvider({ children }: { children: ReactNode }) {
  const [drives, setDrives] = useState<Drive[]>(DRIVES)
  const [requests, setRequests] = useState<DriveRequest[]>(REQUESTS)
  const [students, setStudents] = useState<Student[]>(STUDENTS)
  const [credentials, setCredentials] = useState<Credential[]>(CREDENTIALS)

  const value = useMemo<EduState>(() => ({
    drives, requests, students, credentials,
    addDrive: d => setDrives(list => [d, ...list]),
    removeDrive: id => setDrives(list => list.filter(d => d.id !== id)),
    updateDrive: (id, patch) => setDrives(list => list.map(d => (d.id === id ? { ...d, ...patch } : d))),
    removeRequest: id => setRequests(list => list.filter(r => r.id !== id)),
    restoreRequest: r => setRequests(list => (list.some(x => x.id === r.id) ? list : [...list, r].sort((a, b) => a.id.localeCompare(b.id)))),
    setStudents: fn => setStudents(fn),
    setCredentials: fn => setCredentials(fn),
  }), [drives, requests, students, credentials])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useEdu() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useEdu outside EduProvider')
  return s
}
