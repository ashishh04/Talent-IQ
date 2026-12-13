"""Content of the Talent-IQ BRD. Edit text here, then run build.py."""
import diagrams as D
import research as R

META = {
    "version": "1.0",
    "date": "9 December 2026",
    "status": "Draft for sign-off",
    "subtitle": "A skills-first, verified hiring platform connecting candidates, partners, "
                "organizations, education institutions and administrators on one talent graph.",
}


# ---------------------------------------------------------------- helpers
def P(s, cls=""):
    return f'<p class="{cls}">{s}</p>' if cls else f"<p>{s}</p>"


def UL(items, cls=""):
    c = f' class="{cls}"' if cls else ""
    return f"<ul{c}>" + "".join(f"<li>{i}</li>" for i in items) + "</ul>"


def OL(items):
    return "<ol>" + "".join(f"<li>{i}</li>" for i in items) + "</ol>"


def tag(t):
    return f'<span class="tag {t}">{t}</span>'


def T(headers, rows, widths=None, id_col=False, tag_cols=()):
    cg = ""
    if widths:
        cg = "<colgroup>" + "".join(f'<col style="width:{w}%">' for w in widths) + "</colgroup>"
    th = "".join(f"<th>{h}</th>" for h in headers)
    body = []
    for r in rows:
        tds = []
        for i, cell in enumerate(r):
            if i in tag_cols:
                cell = tag(cell)
            cls = ' class="id"' if (id_col and i == 0) else ""
            tds.append(f"<td{cls}>{cell}</td>")
        body.append("<tr>" + "".join(tds) + "</tr>")
    return f"<table>{cg}<thead><tr>{th}</tr></thead><tbody>{''.join(body)}</tbody></table>"


def callout(s, warn=False):
    return f'<div class="callout{" warn" if warn else ""}">{s}</div>'


def fig(svg, caption):
    return f"<figure>{svg}<figcaption>{caption}</figcaption></figure>"


def fr_table(rows):
    return T(["ID", "Requirement", "Acceptance criteria", "Release"], rows,
             widths=[9, 42, 40, 9], id_col=True, tag_cols=(3,))


def count(rows, rel):
    return sum(1 for r in rows if r[3] == rel)


def fr_intro(lead, rows):
    n, m, r2, r3 = len(rows), count(rows, "MVP"), count(rows, "R2"), count(rows, "R3")
    return P(lead, "lead") + P(f"{n} requirements: {m} in MVP, {r2} in R2, {r3} in R3.", "small")


# ---------------------------------------------------------------- document control
DOC_CONTROL = f"""
<section class="chapter" id="doc-control" style="break-before: page">
<h1>Document control</h1>
{P("This BRD defines what Talent-IQ must do for its five roles and how success is measured. It is the baseline for the "
   "functional specification, UX design, architecture and release plan. Requirements describe business needs; "
   "technical design follows sign-off.", "lead")}
<h2>Audience</h2>
{P("Founders and leadership, product, design, engineering, data science, sales, partnerships, legal and compliance, "
   "and design-partner customers who review the scope.")}
<h2>Version history</h2>
{T(["Version", "Date", "Change"], [
    ["0.1", "9 Dec 2026", "First structured draft: roles, differentiators, candidate, organization and partner requirements"],
    ["1.0", "9 Dec 2026", "Competitive and regulatory research added; all five roles, business rules, NFRs, roadmap, risks"],
], widths=[12, 18, 70])}
<h2>Approvals</h2>
{T(["Approver role", "Name", "Decision", "Date"], [
    ["Founder / CEO", "", "Pending", ""],
    ["Head of Product", "", "Pending", ""],
    ["Head of Engineering", "", "Pending", ""],
    ["Head of Sales and Partnerships", "", "Pending", ""],
    ["Legal and Data Protection Officer", "", "Pending", ""],
], widths=[38, 30, 16, 16])}
<h2>How to read requirement IDs</h2>
{T(["Prefix", "Area", "Prefix", "Area"], [
    ["USR", "User (candidate)", "PLT", "Shared platform capability"],
    ["ORG", "Organization (employer)", "BR", "Business rule"],
    ["PTR", "Partner", "NFR", "Non-functional requirement"],
    ["EDU", "Education", "CMP", "Compliance requirement"],
    ["ADM", "Admin", "BO", "Business objective"],
    ["RAI", "Responsible-AI control", "A-, Q", "Assumption, open question"],
], widths=[12, 38, 12, 38])}
{P("Release tags: " + tag("MVP") + " first public launch (target Aug 2027) · " + tag("R2") +
   " second release (target Jan 2028) · " + tag("R3") + " third release (target Jul 2028). "
   "Acceptance criteria are written to be testable; numeric targets are proposals to confirm at sign-off.", "small")}
</section>
"""

# ---------------------------------------------------------------- 1 executive summary
EXEC = (
    P("Talent-IQ makes hiring signals trustworthy and fast: verified skills replace self-claimed resumes, AI explains "
      "every match, and every application gets an answer. One platform serves five roles — User, Partner, Organization, "
      "Education and Admin — on one shared talent graph.", "lead")
    + """<div class="kpis">
<div class="kpi"><div class="v">&le; 2 min</div><div class="l">candidate sign-up to first relevant match</div></div>
<div class="kpi"><div class="v">&le; 48 h</div><div class="l">job live to verified shortlist</div></div>
<div class="kpi"><div class="v">100%</div><div class="l">applications answered within 14 days</div></div>
<div class="kpi"><div class="v">&ge; 60%</div><div class="l">active profiles with a verified skill or credential</div></div>
</div>"""
    + "<h2>The problem</h2>"
    + R.EXEC_PROBLEM
    + "<h2>The solution: three bets</h2>"
    + OL([
        "<b>Proof over profile.</b> Every candidate carries a Talent Passport of verified skills, credentials and work "
        "history. Institutions, past employers and assessment partners attest each item.",
        "<b>Respect for time on both sides.</b> Zero-form onboarding by resume, voice or WhatsApp; explainable matching; "
        "mandatory salary ranges; a Response Guarantee on every application.",
        "<b>One graph, five roles.</b> A credential issued by a college, a partner's submission and an employer's interview "
        "feedback all improve the next match, because every role writes to the same data model.",
    ])
    + "<h2>Who it serves</h2>"
    + T(["Role", "Who", "First-session promise"], [
        ["User", "Students to senior professionals, including blue- and grey-collar workers", "Profile built and 10 explained matches in under 2 minutes"],
        ["Organization", "Startups, SMEs and enterprises", "Verified, salary-transparent job live in under 10 minutes"],
        ["Partner", "Agencies, freelance recruiters, assessment and verification vendors", "First mandate accepted the day KYC clears"],
        ["Education", "Universities, colleges, polytechnics, ITIs, bootcamps", "Roster imported and first drive published in one sitting"],
        ["Admin", "Talent-IQ operations, trust and safety, finance, compliance", "Every queue, risk and payout visible on one console"],
    ], widths=[16, 44, 40])
    + "<h2>Decisions requested</h2>"
    + UL([
        "Approve the five roles and their sub-roles (section 6).",
        "Approve scope and the MVP boundary: User, Organization and Admin first; Partner and Education in R2 (sections 7 and 17).",
        "Approve the business rules that define the brand: candidates never pay to be seen; salary ranges are mandatory; "
        "the Response Guarantee is enforced (section 11).",
        "Resolve the open questions in section 20, starting with pricing and launch cities.",
    ])
)

