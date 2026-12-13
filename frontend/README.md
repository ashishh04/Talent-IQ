# Talent-IQ frontend prototype

A clickable React prototype of the Talent-IQ vision described in `docs/Talent-IQ_BRD_v1.0.pdf` and
`docs/Talent-IQ_Strategy_Brief_v1.0.pdf`. All data is fictional and lives in the browser; there is no backend.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
```

The app uses hash routing (`/#/app/...`), so the built `dist/` folder works from any static host.

## What's inside

| Route | What it shows |
| --- | --- |
| `/` | Landing page: problem, three bets, five roles, ecosystem, 12 differentiators, hiring journey, promises, pricing, roadmap |
| `/onboarding` | Zero-form candidate onboarding: language, OTP, resume / voice / WhatsApp, AI-drafted profile, 10 explained matches, with a live 2-minute timer |
| `/app/candidate` | Priya (student): matches, plain-words search, one-tap apply, Priority Apply, Response Guarantee tracker, Talent Passport, offers and Open-to-Offers, scam shield, Career Copilot, salary bands, privacy |
| `/app/org` | Anita (employer): AI job builder with mandatory salary and bias checks, ranked shortlist with blind mode, Hiring Room, Response Guarantee tools, Offer-to-Join Shield, Partner Exchange, campus hiring, analytics, billing |
| `/app/partner` | Vikram (agency): mandate marketplace, duplicate-checked submissions, pipeline, escrow and payouts, Partner Score, service catalog |
| `/app/edu` | Dr. Rao (placement officer): roster import, drives with eligibility rules, readiness heatmap, verifiable credentials, accreditation reports |
| `/app/admin` | Meera (trust and safety): marketplace health, verification queues, scam holds, AI governance with kill switch, escrow ledger, config and flags, audit log, privacy operations |

Switch roles from the person menu at the bottom of the sidebar. The **Ask** button opens the role's assistant.

The roles share one in-memory "talent graph" (`src/store.tsx`). A job the organization publishes appears in the
candidate feed, and Priya's application to Kestrel Software's Associate Frontend Engineer role appears in that
job's shortlist.

## Structure

```
src/
  components/ui.tsx     shared design-system components (MatchRing, VerifyBadge, GuaranteeClock, charts, Modal…)
  styles/global.css     design tokens and component classes
  layout/               app shell, role definitions, assistant
  data/                 shared fictional data (companies, jobs, candidates, Priya's profile)
  store.tsx             shared state, toasts with Undo
  pages/<role>/         one folder per workspace, each with its own routes, nav and CSS
```

Release tags (MVP, R2, R3) on screens and nav items follow the BRD roadmap.
