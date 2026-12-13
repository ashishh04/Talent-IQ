import { useState } from 'react'
import { Ban, Flag, Languages, Lock, Send, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Badge, Card, LogoTile, PageHeader } from '../../components/ui'
import { useStore } from '../../store'

interface Msg { me?: boolean; t: string; time: string; scam?: boolean; translated?: string }
interface Thread { id: string; name: string; sub: string; color: string; verified: boolean; msgs: Msg[]; unread?: boolean; risky?: boolean }

const THREADS: Thread[] = [
  {
    id: 't1', name: 'Orbitly Fintech', sub: 'Neha · Recruiter', color: '#4f46e5', verified: true, unread: true,
    msgs: [
      { t: 'Hi Priya! The panel loved your application. Your technical round is booked for Tue 15 Dec at 11:00 on Google Meet.', time: 'Mon 10:12' },
      { me: true, t: 'Thank you! Is there anything specific I should prepare?', time: 'Mon 10:30' },
      { t: 'Expect React state management and one small payments edge-case problem. 45 minutes. All the best!', time: 'Mon 10:41' },
    ],
  },
  {
    id: 't2', name: 'Quanta Analytics', sub: 'Arvind · Hiring Manager', color: '#7c3aed', verified: true,
    msgs: [
      { t: 'प्रिया जी, आपका आवेदन हमें मिल गया है। हम इस हफ्ते शॉर्टलिस्ट तय करेंगे।', translated: 'Priya, we have received your application. We will finalise the shortlist this week.', time: 'Thu 16:05' },
    ],
  },
  {
    id: 't3', name: 'HR Desk — "Global Placements"', sub: 'Unverified sender', color: '#94a3b8', verified: false, risky: true,
    msgs: [
      { t: 'Congratulations!! You are selected for Data Entry role at ₹45,000/week. Work from home.', time: 'Today 09:02' },
      { t: 'To confirm your seat, pay ₹2,500 registration fee to UPI globalhr@okaxis within 2 hours.', time: 'Today 09:03', scam: true },
    ],
  },
]

export default function Messages() {
  const { toast } = useStore()
  const [threads, setThreads] = useState(THREADS)
  const [sel, setSel] = useState('t3')
  const [draft, setDraft] = useState('')
  const [showT, setShowT] = useState(true)
  const [revealed, setRevealed] = useState(false)
  const t = threads.find(x => x.id === sel) ?? threads[0]

  const send = () => {
    if (!draft.trim()) return
    setThreads(ts => ts.map(x => x.id === t.id ? { ...x, msgs: [...x.msgs, { me: true, t: draft, time: 'Now' }] } : x))
    setDraft('')
  }
  const block = () => {
    const removed = t
    setThreads(ts => ts.filter(x => x.id !== removed.id))
    setSel('t1')
    toast('Sender blocked and reported. Trust and Safety will act within 4 hours.', () => setThreads(ts => [...ts, removed]))
  }

  return (
    <>
      <PageHeader title="Messages" subtitle="Your phone and email stay masked. Messages are translated automatically, and any request for money is flagged before you read it." />
      <Card pad={false}>
        <div className="cd-msgs">
          <div>
            {threads.map(x => (
              <button key={x.id} className={'cd-thread' + (x.id === sel ? ' on' : '')} onClick={() => setSel(x.id)}>
                <LogoTile name={x.name.replace(/[^A-Za-z ]/g, '')} color={x.color} size={38} />
                <div className="grow" style={{ minWidth: 0 }}>
                  <div className="row between"><span className="strong small truncate">{x.name}</span><span className="xs faint">{x.msgs[x.msgs.length - 1].time.split(' ')[0]}</span></div>
                  <div className="xs muted truncate">{x.risky ? <span style={{ color: 'var(--bad)', fontWeight: 600 }}>Flagged: payment request</span> : x.msgs[x.msgs.length - 1].t}</div>
                </div>
                {x.unread && <span style={{ width: 8, height: 8, borderRadius: 4, background: 'var(--role)', flex: 'none', marginTop: 6 }} />}
              </button>
            ))}
          </div>
          <div className="cd-chat">
            <div className="row between" style={{ padding: '12px 18px', borderBottom: '1px solid var(--line)' }}>
              <div className="row gap-8">
                <span className="strong">{t.name}</span>
                {t.verified ? <Badge tone="ok" icon={<ShieldCheck />}>Verified employer</Badge> : <Badge tone="bad" icon={<ShieldAlert />}>Unverified</Badge>}
              </div>
              <div className="row gap-4">
                <button className="btn btn-ghost btn-sm" onClick={() => setShowT(s => !s)}><Languages />{showT ? 'Original' : 'Translate'}</button>
                <button className="btn btn-ghost btn-sm" onClick={block}><Flag />Report</button>
              </div>
            </div>
            <div className="body">
              {t.risky && (
                <div className="callout callout-bad" style={{ alignSelf: 'stretch' }}>
                  <ShieldAlert />
                  <div>
                    <b>Scam shield: this sender asked you for money.</b> Talent-IQ employers can never charge candidates (BR-01). Don't pay, and don't share OTPs or bank details.
                    <div className="row gap-8 mt-8">
                      <button className="btn btn-danger btn-sm" onClick={block}><Ban />Block and report</button>
                    </div>
                  </div>
                </div>
              )}
              {t.msgs.map((m, i) => m.scam ? (
                <div key={i} className="cd-scam">
                  <div className="row between gap-12">
                    <span className="xs bold" style={{ color: 'var(--bad)' }}>{revealed ? 'PAYMENT REQUEST DETECTED' : 'HIDDEN — PAYMENT REQUEST DETECTED'}</span>
                    <button className="btn btn-ghost btn-sm" onClick={() => setRevealed(r => !r)}>{revealed ? 'Hide' : 'Show anyway'}</button>
                  </div>
                  <div className={'small mt-4' + (revealed ? '' : ' cd-blur')} style={{ color: '#7f1d1d' }} aria-hidden={!revealed}>{m.t}</div>
                </div>
              ) : (
                <div key={i} className={'bubble ' + (m.me ? 'me' : 'ai')}>
                  {showT && m.translated ? m.translated : m.t}
                  {m.translated && <div className="xs mt-4" style={{ opacity: .6 }}>{showT ? 'Translated from Hindi' : 'Original'}</div>}
                  <div className="xs mt-4" style={{ opacity: .55, textAlign: 'right' }}>{m.time}</div>
                </div>
              ))}
            </div>
            <form className="row" style={{ padding: 12, borderTop: '1px solid var(--line)' }} onSubmit={e => { e.preventDefault(); send() }}>
              <input className="input" placeholder={t.risky ? 'Messaging disabled for flagged senders' : 'Write in any language…'} value={draft} disabled={t.risky} onChange={e => setDraft(e.target.value)} />
              <button className="btn btn-primary btn-icon" disabled={t.risky} aria-label="Send"><Send /></button>
            </form>
            <div className="xs muted row gap-4" style={{ padding: '0 14px 10px' }}><Lock width={12} />Contact details masked · also delivered on WhatsApp</div>
          </div>
        </div>
      </Card>
    </>
  )
}