# ---------------------------------------------------------------- 4 goals & KPIs
GOALS = (
    P("Success means every role gets value in its first session and every hiring signal can be trusted. Targets are "
      "proposals for month 12 after MVP launch (Aug 2028).", "lead")
    + "<h2>Business objectives</h2>"
    + T(["ID", "Objective", "Why it matters"], [
        ["BO-1", "Fast first value for every role", "Adoption depends on value before effort"],
        ["BO-2", "Trusted signals: verified skills, credentials, employers and jobs", "Answers scams and self-claimed profiles"],
        ["BO-3", "Two-way accountability: no application unanswered", "Ghosting is the top candidate complaint"],
        ["BO-4", "Hiring efficiency: shorter time to shortlist and hire, fewer dropouts", "Core economic value for employers"],
        ["BO-5", "Sustainable revenue from outcomes, never from candidate visibility", "Aligns revenue with trust"],
    ], widths=[9, 50, 41], id_col=True)
    + "<h2>Key performance indicators</h2>"
    + T(["Obj.", "KPI", "Definition", "Target (month 12)"], [
        ["BO-1", "Time to first match", "Candidate sign-up to first job with match score &ge; 70", "Median &le; 2 min"],
        ["BO-1", "Time to first live job", "Organization sign-up to published job", "Median &le; 10 min"],
        ["BO-1", "Day-30 retention", "Candidates active 30 days after sign-up", "&ge; 35%"],
        ["BO-2", "Verified profiles", "Active candidates with &ge; 1 verified skill or credential", "&ge; 60%"],
        ["BO-2", "Fraud rate", "Jobs removed as fake or scam &divide; jobs posted", "&lt; 0.1%"],
        ["BO-3", "Ghosting rate", "Applications with no status change within 14 days", "&lt; 5%"],
        ["BO-3", "Employer response time", "Application to first status update", "P90 &le; 7 days"],
        ["BO-3", "Net Promoter Score", "Quarterly in-product survey", "Candidates &ge; 50; organizations &ge; 40"],
        ["BO-4", "Time to shortlist", "Job live to 5 shortlist-ready candidates", "Median &le; 48 h"],
        ["BO-4", "Time to hire", "Job live to offer accepted", "30% below the organization's baseline"],
        ["BO-4", "Offer-to-join rate", "Candidates who joined &divide; offers accepted", "&ge; 85%"],
        ["BO-4", "Match quality", "Shortlisted candidates advanced to interview", "&ge; 40%"],
        ["BO-5", "Paying organizations", "Organizations on a paid plan or pay-per-hire", "5,000"],
        ["BO-5", "Net revenue retention", "12-month revenue from the same organization cohort", "&ge; 110%"],
        ["BO-5", "Scale", "Registered candidates / active partners / institutions", "1,000,000 / 500 / 300"],
    ], widths=[8, 22, 44, 26], id_col=True)
)

# ---------------------------------------------------------------- 5 differentiators
DIFF_ROWS = [
    ["Talent Passport", "Candidate-owned, portable profile. Each skill, credential and job shows a verification level and its source: institution, employer, assessment partner or DigiLocker.", "User, Organization"],
    ["Zero-form onboarding", "Profile built from a resume, a LinkedIn PDF export, or a 3-minute voice chat in 12 Indian languages, on web, app or WhatsApp.", "User"],
    ["Explainable Match Score", "0–100 score with the top 3 reasons and top 3 gaps, plus a gap-closing path to courses from Education and Partner providers.", "User, Organization"],
    ["Response Guarantee", "Every application gets a status within 14 days or closes with a reason. Each job shows the employer's Responsiveness Score.", "User"],
    ["Priority Apply", "A weekly allowance of priority applications signals strong intent and ranks higher, replacing mass one-click applying.", "Organization, User"],
    ["Open-to-Offers", "Candidates publish an anonymous availability card; employers pitch with salary; identity is revealed only when the candidate accepts.", "User, Organization"],
    ["Hiring Room", "One workspace per job for recruiter, hiring manager, interviewers and partner, with structured scorecards and AI-summarized feedback.", "Organization, Partner"],
    ["Partner Exchange", "Agencies pick open mandates and submit candidates with duplicate protection; fees sit in escrow until the candidate joins.", "Partner, Organization"],
    ["Campus-to-Career", "Institutions run drives, see readiness analytics and issue verifiable credentials that stay with alumni for life.", "Education, User"],
    ["Offer-to-Join Shield", "Predicts joining risk after an offer, runs pre-boarding engagement, and suggests backup candidates when risk rises.", "Organization"],
    ["Salary Truth", "Every job shows a salary range; candidates see market pay bands for their skills and city.", "User"],
    ["Career Copilot", "AI coach for mock interviews with feedback, resume tailoring per job and career-path simulation.", "User"],
]

DIFF = (
    P("Twelve signature features set Talent-IQ apart. Competitors offer some of them; none offers them together on one "
      "graph shared by all five roles.", "lead")
    + callout("<b>Positioning statement.</b> For job seekers and the employers, agencies and campuses who hire them, "
              "Talent-IQ is the hiring platform where every claim is verified and every application is answered. "
              "Unlike resume databases and social networks, Talent-IQ ranks people on proven skills, explains every "
              "match, and holds both sides accountable.")
    + T(["Differentiator", "What it does", "Main beneficiary"], DIFF_ROWS, widths=[19, 61, 20])
    + P("Appendix B traces each differentiator to its numbered requirements.", "small")
)

ECOSYSTEM = (
    P("All five roles read from and write to one core. That shared core is what turns separate tools into a network "
      "effect: each role's activity improves the others' results.", "lead")
    + fig(D.ecosystem(), "Figure 1. Talent-IQ ecosystem: what each role gives to and gets from the shared core.")
)

# ---------------------------------------------------------------- 6 roles
ROLES = (
    P("Five top-level roles, each with sub-roles under role-based access control. One person can hold several roles — "
      "for example a recruiter who is also job hunting — and switches between them without mixing data.", "lead")
    + T(["Role", "Who", "Sub-roles", "Top goals", "Top pains today"], [
        ["<b>User</b>", "Students, freshers, experienced professionals, blue- and grey-collar workers, career switchers, returners after a break", "Candidate; Referrer mode", "Right job fast; fair pay; know where every application stands", "No response; fake jobs; long forms; recruiter spam"],
        ["<b>Organization</b>", "Startups, SMEs, enterprises, high-volume employers", "Owner, Org Admin, Recruiter, Hiring Manager, Interviewer, Approver, Viewer", "Quality shortlist fast; lower cost per hire; fewer offer dropouts", "Irrelevant and AI-mass applications; unverified claims; dropouts; scattered tools"],
        ["<b>Partner</b>", "Recruitment agencies, freelance recruiters, referral partners; vendors for assessment, background verification, upskilling, payroll", "Partner Owner, Partner Recruiter, Partner Finance", "Steady mandates; fair attribution; fast payment", "Duplicate-candidate disputes; delayed fees; no pipeline visibility"],
        ["<b>Education</b>", "Universities, colleges, polytechnics, ITIs, bootcamps, training institutes", "Institution Admin, Placement Officer, Faculty Mentor; students join as Users", "Higher placement rate; wider employer reach; outcome reporting for accreditation", "Drives run on spreadsheets; weak employer reach for tier-2 and tier-3 campuses; no alumni outcome data"],
        ["<b>Admin</b>", "Talent-IQ staff", "Super Admin, Operations, Trust and Safety, Support, Finance, Compliance, Taxonomy Manager", "Healthy, fraud-free, compliant marketplace; revenue", "Moderation at scale; disputes; regulatory change"],
    ], widths=[12, 24, 22, 21, 21])
)

PERSONAS = (
    P("Six primary personas anchor design and usability testing. Each release must pass task-based tests with the "
      "personas it serves.", "lead")
    + T(["Persona", "Role", "Context", "Must be true for them"], [
        ["Priya, 22", "User", "Final-year engineering student at a tier-2 college; mobile-only", "Sees proof she is job-ready and hears back from every employer"],
        ["Ramesh, 31", "User", "Delivery-fleet supervisor; Hindi-first; prefers WhatsApp and voice", "Completes profile and applies without typing in English"],
        ["Anita, 38", "Organization", "Talent acquisition lead, 2,000-employee company, 60 open roles on an existing ATS", "Gets a ranked, verified shortlist inside her ATS within 48 h"],
        ["Vikram, 45", "Partner", "Owns a 12-recruiter agency", "Wins mandates, never loses a candidate to a duplicate dispute, paid within 7 days of release"],
        ["Dr. Rao, 50", "Education", "Placement officer for 3,000 students", "Reaches 50 more employers and exports accreditation reports in one click"],
        ["Meera, 34", "Admin", "Talent-IQ trust and safety lead", "Catches scam jobs before any candidate sees them"],
    ], widths=[13, 13, 38, 36])
)

