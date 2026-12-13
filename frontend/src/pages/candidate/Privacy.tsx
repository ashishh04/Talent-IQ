import { useState } from 'react'
import { Building2, Download, EyeOff, Globe, Moon, ShieldCheck, Trash2, Undo2 } from 'lucide-react'
import { Badge, Callout, Card, Modal, PageHeader, Toggle } from '../../components/ui'
import { useStore } from '../../store'

const CONSENTS = [
  { who: 'Orbitly Fintech', what: 'Contact details, Talent Passport', why: 'Hiring: Software Engineer I', when: '28 Nov 2026', active: true },
  { who: 'Quanta Analytics', what: 'Talent Passport', why: 'Hiring: Graduate Data Analyst', when: '2 Dec 2026', active: true },
  { who: 'Sahyadri Institute of Technology', what: 'Placement status, readiness score', why: 'Campus placement reporting', when: '1 Aug 2026', active: true },
  { who: 'Northstar Insurance', what: 'Talent pool membership', why: 'Notify about matching roles', when: '20 Nov 2026', active: true },
]

export default function Privacy() {
  const { toast } = useStore()
  const [consents, setConsents] = useState(CONSENTS)
  const [hide, setHide] = useState(true)
  const [quiet, setQuiet] = useState(true)
  const [marketing, setMarketing] = useState(false)
  const [del, setDel] = useState(false)

  const revoke = (who: string) => {
    setConsents(c => c.map(x => x.who === who ? { ...x, active: false } : x))
    toast(`Access revoked for ${who}.`, () => setConsents(c => c.map(x => x.who === who ? { ...x, active: true } : x)))
  }

  return (
    <>
      <PageHeader title="Privacy & consent" subtitle="You decide who sees what, for how long. Every access is recorded in a tamper-evident log." />
      <div className="grid g-main">
        <div className="col gap-16">
          <Card title="Who can see your data" actions={<Badge tone="brand">{consents.filter(c => c.active).length} active</Badge>} pad={false}>
            <table className="table">
              <thead><tr><th>Recipient</th><th>Data</th><th>Purpose</th><th>Granted</th><th /></tr></thead>
              <tbody>
                {consents.map(c => (
                  <tr key={c.who} style={{ opacity: c.active ? 1 : .5 }}>
                    <td className="strong">{c.who}</td><td className="small">{c.what}</td><td className="small muted">{c.why}</td><td className="small muted nowrap">{c.when}</td>
                    <td className="right">{c.active ? <button className="btn btn-sm" onClick={() => revoke(c.who)}>Revoke</button> : <Badge>Revoked</Badge>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <Card title="Visibility">
            <div className="col gap-16">
              <div className="row gap-12">
                <Building2 width={20} color="var(--muted)" />
                <div className="grow"><div className="strong">Hide me from my current employer</div><div className="small muted">Blocks every account on these domains: orbitly.in (internship ended — you may turn this off)</div></div>
                <Toggle on={hide} onChange={setHide} label="Hide from current employer" />
              </div>
              <div className="row gap-12">
                <EyeOff width={20} color="var(--muted)" />
                <div className="grow"><div className="strong">Search visibility</div><div className="small muted">Opted-in employers can find you; they must request consent before seeing contact details.</div></div>
                <Badge tone="ok">Opted in</Badge>
              </div>
            </div>
          </Card>

          <Card title="Notifications">
            <div className="col gap-16">
              <div className="row gap-12">
                <Moon width={20} color="var(--muted)" />
                <div className="grow"><div className="strong">Quiet hours 21:00–08:00</div><div className="small muted">Interview reminders still arrive 1 hour before.</div></div>
                <Toggle on={quiet} onChange={setQuiet} label="Quiet hours" />
              </div>
              <div className="row gap-12">
                <Globe width={20} color="var(--muted)" />
                <div className="grow"><div className="strong">Tips and offers from Talent-IQ</div><div className="small muted">At most one marketing message a day, across all channels.</div></div>
                <Toggle on={marketing} onChange={setMarketing} label="Marketing messages" />
              </div>
            </div>
          </Card>
        </div>

        <div className="col gap-16">
          <Card title="Your data rights">
            <div className="col gap-8">
              <button className="btn btn-block" onClick={() => toast('Export requested. Your download link arrives within 24 hours.')}><Download />Download my data</button>
              <button className="btn btn-block" onClick={() => toast('Correction request opened.')}><Undo2 />Correct something</button>
              <button className="btn btn-block" style={{ color: 'var(--bad)' }} onClick={() => setDel(true)}><Trash2 />Delete my account</button>
            </div>
            <div className="xs muted mt-12">Under India's DPDP Act. Exports are ready within 24 hours; deletion completes within 30 days.</div>
          </Card>
          <Callout tone="ok" icon={<ShieldCheck />}>Your data is stored in India and is never used to train third-party AI models.</Callout>
        </div>
      </div>

      <Modal open={del} onClose={() => setDel(false)} title="Delete your account?" subtitle="This removes your Talent Passport, applications and messages."
        footer={<><button className="btn" onClick={() => setDel(false)}>Keep my account</button><button className="btn btn-danger" onClick={() => { setDel(false); toast('Deletion scheduled. You have 7 days to change your mind.') }}>Schedule deletion</button></>}>
        <p className="small">Credentials issued by your institution stay with the issuer and can be re-imported later. Employers lose access immediately.</p>
      </Modal>
    </>
  )
}
