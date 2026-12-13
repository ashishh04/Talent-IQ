"""Section 3.2 Global and AI-native platforms, plus source lists for sections 3.1 and 3.2."""


def _t(headers, rows, widths):
    cg = "<colgroup>" + "".join(f'<col style="width:{w}%">' for w in widths) + "</colgroup>"
    th = "".join(f"<th>{h}</th>" for h in headers)
    body = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows)
    return f"<table>{cg}<thead><tr>{th}</tr></thead><tbody>{body}</tbody></table>"


def _s(n):
    return f'<span class="src">[{n}]</span>'


GLOBAL_ROWS = [
    ["<b>LinkedIn</b>",
     "“Hiring Assistant” agent runs intake, sourcing, applicant evaluation, voice or text prescreen and scheduling; the recruiter chooses its tasks " + _s("G1") + _s("G2") +
     "; workplace verification required for recruiter titles " + _s("G4") + "; partner-issued Verified Skills (Jan 2026) " + _s("G5"),
     "Recruiter Lite about $170 per seat per month, with no AI features; Hiring Assistant is a paid add-on (third-party reported) " + _s("G3"),
     "11,000 applications per minute, up 45% in a year " + _s("G6") + "; its CEO says it is harder to know who can do the job " + _s("G7")],
    ["<b>Indeed</b>",
     "Career Scout coach for seekers; Talent Scout agent for employers; Indeed Connect screening with licence verification (Jan 2026) " + _s("G8"),
     "Free posting; sponsored jobs by pay-per-click or pay-per-started-application auction; qualifying jobs cannot switch back " + _s("G9"),
     "Charges for started but unfinished applications; employer ID checks only in some countries " + _s("G10") + "; Glassdoor folded in with 1,300 layoffs " + _s("G11")],
    ["<b>Handshake</b>",
     "1,600+ universities; AI applicant ranking for employers; first-destination outcome surveys for career centres " + _s("G12"),
     "Employer Basic free; paid tiers by quote; AI-training-data unit reports about $1 billion gross revenue in 15 months " + _s("G13"),
     "Campus-only; growth now leans on AI-lab data work"],
    ["<b>Wellfound</b>",
     "Direct line to startup founders; salary and equity shown on listings; “Reach” AI outreach agents " + _s("G14"),
     "Free unlimited posting with ATS; Reach $0 / $135 / $199 per seat per month; Autopilot $500 per role per month plus 10% placement fee " + _s("G14"),
     "Startup and tech niche only"],
    ["<b>Mercor</b>",
     "20-minute AI interview builds the profile and matches candidates to work " + _s("G15"),
     "Hourly finder's fees; about $500 million ARR at a $10 billion valuation (Oct 2025) " + _s("G15"),
     "Revenue concentrated in a few AI labs"],
    ["<b>Paraform</b>",
     "Marketplace of independent recruiters plus AI agents; the platform runs intake, feedback and payments " + _s("G17"),
     "Employer pays about 20–25% of first-year pay on success; recruiter keeps 70% (claim); $100 million+ annualized revenue " + _s("G16"),
     "Bounty racing rewards speed over fit; several recruiters contact the same candidate (competitor critique) " + _s("G18")],
    ["<b>Eightfold AI</b>",
     "AI Interviewer in 22+ languages without facial, tone or biometric analysis " + _s("G19"),
     "Enterprise, not disclosed",
     "Jan 2026 class action alleges hidden candidate scores applicants cannot see or correct; the company denies it " + _s("G20")],
    ["<b>HireVue</b>",
     "Two-way voice AI interviewer scored on validated rubrics (Jun 2026) " + _s("G21"),
     "Enterprise, not public",
     "ACLU complaint (Mar 2025) over speech recognition failing a Deaf applicant " + _s("G22")],
    ["<b>Juicebox</b>",
     "Plain-English search over 800 million profiles; auto-outreach agents " + _s("G23"),
     "$99–$179 per seat per month billed yearly; agents $199 per month " + _s("G23"),
     "Sourcing only; built on public profiles"],
    ["<b>Greenhouse</b>",
     "Structured interview kits on every plan; “Real Talent” flags bots, mass applications and impersonation " + _s("G24") +
     "; reusable CLEAR identity check where failure goes to human review " + _s("G25"),
     "Quote only; fraud screening and identity check from the Plus tier",
     "Best trust features locked to higher tiers"],
    ["<b>Workday</b> (HiredScore, Paradox)",
     "AI matching and a conversational agent for frontline hiring",
     "Enterprise, not public",
     "Age-discrimination collective action certified May 2025 " + _s("G26") + "; chatbot vendor exposed 64 million application records through a “123456” password " + _s("G27")],
]