RBAC = (
    P("Access follows least privilege. The matrix below sets the default for key capabilities; Organization and Partner "
      "owners can narrow it further for their teams.", "lead")
    + T(["Capability", "User", "Organization", "Partner", "Education", "Admin"], [
        ["Create or edit jobs", "—", "Recruiter, Admin; Hiring Manager requests", "Branded boards only (R3)", "Internships for own students", "Moderate, suspend"],
        ["See candidate contact details", "Own", "After candidate consent", "Own submissions, after consent", "Own linked students", "Support only; logged, consent-gated"],
        ["Submit candidates to a job", "Apply self", "Refer internally", "Yes, with per-submission consent", "Nominate students to drives", "—"],
        ["Issue or attest credentials", "—", "Employment attestation", "Assessment and verification results", "Academic credentials", "Revoke on fraud"],
        ["Make hiring decisions", "Accept or decline offers", "Recruiter, Hiring Manager, Approver", "—", "—", "—"],
        ["Payments", "Optional Pro plan", "Plans, pay-per-hire, escrow funding", "Receive payouts", "Premium analytics", "Configure, reconcile, refund"],
        ["Moderate content", "Report", "Report; reply to reviews", "Report", "Report", "Decide and enforce"],
        ["View analytics", "Own activity", "Own organization", "Own pipeline and score", "Own institution and cohorts", "Platform-wide"],
    ], widths=[20, 12, 20, 17, 16, 15])
)

# ---------------------------------------------------------------- 7 scope
SCOPE = (
    P("This BRD covers the full hiring lifecycle, from first sign-up to confirmed joining, for all five roles.", "lead")
    + "<h2>In scope</h2>"
    + UL([
        "Five role workspaces on one shared core: Talent Graph, AI engine, trust layer, messaging, payments.",
        "Lifecycle: sourcing, screening, assessment, interview, offer, pre-boarding, joining confirmation.",
        "Job types: full-time, part-time, contract, internship, apprenticeship; shift and gig work from R3.",
        "Channels: responsive web, Android, iOS, a lightweight web app for low-end phones, and a WhatsApp assistant.",
        "Languages: English plus Hindi, Bengali, Marathi, Telugu and Tamil at MVP; 12 Indian languages by R2 "
        "(adding Gujarati, Urdu, Kannada, Odia, Malayalam, Punjabi, Assamese).",
        "Geography: India at launch; data model supports multiple countries, currencies and time zones from day one.",
        "Money: organization subscriptions, pay-per-hire, partner escrow and payouts, service-marketplace commissions, optional candidate Pro plan.",
    ])
    + "<h2>Out of scope</h2>"
    + UL([
        "HRMS, payroll and performance management after joining; Talent-IQ integrates with these instead.",
        "A social feed or content network; the product stays focused on hiring outcomes.",
        "Scraping or aggregating jobs from other job sites; every job on Talent-IQ is posted natively and verified.",
        "Freelance project marketplace with time tracking and invoicing.",
        "Visa and immigration processing; physical assessment centres.",
    ])
)

# ---------------------------------------------------------------- 8 functional requirements
USR = [
    ["USR-01", "Sign up with mobile OTP, email, Google or Apple; no password needed", "Account created in &le; 30 s; &ge; 98% of OTPs delivered within 20 s", "MVP"],
    ["USR-02", "Build profile from a resume (PDF, DOC or photo) or a LinkedIn PDF export", "Parser fills &ge; 80% of fields at &ge; 90% field accuracy; user confirms on one screen", "MVP"],
    ["USR-03", "Build profile through a guided voice or WhatsApp conversation in supported languages", "3-minute conversation yields a complete profile; works at &le; 100 kbps", "MVP"],
    ["USR-04", "Talent Passport shows each skill, credential and job with its verification level and source", "Levels: Self-declared, Assessed, Institution-verified, Employer-verified; visibility set per item", "MVP"],
    ["USR-05", "Verify skills through adaptive assessments, practical tasks or credential import from DigiLocker", "Assessment &le; 20 min; badge issued &le; 5 min after passing; retake after 30 days", "MVP"],
    ["USR-06", "Job feed ranked by Explainable Match Score", "Every job card shows a 0–100 score, top 3 reasons and top 3 gaps; ranking refreshes &le; 1 h after a profile change", "MVP"],
    ["USR-07", "Search in plain words or by voice, e.g. “remote React jobs in Pune above 12 LPA”", "Query converts to correct filters in &ge; 90% of a 500-query test set", "MVP"],
    ["USR-08", "One-tap apply with a resume tailored to the job, previewed before sending", "Apply in &le; 2 taps; tailored resume adds no fact absent from the profile", "MVP"],
    ["USR-09", "Priority Apply: 3 per week by default, Admin-configurable", "Priority applications are flagged to the recruiter and placed in the top 20% of the queue", "R2"],
    ["USR-10", "Application tracker with live status and the Response Guarantee", "100% of applications get a status update or a reasoned closure within 14 days", "MVP"],
    ["USR-11", "Open-to-Offers anonymous card: role, pay expectation, notice period, location", "No personal identifier visible to employers before the candidate accepts a pitch", "R2"],
    ["USR-12", "Self-serve interview booking from recruiter slots, with calendar sync and reminders", "Reschedule in &le; 3 taps; reminders 24 h and 1 h before by WhatsApp, SMS or email", "MVP"],
    ["USR-13", "Career Copilot: AI mock interviews, resume review, career-path simulation", "Mock-interview feedback delivered &le; 60 s after the session ends", "R2"],
    ["USR-14", "Salary insights by role, skill, city and experience", "A pay band shows only when backed by &ge; 30 data points", "R2"],
    ["USR-15", "Gap-closing path links match gaps to courses from Education and Partner providers", "Course completion updates the Talent Passport within 24 h", "R2"],
    ["USR-16", "View, compare, accept or decline offers with e-signature", "Offer signed in-app; decline asks for an optional reason from a pick-list", "MVP"],
    ["USR-17", "Refer friends to jobs and track referral rewards", "Attribution recorded at first click; reward status visible to the referrer", "R2"],
    ["USR-18", "Privacy controls: hide from current employer, consent log, data download and deletion", "Export ready &le; 24 h; deletion complete &le; 30 days; current-employer domains blocked", "MVP"],
    ["USR-19", "Switch language anywhere; full screen-reader and keyboard support", "Meets WCAG 2.2 AA on every candidate screen", "MVP"],
    ["USR-20", "Scam shield: report a job; real-time warning when anyone asks for money", "Messages requesting payment are flagged before the candidate reads them", "MVP"],
    ["USR-21", "Verified identity badge through DigiLocker or a liveness-checked selfie with ID", "Identity verified in &le; 3 min; raw ID numbers never stored in plain text", "R2"],
]

ORG = [
    ["ORG-01", "Self-serve sign-up with company verification by GST number, CIN or work-email domain", "Verified badge &le; 24 h; unverified organizations can post 1 job, held for review", "MVP"],
    ["ORG-02", "Invite team members and assign sub-roles", "7 default sub-roles; custom roles on the Enterprise plan", "MVP"],
    ["ORG-03", "AI job builder from a title or a 2-line brief; flags biased wording; salary range mandatory", "Draft ready &le; 30 s; publishing blocked without a salary range", "MVP"],
    ["ORG-04", "Requisition approval for headcount and budget", "Configurable multi-step approval with a full audit trail", "R2"],
    ["ORG-05", "One-click distribution to Talent-IQ, career-site widget and Google for Jobs; Partner Exchange and campuses as those roles launch", "Live status shown per channel", "MVP"],
    ["ORG-06", "AI-ranked shortlist with match reasons and verification badges; optional blind mode", "Shortlist ready &le; 1 h after going live where supply exists; blind mode hides name, photo, gender, age and college", "MVP"],
    ["ORG-07", "Search opted-in candidates in plain words; contact only through a consent request", "No phone or email shown before consent; requests expire after 7 days", "MVP"],
    ["ORG-08", "Knock-out questions and an asynchronous AI screening chat", "Only recruiter-defined objective knock-outs, such as work authorization, can reject automatically", "MVP"],
    ["ORG-09", "Assign skill assessments from the library or from Partner providers, with proctoring options", "Scores flow into the scorecard; proctoring flags need human review", "R2"],
    ["ORG-10", "Hiring Room per job: structured scorecards, AI feedback summary, @mentions, decision log", "Scorecard reminders 2 h and 24 h after each interview", "MVP"],
    ["ORG-11", "Panel scheduling with Google and Microsoft 365 calendars and Meet, Teams or Zoom links", "A 4-person panel scheduled in &le; 3 clicks", "MVP"],
    ["ORG-12", "Response Guarantee tools: bulk status updates, reason templates, SLA alerts", "Alert at day 10 for any application without a status; Responsiveness Score updated daily", "MVP"],
    ["ORG-13", "Offer letters from templates with approval chain, e-signature and market-band check", "Offer generated &le; 5 min; approval chain enforced before sending", "MVP"],
    ["ORG-14", "Offer-to-Join Shield: joining-risk score, pre-boarding tasks, backup candidates", "Risk score updated weekly; top 3 backups shown when risk is High", "R2"],
    ["ORG-15", "Order background verification from Partner vendors on the offer screen", "Candidate consent captured before any order; status tracked in-app", "R2"],
    ["ORG-16", "Employer brand page with reviews from verified employees and verified interviewees", "Only verified reviewers can post; employers can reply, not delete", "R3"],
    ["ORG-17", "Campus hiring: find institutions, request drives, manage slots, send bulk offers", "Drive status tracked from request to confirmed date; bulk offers up to 500", "R2"],
    ["ORG-18", "Talent pools of past finalists with re-engagement campaigns", "Pool members notified of matching jobs only with consent", "R2"],
    ["ORG-19", "Analytics: funnel, time to hire, source quality, cost per hire, recruiter productivity, opt-in diversity in aggregate", "Dashboards refresh &le; 15 min; CSV export", "MVP"],
    ["ORG-20", "Two-way ATS and HRIS sync, open REST API and webhooks", "Sync latency &le; 5 min; hires pushed to HRIS on joining", "R2"],
    ["ORG-21", "Self-serve billing: plans, seats, pay-per-hire, GST invoices", "GST-compliant invoice generated automatically for every charge", "MVP"],
    ["ORG-22", "Publish mandates to Partner Exchange with fee terms; compare partner performance", "Fee terms locked before the first submission", "R2"],
    ["ORG-23", "AI-application detection: flag near-duplicate, mass-generated or mismatched applications", "Flag shown with reason; never an automatic rejection", "MVP"],
]

