# IQ Portal frontend prototype

A clickable React prototype of one unified portal for two products:

- **Talent-IQ**: skills-first, verified hiring for India (from the Talent-IQ BRD v1.0 and Strategy Brief).
- **SkillIQ**: creators find people, skills and spaces nearby, then form a team (from the SkillIQ BRD and PRD in `docs/`).

Both products share one account, one skills taxonomy, one verification layer and one admin console.
All people, companies, listings and URLs are fictional (URLs use the reserved `.example` domain), and everything
lives in the browser; there is no backend. "IQ Portal" is a working name, set in `src/components/Logo.tsx`.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check and build to dist/
npm run preview    # serve the production build
```

The app uses hash routing (`/#/app/...`) and relative asset paths, so the built `dist/` folder works from any static host.

## Public pages

| Route | What it shows |
| --- | --- |
| `/` | IQ Portal landing: intent picker, both products, the shared skills graph, seven workspaces, shared promises, two-lane roadmap |
| `/portal` | All workspaces, with deep links and guided flows that cross workspaces |
| `/talent` | Talent-IQ product page |
| `/skilliq` | SkillIQ product page with a search-first hero |
| `/onboarding` | Talent-IQ zero-form candidate onboarding with a live 2-minute timer |
| `/skilliq/start` | SkillIQ sign-up: 18+ confirmation, personas, skills offered and sought, home location |
| `/remove` | Public listing-removal form, no account needed; the listing is hidden at once |

## Workspaces

| Route | Product | Persona and highlights |
| --- | --- | --- |
| `/app/candidate` | Talent-IQ | Priya (student): matches, plain-words job search, Priority Apply, Response Guarantee, Talent Passport, offers, scam shield, Career Copilot |
| `/app/org` | Talent-IQ | Anita (employer): job builder with mandatory salary, ranked shortlist with blind mode, Hiring Room, Offer-to-Join Shield, campus, analytics |
| `/app/partner` | Talent-IQ | Vikram (agency): mandates, duplicate-checked submissions, escrow and payouts, Partner Score |
| `/app/edu` | Talent-IQ | Dr. Rao (placement officer): roster, drives, readiness heatmap, credentials, accreditation reports |
| `/app/creator` | SkillIQ | Ishita (creator): search on a list and map, fresh collection for thin results, shortlists, saved searches, projects with roles, invitations, discussion and tasks, plan and billing; shared space (Phase 2) and publishing (Phase 3) previews |
| `/app/provider` | SkillIQ | Kabir (composer): claim a listing, edit what creators see, link a Talent-IQ Passport, accept invitations, insights, hide or remove |
| `/app/admin` | Both | Meera (platform admin): Talent-IQ trust, verification, AI governance and finance, plus SkillIQ data health, sources and runs, review queues, removals and suppression, ranking and plans, taxonomy, and one audit log |

Switch workspaces from the person menu at the bottom of the sidebar, or with the apps button in the top bar.
The **Ask** button opens the workspace's assistant.

## Shared state

- `src/store.tsx` holds the Talent-IQ graph: a job an organization publishes appears in the candidate feed, and
  Priya's application to Kestrel Software appears in that job's shortlist.
- `src/skillStore.tsx` holds the SkillIQ graph: an invitation Ishita sends appears in Kabir's inbox, his answer
  fills the project role, and a removal request hides the listing from search and lands in the admin queue.

## Structure

```
src/
  components/           design system (ui.tsx), CityMap, Logo, ProductBar, ErrorBoundary
  styles/global.css     design tokens and component classes
  layout/               app shell, role and product definitions, assistant
  data/                 fictional data: Talent-IQ (jobs, candidates, persona) and SkillIQ (skilliq.ts)
  store.tsx             Talent-IQ shared state, toasts with Undo
  skillStore.tsx        SkillIQ shared state
  pages/portal/         portal landing and workspace hub
  pages/landing/        Talent-IQ product page
  pages/skilliq/        SkillIQ product page, sign-up and public removal form
  pages/<role>/         one folder per workspace, each with its own routes, nav and CSS
```

Release tags follow each product's roadmap: Talent-IQ MVP, R2 and R3; SkillIQ Phase 1 (P1), Phase 2 shared space (P2) and Phase 3 publishing (P3).
