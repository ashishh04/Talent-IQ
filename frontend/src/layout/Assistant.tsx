import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Mic, Send, Sparkles, X } from 'lucide-react'
import type { RoleDef } from './roles'

/** Conversational assistant, one per role, on web, app, WhatsApp and voice (PLT-05). Canned demo replies. */

const REPLIES: { k: RegExp; a: string }[] = [
  { k: /remote|react jobs|find/i, a: 'I turned that into filters: React · Pune · Remote or hybrid · ≥ ₹8 LPA.\n\n3 jobs match. The best is Associate Frontend Engineer at Kestrel Software (match 91): your React skill is Assessed at Advanced and the team is in Pune. Open the Jobs tab to see all three.' },
  { k: /why.*match|match.*87/i, a: 'Orbitly scores 87 because:\n• You interned on this team and your manager attested your work\n• React and JavaScript are both Assessed\n• The ₹12–16 LPA band fits your expectation\n\nGaps: Redux is not on your Passport, and Bengaluru is your second city preference.' },
  { k: /interview|prepare/i, a: 'Your Orbitly technical interview is Tue 15 Dec at 11:00. I can run a 15-minute mock interview on React state management and payment-flow edge cases. Open Career Copilot to start; feedback arrives within 60 seconds of finishing.' },
  { k: /verify|skill.*next/i, a: 'Verify SQL next. It appears in 4 of your top 10 matches and is self-declared today. The adaptive test takes about 15 minutes and lifts your Quanta Analytics match from 78 to about 86.' },
  { k: /jd|draft/i, a: 'Draft ready: "Senior Data Engineer · Pune · Hybrid · ₹24–34 LPA". I removed one biased phrase ("young, dynamic team") and added the mandatory salary range. About 1,140 candidates on Talent-IQ match the skills, 212 of them verified. Open Jobs → New job to review.' },
  { k: /sla|breach/i, a: '7 applications have no status update after 10 days, all on Backend Engineer II. Bulk-close with a reason template or move them forward before day 14, when they close automatically and your Responsiveness Score (94%) drops.' },
  { k: /summar|feedback/i, a: 'Arjun Mehta, 3 of 3 scorecards in:\n• System design: strong (4.5/5), clear trade-offs on Kafka partitioning\n• Coding: strong (4/5)\n• Culture: positive, wants ownership\nConcern: expects top of band. Panel recommends an offer at ₹21 LPA.' },
  { k: /risk|joining|not join/i, a: '1 accepted offer is at High joining risk: a candidate stopped opening pre-boarding messages and has a counter-offer signal. Offer-to-Join Shield suggests a manager call this week and shows 3 backup candidates.' },
  { k: /mandate/i, a: '4 open mandates match Java in Pune. The best fit is Kestrel Software, Backend Engineer II: 5 seats, 8.33% fee, 60-day replacement period, payment within 7 days of release.' },
  { k: /payout/i, a: 'Next payout: ₹1,14,750 net on 18 Dec, when Nikhil Joshi completes the 60-day replacement period at Monsoon Payments. Your 85% share of the ₹1.5 lakh fee is ₹1,27,500; 10% TDS (₹12,750) is deducted, and a GST invoice is attached.' },
  { k: /duplicate/i, a: 'Duplicate check done in 1.2 s: Rahul Verma has no earlier submission or direct application for this job. Your consented submission owns him for this job for 90 days (BR-06).' },
  { k: /partner score/i, a: 'Partner Score 4.6 / 5 is recomputed weekly from submission-to-interview (48%), interview-to-offer (36%), joining rate (91%), response time (6 h) and dispute rate (0%).' },
  { k: /placement-ready|not .*ready/i, a: '142 of 620 final-year students score below 60 on placement readiness. The biggest gaps are SQL (68 students) and system design basics (51). I can assign the SQL mini-course and a mock interview to all 142.' },
  { k: /invite|employers/i, a: 'I found 18 verified fintech employers hiring freshers in Pune and Bengaluru. 6 have hired from similar institutions. Shall I send drive invitations for 12–14 March?' },
  { k: /nirf|report|export/i, a: 'NIRF placement report for 2025–26 is ready: 412 of 538 eligible students placed (76.6%), median offer ₹6.8 LPA. Every offer is verified against the employer\'s record. Download it from Reports.' },
  { k: /gap/i, a: 'Top 3 skill gaps for CSE 2027 against live job demand: SQL (asked in 61% of matching jobs, 38% of students verified), cloud basics (44% vs 12%), and TypeScript (39% vs 21%).' },
  { k: /high-risk|held/i, a: '9 jobs were held before publishing today. The top one scores 0.94 risk: "Work from home data entry, ₹45,000/week". It asks for a ₹2,500 registration fee, which breaks BR-01. Suggested action: reject and suspend the account.' },
  { k: /drift|model/i, a: 'One drift alert: the resume parser\'s accuracy on Tamil resumes fell from 92% to 87% this week. The matching model is stable, with an adverse impact ratio of 0.91 for gender.' },
  { k: /pending|verification/i, a: '6 organizations have waited more than 24 hours for verification, breaching the P90 SLA. 4 are waiting on GSTN lookups. I can assign them to the Operations queue.' },
  { k: /ghosting/i, a: 'Ghosting rate this week: Bengaluru 3.8%, Pune 4.1%, Hyderabad 5.6%, Delhi NCR 7.2%. Delhi NCR is above the 5% target, driven by 3 high-volume employers.' },
]