PTR = [
    ["PTR-01", "Partner onboarding with KYC and business verification: PAN, GST, bank account, e-signed agreement", "Approval &le; 48 h; payouts blocked until the bank account is verified", "R2"],
    ["PTR-02", "Partner profile with type, specializations, industries, locations and track record", "Public profile shows verified placement count and Partner Score", "R2"],
    ["PTR-03", "Mandate marketplace: browse open mandates or accept direct invitations from organizations", "Fee %, replacement period and payment terms visible before accepting", "R2"],
    ["PTR-04", "Submit candidates with duplicate protection and per-submission candidate consent", "Duplicate check &le; 2 s; candidate consents by OTP or link before the organization sees the profile", "R2"],
    ["PTR-05", "Partner ATS-lite: private talent pool, pipeline per mandate, notes, consented bulk outreach", "Private pool hidden from other partners and organizations", "R2"],
    ["PTR-06", "Live status of every submitted candidate inside the employer's process, without interview notes", "Status sync &le; 5 min", "R2"],
    ["PTR-07", "Escrow and payouts with TDS deduction and GST invoices", "Payout &le; 7 days after the release trigger; downloadable statements", "R2"],
    ["PTR-08", "Replacement and dispute handling within the guarantee period", "Admin decides disputes &le; 10 business days, with evidence from both sides", "R2"],
    ["PTR-09", "Partner Score: submission-to-interview, interview-to-offer, joining rate, response time, dispute rate", "Recomputed weekly; shown to organizations when choosing partners", "R2"],
    ["PTR-10", "Service catalog: vendors list services with price and SLA; buyers order inside the hiring flow", "Order, status and result stay in the flow; SLA breaches flagged automatically", "R2"],
    ["PTR-11", "Vendor API and webhooks for assessment and verification results", "Each result attaches to the candidate record with source and timestamp", "R2"],
    ["PTR-12", "Community recruiters: share job links, earn on successful hires, leaderboard", "Attribution by unique link; earnings visible in real time", "R3"],
    ["PTR-13", "Partner team management with per-recruiter performance", "Partner Owner sees metrics for each recruiter", "R2"],
    ["PTR-14", "Branded job board an agency can run for its own clients", "Agency logo, domain and colours; jobs sync from mandates", "R3"],
]

EDU = [
    ["EDU-01", "Institution onboarding and verification by AISHE code or regulator approval, official domain and authorized signatory", "Verified &le; 72 h; unverified institutions cannot issue credentials", "R2"],
    ["EDU-02", "Import student rosters by CSV or ERP integration; students link to their own User account", "5,000-student roster imported &le; 10 min; linking needs the student's OTP consent", "R2"],
    ["EDU-03", "Placement drive management: eligibility rules, registration, rounds, slots, results", "Eligibility (CGPA, branch, backlogs) applied automatically; students notified &le; 5 min after each round result", "R2"],
    ["EDU-04", "Employer reach: invite verified organizations, receive drive requests, run pooled virtual drives", "One pooled drive can span &ge; 2 institutions", "R2"],
    ["EDU-05", "Placement readiness score per student and cohort from assessments, profile and mock interviews", "Cohort heatmap by program and skill, refreshed daily", "R2"],
    ["EDU-06", "Issue verifiable credentials: degree, marksheet, certificate, internship completion; DigiLocker and APAAR sync where available", "Any organization verifies a credential in &le; 3 s; revocation supported", "R2"],
    ["EDU-07", "Internship and apprenticeship management with automatic completion certificates", "Certificate issued when the employer confirms completion", "R2"],
    ["EDU-08", "Placement reports for accreditation and ranking submissions (NAAC, NIRF, NBA formats)", "One-click export; each offer verified against the employer's record", "R2"],
    ["EDU-09", "Training institutes and bootcamps list courses in the gap-closing marketplace", "Course completion pushed by API within 24 h and shown on the Passport", "R2"],
    ["EDU-10", "Guardian consent for students under 18 (ITI, diploma, class 12 career services)", "No processing of a minor's data before verifiable guardian consent; no ad targeting of minors", "R2"],
    ["EDU-11", "Curriculum gap insights: live job demand versus student skills", "Top 10 gap skills per program, monthly", "R3"],
    ["EDU-12", "Alumni outcome tracking with consent", "Aggregate data only unless the alumnus consents", "R3"],
    ["EDU-13", "Faculty mentor workspace: assign mentees, track readiness, recommend courses", "Mentors see only their assigned students", "R3"],
]

ADM = [
    ["ADM-01", "Admin console with role-based access, mandatory MFA and just-in-time elevated access", "Every admin action logged immutably; elevated access expires &le; 4 h", "MVP"],
    ["ADM-02", "Verification queues for organizations, partners, institutions and credentials, with SLA tracking", "Organization verification P90 &le; 24 h", "MVP"],
    ["ADM-03", "Trust and safety engine: fake-job and scam scoring, user reports, takedown, appeals", "High-risk jobs held before publishing; reports triaged &le; 4 h", "MVP"],
    ["ADM-04", "Moderation of profiles, reviews and messages for abuse, harassment and discrimination", "Flagged content hidden pending review &le; 24 h", "MVP"],
    ["ADM-05", "Taxonomy management: skills graph, job titles, industries, locations, synonyms in every language", "Changes versioned, with impact preview on matching", "MVP"],
    ["ADM-06", "AI governance console: model registry, fairness metrics, drift alerts, human-review sampling, kill switch", "Monthly fairness report; adverse impact ratio below 0.8 raises an alert", "MVP"],
    ["ADM-07", "Plan, price, coupon and tax configuration", "Price changes without a code release; scheduled effective dates", "MVP"],
    ["ADM-08", "Billing and invoicing with GST", "Daily automatic reconciliation with the payment gateway; mismatches flagged", "MVP"],
    ["ADM-09", "Escrow ledger, partner payouts, TDS and refunds", "Ledger balances to zero daily; every movement traceable to a mandate", "R2"],
    ["ADM-10", "Dispute workspace for fees, replacements and reviews", "Case timeline, evidence and decision; closed &le; 10 business days", "R2"],
    ["ADM-11", "Omnichannel support desk: chat, WhatsApp, email; read-only user view with consent", "First response &le; 2 business hours; every user view logged", "MVP"],
    ["ADM-12", "Privacy operations: consent records, data-principal requests, grievances, breach workflow", "Requests and breach notices handled within the statutory timelines in section 14", "MVP"],
    ["ADM-13", "Marketplace health analytics: liquidity, response rates, fraud, revenue, cohorts", "Daily refresh; drill-down by role, city and industry", "MVP"],
    ["ADM-14", "Feature flags and business configuration (Priority Apply allowance, SLA days, fee caps) with experiments", "Every change audit-logged; rollback &le; 5 min", "MVP"],
    ["ADM-15", "Communication templates and campaigns across email, SMS, WhatsApp and push", "Consent and frequency caps enforced: &le; 1 marketing message per user per day", "MVP"],
    ["ADM-16", "Multilingual help centre and legal pages", "Every page available in all live languages", "R2"],
]