GLOBAL = (
    "<p class=\"lead\">Global leaders are racing to AI agents and identity verification, but they lock trust features "
    "behind enterprise tiers, price through opaque auctions, and face lawsuits over hidden scores and biased screening. "
    "Talent-IQ adopts the agents and the verification, and avoids the traps.</p>"
    + _t(["Platform", "What is distinctive", "Model and pricing", "Criticism or lesson"], GLOBAL_ROWS, [12, 38, 26, 24])
    + "<h3>Ideas Talent-IQ adopts</h3><ul>"
    "<li>A recruiter agent that never auto-rejects and works in Indian languages (LinkedIn Hiring Assistant) — ORG-08, PLT-05.</li>"
    "<li>Mandatory verification for every job poster and partner, not only in some countries or top tiers (LinkedIn, Greenhouse) — ORG-01, PTR-01.</li>"
    "<li>A reusable candidate identity check where failure means human review (Greenhouse with CLEAR) — USR-21.</li>"
    "<li>Skills verified by partners and institutions, not self-claimed (LinkedIn Verified Skills, Indeed licence checks) — USR-05, EDU-06.</li>"
    "<li>A public price ladder with a low-fee done-for-you tier (Wellfound) and a transparent recruiter split (Paraform) — section 12.</li>"
    "<li>Content-only, multilingual AI interviews with no face or tone analysis (Eightfold, HireVue) — RAI-03.</li>"
    "<li>Campus outcome reporting and AI ranking for employers (Handshake) — EDU-05, EDU-08.</li>"
    "</ul><h3>Traps Talent-IQ avoids</h3><ul>"
    "<li>Hidden scores: candidates always see their scores and data and can correct them (Eightfold lawsuit) — BR-11.</li>"
    "<li>Screening that harms protected groups: bias audits, accommodations and a human alternative (Workday and HireVue cases) — RAI-04, RAI-05.</li>"
    "<li>Weak vendor security: no default credentials, per-record authorization, vendor audits (Paradox breach) — NFR-05.</li>"
    "<li>Auction pricing with no opt-out, and charges for unfinished applications (Indeed) — section 12.</li>"
    "<li>Rewarding volume: rate limits and mass-application detection instead of bounty races (LinkedIn, Paraform critique) — ORG-23, BR-06.</li>"
    "</ul>"
)

GLOBAL_SOURCES = [
    ("G1", "LinkedIn — Hiring Assistant globally available", "https://news.linkedin.com/2025/hiring-assistant-globally-available"),
    ("G2", "LinkedIn — Hiring Assistant product page", "https://business.linkedin.com/hire/hiring-assistant"),
    ("G3", "TestGorilla — LinkedIn Recruiter pricing", "https://www.testgorilla.com/blog/linkedin-recruiter-pricing/"),
    ("G4", "Help Net Security — LinkedIn company and workplace verification", "https://www.helpnetsecurity.com/2025/09/04/linkedin-expands-company-verification-workplace-checks/"),
    ("G5", "LinkedIn — Verified skills", "https://news.linkedin.com/2026/Professional_Edge_Skills_Verified"),
    ("G6", "Semafor — Recruiters swamped with AI-generated applications", "https://www.semafor.com/article/06/24/2025/recruiters-swamped-with-ai-generated-job-applications"),
    ("G7", "Fortune — LinkedIn CEO on 30% more applications", "https://fortune.com/2026/09/30/linkedin-ceo-dan-shapero-says-job-seekers-sending-out-30-more-applications-pre-pandemic-harder-know-who-can-do-job/"),
    ("G8", "Indeed — Career Scout, Talent Scout, Indeed Connect", "https://www.indeed.com/news/releases/indeed-introduces-new-suite-of-hiring-products-career-scout-talent-scout-premium-sponsored-jobs-and-indeed-connect?co=US"),
    ("G9", "Indeed India — Pay per started application", "https://in.indeed.com/help/employers/articles/pay-per-started-application-ppsa-overview"),
    ("G10", "Indeed India — Verify suspicious employer communication", "https://in.indeed.com/help/job-seekers/articles/360040122511-how-to-verify-suspicious-employer-communication"),
    ("G11", "HR Dive — Glassdoor layoffs and Indeed integration", "https://www.hrdive.com/news/layoffs-glassdoor-indeed-ai-integration/752876/"),
    ("G12", "Handshake — Employer pricing", "https://joinhandshake.com/employers/self-service-pricing/"),
    ("G13", "Dealroom — Handshake AI to $1bn in 15 months", "https://dealroom.co/news/141103-refounding-handshake-zero-to-1bn-in-ai-data-in-15-months/"),
    ("G14", "Wellfound — Recruit pricing", "https://wellfound.com/recruit/pricing"),
    ("G15", "TechCrunch — How AI labs use Mercor", "https://techcrunch.com/2025/10/29/how-ai-labs-use-mercor-to-get-the-data-companies-wont-share/"),
    ("G16", "Paraform — $100M annualized revenue", "https://paraform.com/blog/100m-annualized-revenue"),
    ("G17", "Paraform — Recruiter marketplace vs agency", "https://www.paraform.com/insights/recruiter-marketplace-vs-recruiting-agency"),
    ("G18", "Dover — Paraform reviews and alternatives", "https://www.dover.com/blog/paraform-reviews-pricing-alternatives"),
    ("G19", "Eightfold — AI Interviewer launch", "https://eightfold.ai/company/press/press-releases/eightfold-ai-launches-ai-interviewer-to-deliver-faster-and-more-equitable-hiring/"),
    ("G20", "Fortune — Job seekers sue Eightfold", "https://fortune.com/2026/01/26/job-seekers-suing-ai-hiring-tool-eightfold-allegedly-compiling-secretive-reports/"),
    ("G21", "HireVue — AI Interviewer launch", "https://www.hirevue.com/press-release/hirevue-launches-ai-interviewer"),
    ("G22", "HR Dive — ACLU complaint on Intuit and HireVue", "https://www.hrdive.com/news/ai-intuit-hirevue-deaf-indigenous-employee-discrimination-aclu/743273/"),
    ("G23", "Juicebox — Pricing", "https://www.juicebox.ai/pricing"),
    ("G24", "Greenhouse — Introducing Real Talent", "https://www.greenhouse.com/blog/introducing-greenhouse-real-talent"),
    ("G25", "Greenhouse — CLEAR partnership", "https://www.greenhouse.com/newsroom/greenhouse-and-clear-announce-partnership-to-enable-candidate-verification"),
    ("G26", "Holland &amp; Knight — Mobley v. Workday collective action", "https://www.hklaw.com/en/insights/publications/2025/05/federal-court-allows-collective-action-lawsuit-over-alleged"),
    ("G27", "BleepingComputer — 64M job chatbot applications exposed", "https://www.bleepingcomputer.com/news/security/123456-password-exposed-chats-for-64-million-mcdonalds-job-chatbot-applications"),
]