interface Msg { me: boolean; text: string }

export default function Assistant({ role, onClose }: { role: RoleDef; onClose: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([
    { me: false, text: `Hi ${role.persona.split(' ')[0].replace('Dr.', 'Dr. Rao')}! I can complete your top tasks here, on WhatsApp or by voice, in 12 Indian languages. What do you need?` },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, typing])

  const send = (text: string) => {
    if (!text.trim()) return
    setMsgs(m => [...m, { me: true, text }])
    setInput('')
    setTyping(true)
    const reply = REPLIES.find(r => r.k.test(text))?.a
      ?? 'Done. In the full product I would complete this task for you and explain each step. This demo answers the suggested questions.'
    setTimeout(() => { setTyping(false); setMsgs(m => [...m, { me: false, text: reply }]) }, 900)
  }

  return (
    <>
      <div className="overlay" style={{ background: 'rgba(15,23,42,.2)', backdropFilter: 'none' }} onClick={onClose} />
      <aside className="drawer" aria-label="Assistant">
        <div className="row between" style={{ padding: '14px 16px', borderBottom: '1px solid var(--line)' }}>
          <div className="row gap-12">
            <span className="logo-tile" style={{ width: 34, height: 34, background: 'var(--navy)' }}><Sparkles width={17} height={17} color="#a5b4fc" /></span>
            <div>
              <div className="bold">Talent-IQ Assistant</div>
              <div className="xs muted row gap-4"><MessageCircle width={12} height={12} /> Also on WhatsApp · {role.label} mode</div>
            </div>
          </div>
          <button className="btn btn-ghost btn-icon btn-sm" onClick={onClose} aria-label="Close assistant"><X /></button>
        </div>
        <div className="chat">
          {msgs.map((m, i) => <div key={i} className={'bubble ' + (m.me ? 'me' : 'ai')}>{m.text}</div>)}
          {typing && <div className="bubble ai"><span className="typing"><i /><i /><i /></span></div>}
          <div ref={end} />
        </div>
        <div style={{ padding: 12, borderTop: '1px solid var(--line)' }}>
          <div className="row wrap gap-4 mb-8">
            {role.assistant.map(s => <button key={s} className="chip" style={{ height: 'auto', padding: '6px 10px', textAlign: 'left' }} onClick={() => send(s)}>{s}</button>)}
          </div>
          <form className="row" onSubmit={e => { e.preventDefault(); send(input) }}>
            <input className="input" placeholder="Ask in any language…" value={input} onChange={e => setInput(e.target.value)} aria-label="Message" />
            <button type="button" className="btn btn-icon" aria-label="Speak" title="Voice input"><Mic /></button>
            <button className="btn btn-primary btn-icon" aria-label="Send"><Send /></button>
          </form>
        </div>
      </aside>
    </>
  )
}