PLT = [
    ["PLT-01", "Talent Graph", "One data model linking people, skills, credentials, jobs, organizations, institutions and partners", "MVP"],
    ["PLT-02", "Skills ontology", "Normalized skills with levels, synonyms and adjacency; mapped to ESCO, O*NET and India's NCO and NSQF codes", "MVP"],
    ["PLT-03", "Matching engine", "Hybrid semantic, rules and learning-to-rank on hiring outcomes; an explanation for every score; protected attributes excluded from features", "MVP"],
    ["PLT-04", "Document intelligence", "Resume, JD and certificate parsing in all live languages, including OCR for phone photos", "MVP"],
    ["PLT-05", "Conversational assistant", "One assistant per role on web, app, WhatsApp and voice, able to complete the top 10 tasks of that role", "MVP"],
    ["PLT-06", "Unified messaging", "In-app inbox with masked contact details, WhatsApp bridge and automatic translation", "MVP"],
    ["PLT-07", "Notification orchestration", "Channel choice, quiet hours (21:00–08:00 local by default) and frequency caps per user", "MVP"],
    ["PLT-08", "Search", "Full-text, semantic and geo search with typo and transliteration tolerance", "MVP"],
    ["PLT-09", "Payments", "UPI, cards, net banking, UPI AutoPay mandates, escrow through a licensed partner, partner payouts", "MVP (escrow R2)"],
    ["PLT-10", "Verification hub", "Connectors for DigiLocker, institutions, employer attestation and vendors; credentials stored as W3C Verifiable Credentials", "MVP"],
    ["PLT-11", "Scheduling and video", "Calendar sync and built-in video interviews with consented recording and transcription", "MVP"],
    ["PLT-12", "Consent and audit ledger", "Tamper-evident record of every consent, access and admin action", "MVP"],
    ["PLT-13", "Enterprise identity and API", "SAML and OIDC single sign-on, SCIM provisioning, versioned REST API and webhooks", "R2"],
    ["PLT-14", "Localization framework", "UI, content, transliteration and voice in all live languages; right-to-left support for Urdu", "MVP"],
]

FR_USR = fr_intro("The candidate journey must feel effortless: no forms, no silence, no guesswork about fit.", USR) + fr_table(USR)
FR_ORG = fr_intro("An employer goes from sign-up to a live, verified job in 10 minutes and to a ranked shortlist within the hour. "
                  "AI recommends; a person makes every hiring decision.", ORG) + fr_table(ORG)
FR_PTR = fr_intro("Partners get mandates, fair attribution and payment within 7 days of the release trigger. Two partner types "
                  "share one workspace: talent partners (agencies, freelance and referral recruiters) and service partners "
                  "(assessment, background verification, upskilling, payroll).", PTR) + fr_table(PTR)
FR_EDU = fr_intro("Institutions run placements without spreadsheets, reach more employers, and issue credentials that follow "
                  "students for life.", EDU) + fr_table(EDU)
FR_ADM = fr_intro("Admins keep the marketplace verified, safe, fair and solvent from one console, with every action audited.", ADM) + fr_table(ADM)
FR_PLT = (P("Shared capabilities serve every role. Building them once is what makes five roles affordable.", "lead")
          + T(["ID", "Capability", "Key requirement", "Release"], PLT, widths=[9, 20, 59, 12], id_col=True))

FR_INTRO = (
    P("Requirements are grouped by role, then shared capabilities. Each has an ID, a testable acceptance criterion and a "
      "target release.", "lead")
    + T(["Area", "Requirements", "MVP", "R2", "R3"], [
        [n, str(len(rows)), str(count(rows, "MVP")), str(count(rows, "R2")), str(count(rows, "R3"))]
        for n, rows in (("User (USR)", USR), ("Organization (ORG)", ORG), ("Partner (PTR)", PTR),
                        ("Education (EDU)", EDU), ("Admin (ADM)", ADM))
    ] + [["Total", str(len(USR + ORG + PTR + EDU + ADM)), str(count(USR + ORG + PTR + EDU + ADM, "MVP")),
          str(count(USR + ORG + PTR + EDU + ADM, "R2")), str(count(USR + ORG + PTR + EDU + ADM, "R3"))]],
        widths=[40, 15, 15, 15, 15])
)

# ---------------------------------------------------------------- 9 journeys
JOURNEY = (
    P("A hire moves through ten steps and changes hands between roles; the platform carries context at every hand-off "
      "so nobody re-keys data.", "lead")
    + fig(D.hiring_journey(), "Figure 2. End-to-end hiring journey. The Response Guarantee clock starts at step 4: "
          "every application reaches a status by day 14.")
)

FIRST_SESSION = (
    P("Target: profile and first explained matches in under 2 minutes, on a mid-range Android phone over 4G.", "lead")
    + OL([
        "Opens a link from WhatsApp, an ad, a referral or a campus invite; picks a language.",
        "Verifies mobile number by OTP.",
        "Uploads a resume or a photo of it, imports a LinkedIn PDF, or starts a voice chat.",
        "Reviews the AI-drafted profile on one screen and fixes anything wrong.",
        "Sees 10 matches, each with a score, reasons and gaps.",
        "Applies with one tap, or saves; is offered a 10-minute assessment to verify the top skill.",
        "Receives every status change on WhatsApp or push.",
    ])
)

CAMPUS_FLOW = (
    P("Target: a placement officer publishes a drive in one sitting; students hear results within 5 minutes of each round.", "lead")
    + OL([
        "Placement Officer imports the roster and sets eligibility rules.",
        "An organization requests a drive, or the officer invites one.",
        "The drive is published; eligible students are notified and register in-app.",
        "Students take an online assessment; results shortlist against the employer's cut-offs, approved by a person.",
        "Interviews run in booked slots, virtual or on campus.",
        "Offers go out in bulk; students accept in-app; the officer's dashboard updates live.",
        "The institution attests credentials, and the accreditation report updates automatically.",
    ])
)

PARTNER_FLOW = (
    P("Target: payout within 7 days of the release trigger, with zero ownership disputes left unresolved after 10 business days.", "lead")
    + OL([
        "Organization publishes a mandate with fee %, replacement period and payment terms.",
        "Partner accepts, sources candidates and gets each candidate's consent per submission.",
        "Duplicate check assigns ownership under rule BR-06.",
        "Organization reviews submissions in the Hiring Room; the partner sees live status.",
        "Candidate accepts the offer; the organization funds escrow.",
        "Candidate joins; the organization confirms, or the HRIS sync confirms automatically.",
        "Guarantee period ends; escrow pays the partner minus platform fee and TDS, with invoices issued.",
    ])
)

# ---------------------------------------------------------------- 10 UX
UX = (
    P("Fast adoption is a requirement, not a hope: each role reaches value before it is asked for effort, and the product "
      "looks and behaves the same across roles.", "lead")
    + T(["#", "Principle", "Requirement it creates"], [
        ["1", "Value before effort", "Each role sees a useful result before any long input: matches after a resume upload; candidate supply estimate before an employer posts"],
        ["2", "Zero forms", "AI drafts, the person confirms. Nobody retypes what a document already says"],
        ["3", "One home per role", "A home screen with at most 5 “next best action” cards, ranked by impact"],
        ["4", "Progressive disclosure", "Advanced features appear when needed; a first-time user sees no more than 5 primary actions"],
        ["5", "Vernacular and voice first", "Every top-10 task works by voice and on WhatsApp in all live languages"],
        ["6", "Explain every AI output", "One plain sentence of reasoning beside every score, ranking, flag or suggestion"],
        ["7", "Undo over confirm", "Destructive actions are undoable for 10 seconds; drafts save automatically"],
        ["8", "One design system", "One component library for all roles, so switching roles feels familiar"],
        ["9", "Built for real devices", "Works on 5-inch screens, 2 GB RAM phones and 100 kbps links; 48 dp tap targets"],
        ["10", "Trust cues at the point of decision", "Verification badges, salary range and Responsiveness Score visible on every job and profile card"],
        ["11", "Guidance without tutorials", "3-step onboarding checklists and contextual tips; no mandatory product tour"],
        ["12", "Easy switching in", "Import from resumes, LinkedIn PDF exports, ATS CSV files and agency spreadsheets"],
    ], widths=[5, 25, 70])
    + callout("<b>Usability acceptance gate.</b> Before each release: System Usability Scale &ge; 80 and first-time task "
              "success &ge; 90% for the personas that release serves, tested with &ge; 8 participants per persona, "
              "including at least 2 non-English-first participants.")
)