INDIA_SOURCES = [
    ("I6", "YourStory — foundit AI relaunch", "https://yourstory.com/2023/11/foundit-recruitment-solution-future-hiring-ai"),
    ("I7", "Trustpilot — foundit.ai reviews", "https://www.trustpilot.com/review/foundit.ai"),
    ("I8", "Internshala blog — Posting jobs on Shine (pricing)", "https://internshala.com/blog/employer-how-to-post-job-on-shine-com/"),
    ("I9", "Trustpilot — Shine reviews", "https://www.trustpilot.com/review/shine.com"),
    ("I10", "iimjobs", "https://www.iimjobs.com/"),
    ("I11", "iimjobs — FAQ (Pro plan)", "https://iimjobs.com/faq"),
    ("I12", "CXOToday — Instahyre AI ATS", "https://cxotoday.com/media-coverage/hrtech-startup-instahyre-launches-ai-driven-ats-for-effortless-hiring/"),
    ("I13", "Flexiple — Instahyre review", "https://flexiple.com/reviews/instahyre"),
    ("I14", "Inc42 — Apna FY25 results", "https://inc42.com/buzz/apna-narrows-fy25-loss-to-inr-50-cr-even-as-revenue-dips"),
    ("I15", "Entrackr — Apna AI calling agent", "https://entrackr.com/news/apna-launches-ai-calling-agent-to-cut-hiring-time-by-half-9687691"),
    ("I16", "Business Today — Apna Safety", "https://www.businesstoday.in/technology/news/story/apnaco-launches-ai-powered-tool-apna-safety-to-curb-job-scams-in-india-during-festive-hiring-495735-2025-09-25"),
    ("I17", "Apna — Employer pricing", "https://employer.apna.co/pricing"),
    ("I18", "Trustpilot — Apna reviews", "https://www.trustpilot.com/review/apna.co"),
    ("I19", "CXOToday — WorkIndia job verification", "https://cxotoday.com/press-release/97-of-jobs-posted-on-the-workindia-platform-are-verified-as-genuine-employment-opportunities"),
    ("I20", "Entrackr — WorkIndia Series B", "https://entrackr.com/news/workindia-raises-rs-97-cr-in-series-b-led-by-aavishkaar-capital-10922965"),
    ("I21", "ConsumerComplaints — WorkIndia", "https://www.consumercomplaints.in/bycompany/workindia-a613617.html"),
    ("I22", "Internshala — About", "https://internshala.com/about_us"),
    ("I23", "Internshala — Employer posting costs", "https://internshala.com/blog/employer-job-posting-cost-comparison/"),
    ("I24", "Inc42 — Internshala financials", "https://inc42.com/company/internshala/"),
    ("I25", "Trustpilot — Internshala reviews", "https://ca.trustpilot.com/review/www.internshala.com"),
    ("I26", "YourStory — Unstop early-talent engine", "https://yourstory.com/2025/12/unstopai-is-building-indias-largest-early-talent-hiring-engine"),
    ("I27", "Tribune — Unstop seven AI agents", "https://www.tribuneindia.com/news/business/unstop-launches-seven-ai-agents-to-automate-end-to-end-enterprise-hiring/"),
    ("I28", "Unstop — Unstop Pro", "https://unstop.com/blog/upgrade-your-career-with-unstop-pro"),
    ("I29", "Superset", "https://joinsuperset.com/"),
    ("I30", "Superset — For universities", "https://joinsuperset.com/university.html"),
]