# ---------------------------------------------------------------- 11 business rules
BR = (
    P("These rules define the brand promise. Changing any of them needs leadership approval.", "lead")
    + T(["ID", "Rule"], [
        ["BR-01", "Candidates never pay to apply or to be seen. An employer or partner who asks a candidate for money is suspended immediately, pending review."],
        ["BR-02", "Every job shows a salary range (minimum, maximum, currency, period), work mode and employment type. The maximum may not exceed 2× the minimum."],
        ["BR-03", "Response Guarantee: each application's status must change within 14 days. On day 14 it closes automatically with a reason category. Responsiveness Score = share of applications updated within 7 days, rolling 90 days."],
        ["BR-04", "Jobs expire after 30 days unless the employer confirms they are still open."],
        ["BR-05", "Organizations and partners see contact details only after the candidate accepts a request. Candidates can revoke access at any time."],
        ["BR-06", "Partner ownership: the first valid, candidate-consented submission owns that candidate for that job for 90 days. An earlier direct application by the candidate takes precedence."],
        ["BR-07", "Partner fees are fixed per mandate before the first submission. Escrow is funded at offer acceptance and released after joining plus the replacement period (default 60 days)."],
        ["BR-08", "Priority Apply allowance: 3 per week by default; unused allowances do not roll over."],
        ["BR-09", "Verification levels decay: Assessed skills expire after 24 months unless refreshed; Institution- and Employer-verified items do not expire, but can be revoked."],
        ["BR-10", "Blind mode hides name, photo, gender, age, college and address until the shortlist decision."],
        ["BR-11", "No candidate is rejected solely by AI, except on objective knock-outs the recruiter defines. Candidates can request an explanation and a human review."],
        ["BR-12", "Only verified employees and verified interviewees can post reviews. Employers can reply or report, never delete."],
        ["BR-13", "One person may hold several roles; data never crosses role contexts. A candidate's profile is hidden from their current employer's domains by default."],
        ["BR-14", "Users under 18 need verifiable guardian consent; no behavioural tracking or targeted advertising of minors."],
        ["BR-15", "Inactive candidate accounts are reminded at 12 months and anonymized at 24 months unless the user renews."],
        ["BR-16", "Two-way commitment: an employer revoking an accepted offer and a candidate not joining after acceptance each lower that party's reliability signal. It shows only after 2 events in 12 months and can be appealed."],
    ], widths=[9, 91], id_col=True)
)

# ---------------------------------------------------------------- 13 NFRs
NFR = (
    P("Non-functional targets apply to every role and release unless a later release raises them.", "lead")
    + T(["ID", "Category", "Requirement", "Measure"], [
        ["NFR-01", "Performance", "Fast on mid-range phones", "API p95 &lt; 300 ms; Largest Contentful Paint &lt; 2.5 s on 4G; match results &lt; 1 s"],
        ["NFR-02", "Low bandwidth", "Core flows work on weak networks", "Usable at 100 kbps; Android app &lt; 25 MB; light web app first load &lt; 1 MB"],
        ["NFR-03", "Availability", "Always on during hiring seasons", "99.9% monthly at MVP, 99.95% from R3; RPO &le; 15 min; RTO &le; 1 h"],
        ["NFR-04", "Scale", "Handles campus-season peaks", "10 million candidates; 1 million active jobs; 50,000 applications per hour peak"],
        ["NFR-05", "Security", "Defence in depth", "OWASP ASVS Level 2; TLS 1.2+ (1.3 preferred); AES-256 at rest; field-level encryption for identity numbers; MFA for all non-candidate roles"],
        ["NFR-06", "Assurance", "Independent proof of security", "Annual penetration test and public bug bounty; ISO 27001 and SOC 2 Type II within 18 months of MVP"],
        ["NFR-07", "Privacy", "Privacy by design", "Data minimization; India data residency for primary stores; DPIA for every AI feature; no candidate data used to train third-party models"],
        ["NFR-08", "Accessibility", "Usable by everyone", "WCAG 2.2 AA; TalkBack and VoiceOver tested; captions on all video"],
        ["NFR-09", "Localization", "Native-language experience", "English plus 12 Indian languages by R2; right-to-left layout for Urdu; Indian number and currency formats"],
        ["NFR-10", "AI quality", "Accurate and fair AI", "Parsing &ge; 90% field accuracy; match precision@10 &ge; 0.6 on a labelled set; adverse impact ratio &ge; 0.8 across measurable groups"],
        ["NFR-11", "AI safety", "No fabricated content", "Generated resumes and JDs contain only facts from source data; every generation logged for audit"],
        ["NFR-12", "Observability", "Problems found before users report them", "Distributed tracing; SLO dashboards; on-call alerting within 5 min of an SLO breach"],
        ["NFR-13", "Compatibility", "Broad device support", "Last 2 versions of Chrome, Edge, Safari and Firefox; Android 9+; iOS 16+"],
        ["NFR-14", "Backup", "Recoverable data", "Daily backups; 35-day point-in-time recovery; quarterly restore drill"],
        ["NFR-15", "AI cost", "Sustainable unit economics", "AI inference cost &le; ₹5 per monthly active user, tracked per feature"],
    ], widths=[9, 14, 27, 50], id_col=True)
)

# ---------------------------------------------------------------- 15 data & integrations
DATA = (
    P("The core data entities below are shared across roles; each has a single owner role that can change it.", "lead")
    + T(["Entity", "Key attributes", "Owner"], [
        ["Person", "Name, contact, languages, location, roles held", "User"],
        ["Talent Passport", "Skills with levels, credentials, work history, verification level and source per item, visibility", "User"],
        ["Verification", "Item, method, issuer, timestamp, expiry, revocation status", "Issuer (institution, employer, partner)"],
        ["Organization", "Legal name, GST or CIN, domains, verification status, plan, Responsiveness Score", "Organization"],
        ["Job", "Title, skills, salary range, work mode, location, type, channels, status, expiry", "Organization"],
        ["Application", "Candidate, job, source, status history, match score and reasons, Response Guarantee clock", "Shared"],
        ["Interview and scorecard", "Panel, slot, structured ratings, notes, AI summary, decision", "Organization"],
        ["Offer", "Compensation, joining date, approvals, signature, joining status", "Organization"],
        ["Partner and mandate", "KYC, type, Partner Score; mandate fee terms, replacement period, submissions", "Partner / Organization"],
        ["Institution and drive", "AISHE code, programs, rosters, drives, eligibility, results", "Education"],
        ["Consent", "Purpose, data items, recipient, granted and revoked timestamps", "User"],
        ["Payment and ledger", "Invoices, escrow balances, payouts, taxes", "Admin (Finance)"],
        ["Audit event", "Actor, action, object, timestamp, IP, before and after", "System"],
    ], widths=[20, 58, 22])
)

INTEGRATIONS = (
    P("Integrate rather than rebuild: Talent-IQ plugs into the systems each role already uses.", "lead")
    + T(["Category", "Example systems", "Purpose", "Release"], [
        ["Identity and credentials", "DigiLocker, APAAR / Academic Bank of Credits, National Academic Depository", "Import and verify academic and identity documents", "MVP"],
        ["Business verification", "GSTN, MCA (CIN), PAN through licensed KYC vendors", "Verify organizations and partners", "MVP"],
        ["Calendars and video", "Google Workspace, Microsoft 365, Zoom, Teams, Meet", "Scheduling and interviews", "MVP"],
        ["Messaging", "WhatsApp Business Platform, DLT-registered SMS, email, FCM and APNs push", "Notifications and conversational flows", "MVP"],
        ["Payments", "RBI-authorised payment aggregators (e.g. Razorpay, Cashfree, PayU), UPI AutoPay", "Subscriptions, pay-per-hire, escrow, payouts", "MVP / R2"],
        ["E-signature", "Aadhaar eSign through licensed providers; DocuSign", "Offers, partner agreements", "MVP"],
        ["Job distribution", "Google for Jobs (JobPosting structured data); career-site widget", "Reach beyond the platform", "MVP"],
        ["ATS", "Workday, SAP SuccessFactors, Greenhouse, Lever, Zoho Recruit, Darwinbox", "Two-way job and candidate sync", "R2"],
        ["HRIS", "Darwinbox, Keka, greytHR, Workday, SAP SuccessFactors", "Push hires and confirm joining", "R2"],
        ["Background verification", "AuthBridge, IDfy, SpringVerify, OnGrid (examples)", "Partner services inside the offer flow", "R2"],
        ["Assessments", "HackerEarth, HackerRank, Mercer Mettl, iMocha (examples)", "Partner assessments and skill verification", "R2"],
        ["Enterprise identity", "Okta, Microsoft Entra ID, Google (SAML, OIDC, SCIM)", "Single sign-on and provisioning", "R2"],
    ], widths=[19, 38, 31, 12])
)

# ---------------------------------------------------------------- 16 reporting
REPORTING = (
    P("Every role sees the numbers it is judged on, refreshed at least every 15 minutes.", "lead")
    + T(["Role", "Dashboards", "Headline metrics"], [
        ["User", "Application tracker, profile strength, market pay", "Applications by status, response times, profile views, verification level"],
        ["Organization", "Hiring funnel, jobs, recruiters, sources, offers", "Time to shortlist, time to hire, cost per hire, offer-to-join rate, Responsiveness Score"],
        ["Partner", "Mandates, pipeline, earnings", "Submission-to-interview, interview-to-offer, joining rate, Partner Score, payouts due"],
        ["Education", "Drives, cohorts, readiness, outcomes", "Placement rate, median offer, employers engaged, readiness by program"],
        ["Admin", "Marketplace health, trust and safety, finance, AI governance", "Liquidity, ghosting rate, fraud rate, revenue, NRR, fairness metrics, SLA breaches"],
    ], widths=[14, 36, 50])
)

# ---------------------------------------------------------------- 17 roadmap
ROADMAP = (
    P("Three releases over 18 months: MVP proves the candidate–employer core, R2 adds the Partner and Education networks, "
      "R3 scales. Each release passes a gate before launch.", "lead")
    + fig(D.roadmap(), "Figure 3. Release roadmap January 2027 to August 2028, with launch gates G0–G3.")
    + T(["Release", "Scope highlights", "Gate and exit criteria"], [
        ["Discovery (Jan–Feb 2027)", "Interviews with 30 employers and 20 candidates; clickable prototype; pricing test", "<b>G0:</b> BRD signed; prototype SUS &ge; 80; pricing validated with &ge; 10 letters of intent"],
        ["MVP (GA Aug 2027)", "User, Organization, Admin; Talent Passport; Explainable Match; Response Guarantee; Hiring Room; WhatsApp; 6 languages", "<b>G1:</b> median time to first match &le; 2 min; parsing &ge; 90%; zero critical pentest findings; DPDP review passed; ghosting &lt; 10% in beta"],
        ["R2 (GA Jan 2028)", "Partner Exchange with escrow; Education with credentials and drives; Open-to-Offers; Copilot; ATS and HRIS sync; 12 languages", "<b>G2:</b> 100 partners and 50 institutions live; escrow partner certified; first external fairness audit passed"],
        ["R3 (GA Jul 2028)", "Shift and gig work; community recruiters; employer reviews; curriculum insights; first market outside India", "<b>G3:</b> ISO 27001 certified; NRR &ge; 100%; fraud rate &lt; 0.1%"],
    ], widths=[19, 43, 38])
)

# ---------------------------------------------------------------- 18 risks
RISKS = (
    P("The largest risks are marketplace cold start and trust failures; both have named mitigations and owners.", "lead")
    + T(["#", "Risk", "Severity", "Mitigation", "Owner"], [
        ["1", "Cold start: too few jobs or candidates in a city or role family", "High", "Launch in 4 metros and 3 job families; seed supply through campuses and partners; free SME tier", "Growth"],
        ["2", "Incumbent network effects and resume-database size", "High", "Compete on verified quality and the Response Guarantee, not volume; target underserved segments first", "CEO"],
        ["3", "AI bias, opacity or regulatory action", "High", "Human-in-the-loop, explanations, monthly fairness monitoring, independent audits before regulated markets", "Head of AI"],
        ["4", "Fake jobs and scams damage trust", "High", "Employer verification, risk scoring before publishing, payment-request detection, fast takedown", "Trust and Safety"],
        ["5", "Data breach", "High", "Encryption, least privilege, minimization, bug bounty, breach drills", "CISO"],
        ["6", "Scope creep across five roles", "High", "Strict release gates; MVP limited to three roles", "Head of Product"],
        ["7", "Employers ignore the Response Guarantee", "Medium", "Automatic closure with reason; public score; ranking penalty for low responders", "Product"],
        ["8", "Partners and employers bypass the platform after introduction", "Medium", "Escrow protection, ownership rule, contract terms, tools partners value", "Partnerships"],
        ["9", "Delays in DigiLocker, institution or vendor integrations", "Medium", "Multiple verification paths: assessments, employer attestation, document checks", "Engineering"],
        ["10", "AI inference costs exceed budget", "Medium", "Model routing, caching, small models for parsing; cost per user tracked (NFR-15)", "Engineering"],
        ["11", "Low-literacy users struggle to adopt", "Medium", "Voice-first, vernacular, WhatsApp flows; field testing in tier-2 cities", "Design"],
        ["12", "Regulatory change (DPDP phases, labour codes, AI rules)", "Medium", "Compliance owner, quarterly legal review, configurable consent and retention", "Legal"],
        ["13", "Brand conflict: other companies use similar “TalentIQ” names", "Medium", "Trademark search and clearance before public launch; reserve alternates", "CEO"],
    ], widths=[4, 30, 10, 42, 14], tag_cols=(2,))
)

# ---------------------------------------------------------------- 19 assumptions
ASSUMPTIONS = (
    P("These assumptions shape scope and estimates; if one proves false, the affected sections must be revisited.", "lead")
    + "<h2>Assumptions</h2>"
    + T(["ID", "Assumption"], [
        ["A-01", "India-first launch in Bengaluru, Hyderabad, Pune and Delhi NCR; first job families: technology, sales and customer operations."],
        ["A-02", "“Partner” covers both talent partners (agencies, freelance and referral recruiters) and service partners (assessment, verification, upskilling, payroll)."],
        ["A-03", "“Education” covers higher education, polytechnics, ITIs, bootcamps and training institutes; school-level career services come later."],
        ["A-04", "Hosting in Indian cloud regions; AI models used through APIs under contracts that forbid training on Talent-IQ data."],
        ["A-05", "Pricing hypotheses in section 12 hold within ±30% after discovery interviews."],
    ], widths=[9, 91], id_col=True)
    + "<h2>Dependencies</h2>"
    + UL([
        "DigiLocker requester and issuer onboarding approval.",
        "A payment aggregator or bank partner able to run escrow and partner payouts.",
        "WhatsApp Business Platform verification and DLT registration for SMS templates.",
        "Legal entity, GST registration, and trademark clearance for the brand name.",
        "Design-partner commitments: 20 employers, 10 agencies and 10 institutions before R2 build.",
    ])
    + "<h2>Constraints</h2>"
    + UL([
        "Budget, team size and target launch date are not yet set; the roadmap assumes a funded team from January 2027.",
        "Regulatory duties in section 14 are fixed constraints, not options.",
    ])
)

# ---------------------------------------------------------------- 20 open questions
OPEN_Q = (
    P("Nine decisions are needed from leadership; the first four block discovery.", "lead")
    + T(["#", "Question", "Recommendation", "Needed by"], [
        ["Q1", "Is Partner one role with two types, or two separate roles (Agency Partner, Service Partner)?", "One role, two types, shared workspace", "Jan 2027"],
        ["Q2", "Default model for SMEs: subscription or pay-per-hire?", "Free tier plus pay-per-hire; subscriptions from Growth tier", "Jan 2027"],
        ["Q3", "Confirm launch cities and job families", "As in A-01", "Jan 2027"],
        ["Q4", "Budget, team and target MVP date", "Funded team of about 25 by March 2027", "Jan 2027"],
        ["Q5", "Should the two-way reliability signal (BR-16) be visible to the other party?", "Yes, after legal and ethics review", "Mar 2027"],
        ["Q6", "Build or buy assessments and video interviewing?", "Buy through Partners at MVP; build core skill tests in R2", "Mar 2027"],
        ["Q7", "Should the optional candidate Pro plan exist at all?", "Yes, limited to coaching tools; never visibility", "Apr 2027"],
        ["Q8", "First market outside India for R3", "Gulf (UAE, Saudi Arabia) given Indian talent flows", "Jan 2028"],
        ["Q9", "Final brand name after trademark search", "Clear “Talent-IQ” or pick an alternate before public beta", "Apr 2027"],
    ], widths=[6, 42, 36, 16], id_col=True)
)

# ---------------------------------------------------------------- 21 glossary
GLOSSARY = T(["Term", "Meaning"], [
    ["Adverse impact ratio", "Selection rate of a group divided by that of the most-selected group; below 0.8 signals possible bias"],
    ["APAAR", "Automated Permanent Academic Account Registry, India's lifelong student ID linked to academic credits"],
    ["ATS / HRIS", "Applicant tracking system / human resources information system"],
    ["BGV", "Background verification of identity, education, employment and records"],
    ["Consent manager", "A registered entity under the DPDP Rules through which people give, manage and withdraw consent"],
    ["CTC / LPA", "Cost to company / lakhs per annum, the usual Indian salary units"],
    ["DigiLocker", "Government of India platform for issuing and verifying digital documents"],
    ["DPDP Act", "India's Digital Personal Data Protection Act, 2023, and its Rules"],
    ["DPIA", "Data protection impact assessment"],
    ["Escrow", "Funds held by a licensed third party until agreed conditions are met"],
    ["Ghost job", "A posting kept live with no real intent to hire"],
    ["Hiring Room", "Talent-IQ's collaborative workspace for one job's hiring team"],
    ["Mandate", "An organization's request to partners to fill a role on agreed fee terms"],
    ["Match Score", "0–100 fit between a candidate and a job, always shown with reasons and gaps"],
    ["NRR", "Net revenue retention: revenue this year from last year's customers ÷ their revenue last year"],
    ["Partner Score", "Composite of a partner's submission quality, joining rate, speed and disputes"],
    ["Placement Officer", "Staff member running campus placements (often called TPO in India)"],
    ["Responsiveness Score", "Share of an employer's applications updated within 7 days, rolling 90 days"],
    ["Response Guarantee", "Talent-IQ's promise that every application gets a status within 14 days"],
    ["Significant Data Fiduciary", "An organization the Indian government designates under the DPDP Act for extra duties such as audits and DPIAs"],
    ["Talent Passport", "A candidate's verified, portable profile of skills, credentials and work history"],
    ["Verifiable Credential", "A tamper-evident digital credential following the W3C standard"],
], widths=[24, 76])

# ---------------------------------------------------------------- appendix B traceability
TRACE = T(["Differentiator", "Requirements"], [
    ["Talent Passport", "USR-04, USR-05, USR-21, EDU-06, PLT-10, BR-09"],
    ["Zero-form onboarding", "USR-02, USR-03, PLT-04, PLT-05"],
    ["Explainable Match Score", "USR-06, ORG-06, PLT-03, BR-11"],
    ["Response Guarantee", "USR-10, ORG-12, BR-03"],
    ["Priority Apply", "USR-09, BR-08, ORG-23"],
    ["Open-to-Offers", "USR-11, BR-05"],
    ["Hiring Room", "ORG-10, ORG-11"],
    ["Partner Exchange", "ORG-22, PTR-03, PTR-04, PTR-07, BR-06, BR-07"],
    ["Campus-to-Career", "EDU-02, EDU-03, EDU-06, ORG-17"],
    ["Offer-to-Join Shield", "ORG-14, BR-16"],
    ["Salary Truth", "ORG-03, USR-14, BR-02"],
    ["Career Copilot", "USR-13, USR-15"],
], widths=[30, 70])

# ---------------------------------------------------------------- section list
SECTIONS = [
    {"id": "s1", "num": "1", "title": "Executive summary", "body": EXEC},
    {"id": "s2", "num": "2", "title": "Business context and problem", "body": R.CONTEXT_INTRO},
    {"id": "s2-1", "num": "2.1", "title": "Market context", "level": 2, "body": R.MARKET},
    {"id": "s2-2", "num": "2.2", "title": "Problems by role", "level": 2, "body": R.PROBLEMS},
    {"id": "s3", "num": "3", "title": "Competitive landscape", "body": R.COMP_INTRO},
    {"id": "s3-1", "num": "3.1", "title": "Indian platforms", "level": 2, "body": R.INDIA},
    {"id": "s3-2", "num": "3.2", "title": "Global and AI-native platforms", "level": 2, "body": R.GLOBAL},
    {"id": "s3-3", "num": "3.3", "title": "Gaps and the Talent-IQ answer", "level": 2, "body": R.GAPS},
    {"id": "s4", "num": "4", "title": "Vision, objectives and success metrics", "body": GOALS},
    {"id": "s5", "num": "5", "title": "Product concept and differentiators", "body": DIFF},
    {"id": "s5-1", "num": "5.1", "title": "Ecosystem at a glance", "level": 2, "body": ECOSYSTEM, "newpage": True},
    {"id": "s6", "num": "6", "title": "Stakeholders, roles and personas", "body": ROLES},
    {"id": "s6-1", "num": "6.1", "title": "Primary personas", "level": 2, "body": PERSONAS},
    {"id": "s6-2", "num": "6.2", "title": "Role and permission matrix", "level": 2, "body": RBAC},
    {"id": "s7", "num": "7", "title": "Scope", "body": SCOPE},
    {"id": "s8", "num": "8", "title": "Functional requirements", "body": FR_INTRO},
    {"id": "s8-1", "num": "8.1", "title": "User (candidate)", "level": 2, "body": FR_USR},
    {"id": "s8-2", "num": "8.2", "title": "Organization", "level": 2, "body": FR_ORG},
    {"id": "s8-3", "num": "8.3", "title": "Partner", "level": 2, "body": FR_PTR},
    {"id": "s8-4", "num": "8.4", "title": "Education", "level": 2, "body": FR_EDU},
    {"id": "s8-5", "num": "8.5", "title": "Admin", "level": 2, "body": FR_ADM},
    {"id": "s8-6", "num": "8.6", "title": "Shared platform capabilities", "level": 2, "body": FR_PLT},
    {"id": "s9", "num": "9", "title": "Key journeys", "body": JOURNEY},
    {"id": "s9-1", "num": "9.1", "title": "Candidate first session", "level": 2, "body": FIRST_SESSION},
    {"id": "s9-2", "num": "9.2", "title": "Campus drive", "level": 2, "body": CAMPUS_FLOW},
    {"id": "s9-3", "num": "9.3", "title": "Partner mandate to payout", "level": 2, "body": PARTNER_FLOW},
    {"id": "s10", "num": "10", "title": "Adoption and UX principles", "body": UX},
    {"id": "s11", "num": "11", "title": "Business rules", "body": BR},
    {"id": "s12", "num": "12", "title": "Revenue model", "body": R.REVENUE},
    {"id": "s13", "num": "13", "title": "Non-functional requirements", "body": NFR},
    {"id": "s14", "num": "14", "title": "Compliance, trust and responsible AI", "body": R.COMPLIANCE},
    {"id": "s15", "num": "15", "title": "Data and integrations", "body": DATA},
    {"id": "s15-1", "num": "15.1", "title": "Integrations", "level": 2, "body": INTEGRATIONS},
    {"id": "s16", "num": "16", "title": "Reporting and analytics", "body": REPORTING},
    {"id": "s17", "num": "17", "title": "Release roadmap and launch gates", "body": ROADMAP},
    {"id": "s18", "num": "18", "title": "Risks and mitigations", "body": RISKS},
    {"id": "s19", "num": "19", "title": "Assumptions, dependencies and constraints", "body": ASSUMPTIONS},
    {"id": "s20", "num": "20", "title": "Open questions and decisions", "body": OPEN_Q},
    {"id": "s21", "num": "21", "title": "Glossary", "body": GLOSSARY},
    {"id": "sa", "num": "Appendix A", "title": "Sources", "body": R.SOURCES},
    {"id": "sb", "num": "Appendix B", "title": "Requirement traceability", "body": TRACE},
]
