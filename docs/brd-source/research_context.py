"""Sections 2 (context and problems), 3 intro, 3.3 gaps, 12 revenue, 14 compliance, and appendix A sources."""
from research_global import GLOBAL_SOURCES, INDIA_SOURCES


def _t(headers, rows, widths, id_col=False):
    cg = "<colgroup>" + "".join(f'<col style="width:{w}%">' for w in widths) + "</colgroup>"
    th = "".join(f"<th>{h}</th>" for h in headers)
    body = "".join(
        "<tr>" + "".join(f'<td{" class=\"id\"" if (id_col and i == 0) else ""}>{c}</td>' for i, c in enumerate(r)) + "</tr>"
        for r in rows)
    return f"<table>{cg}<thead><tr>{th}</tr></thead><tbody>{body}</tbody></table>"


def _s(*ns):
    return " ".join(f'<span class="src">[{n}]</span>' for n in ns)


# ---------------------------------------------------------------- executive summary: the problem
EXEC_PROBLEM = (
    "<p>Hiring is failing on trust and attention. In India, 93% of job seekers have met suspicious or fraudulent job "
    f"offers and 51% cannot tell a real recruiter from a scammer {_s('C3')}. Recruiters are flooded: applicants per job "
    f"have more than doubled since 2022, and recruiters blame AI-generated applications {_s('C8')}. Globally, 61% of "
    f"candidates were ghosted after an interview {_s('C1')}.</p>"
    "<p>Degrees are a weak filter: only 56.35% of Indian graduates are rated employable "
    f"{_s('C12')}. Incumbents earn from visibility and volume, which deepens all three problems.</p>"
)

# ---------------------------------------------------------------- 2 context
CONTEXT_INTRO = (
    "<p class=\"lead\">India adds more than 1.09 crore higher-education graduates a year to a job market where trust, "
    "recruiter attention and proof of skill are all scarce. National verification rails now exist at scale to fix this. "
    "The data below drives Talent-IQ's requirements.</p>"
    """<div class="kpis">
<div class="kpi"><div class="v">93%</div><div class="l">Indian job seekers who met suspicious or fake offers</div></div>
<div class="kpi"><div class="v">61%</div><div class="l">candidates ghosted after an interview (global)</div></div>
<div class="kpi"><div class="v">2×</div><div class="l">applicants per job in India since 2022</div></div>
<div class="kpi"><div class="v">72 cr</div><div class="l">DigiLocker users ready for verified credentials</div></div>
</div>"""
)

MARKET = (
    "<p class=\"lead\">The market is large, mobile, increasingly rural, and already wired for digital credentials; no "
    "credible open estimate of total online-recruitment spend exists, so Info Edge's recruitment billings serve as a proxy.</p>"
    + _t(["Indicator", "Figure", "Implication for Talent-IQ"], [
        ["Internet users", "958 million active, 548 million rural (Jan 2026) " + _s("C20"), "Mobile-first, low-bandwidth, vernacular design is mandatory"],
        ["Graduates", "1.09 crore pass out of higher education a year; 4.50 crore enrolled in 1,289 universities and 48,246 colleges " + _s("C13"), "Education role is a supply engine, not a side feature"],
        ["Employability", "56.35% of graduates rated employable, up from 54.81% " + _s("C12"), "Rank on verified skills; offer gap-closing paths"],
        ["Market proxy", "Info Edge FY26 recruitment billings ₹2,374 crore (+10%); Naukri holds about 115 million resumes, adding about 21,000 a day " + _s("C21"), "Do not compete on database size; compete on trust and outcomes"],
        ["Application volume", "Apna logged 9 crore+ applications (+29%) and 73 lakh AI interview sessions in 2025 " + _s("C9"), "AI screening is now expected by employers"],
        ["Verification rails", "DigiLocker 72.43 crore users " + _s("C17") + "; 26.35 crore verified APAAR student IDs " + _s("C18") + "; 2,600+ institutions on the Academic Bank of Credits " + _s("C19"), "Talent Passport can verify credentials at national scale from day one"],
        ["Skills-based hiring", "30% of Indian employers plan to drop degree requirements, against 19% globally " + _s("C15") + "; 85% of US and UK employers use skills-based hiring " + _s("C14"), "Skills ontology and assessments are core, not add-ons"],
        ["AI agents", "52% of talent leaders plan to add autonomous AI agents; 84% plan to use AI " + _s("C16"), "Ship agents, but with human decisions and explanations"],
        ["Gig work", "Gig workforce about 10 million, projected 23.5 million by 2030 " + _s("C30"), "Shift and gig hiring in R3, after a labour-code review"],
    ], [17, 50, 33])
)

PROBLEMS = (
    "<p class=\"lead\">Each role has a measurable pain that today's platforms leave unsolved; every pain maps to "
    "requirements in section 8.</p>"
    + _t(["Role", "Problem", "Evidence", "Talent-IQ response"], [
        ["User", "Scams and fake recruiters", "93% met suspicious offers; 51% cannot spot a fake recruiter; 46% of Gen Z victims lost money " + _s("C3") + "; 6,700+ Indians rescued from scam centres reached through fake job offers " + _s("C4") + "; 38 lakh+ cyber-fraud complaints, ₹36,448 crore lost, 2021–Feb 2025 (all fraud types) " + _s("C5"), "Verified posters only, payment-request detection, scam shield: ORG-01, ADM-03, USR-20, BR-01"],
        ["User", "Ghosting", "61% ghosted after an interview; about 1 in 10 after an offer; 18–22% of posted jobs are ghost jobs on one ATS " + _s("C1"), "Response Guarantee and job expiry: USR-10, ORG-12, BR-03, BR-04"],
        ["User", "Hard, impersonal process", "76% of Indian professionals say job hunting got harder; 77% say too many stages; 66% call it impersonal " + _s("C2"), "Zero-form onboarding and explained matches: USR-02, USR-03, USR-06"],
        ["User", "Distrust of AI", "Only 8% of candidates say AI makes hiring fairer; 87% want employers to disclose AI use " + _s("C6"), "AI disclosure and explanations: RAI-02, RAI-06"],
        ["Organization", "Flood of AI-written applications", "Applicants per job doubled since 2022; 74% of Indian recruiters struggle to find qualified talent " + _s("C8") + "; 90% of US employers think they rejected real candidates who looked fake " + _s("C7"), "Verified skills, Priority Apply, AI-application detection: USR-05, USR-09, ORG-23"],
        ["Organization", "Candidate deception", "91% of recruiters spotted deception; 18% of US hiring managers caught deepfakes; 41% of US seekers admit prompt injection " + _s("C6"), "Identity check and anti-fraud AI: USR-21, RAI-08"],
        ["Organization", "Offer dropouts", "50% of candidates accepted an offer then joined elsewhere " + _s("C10") + "; India's PM Internship Scheme: about 82,000 offers, about 8,700 joiners " + _s("C11"), "Offer-to-Join Shield and two-way commitment: ORG-14, BR-16"],
        ["Partner", "Excluded or racing", "A leading blue-collar platform bans consultancies " + _s("I21") + "; bounty marketplaces push several recruiters onto one candidate " + _s("G18"), "Partner Exchange with ownership and escrow: PTR-03, PTR-04, PTR-07, BR-06"],
        ["Education", "Low employability, data ends at graduation", "56.35% employability " + _s("C12") + "; campus tools stop at the placement cycle", "Readiness analytics and lifelong credentials: EDU-05, EDU-06, USR-15"],
        ["Admin", "Rising regulatory load", "DPDP Rules fully apply from 13 May 2027 " + _s("C23") + "; EU high-risk AI duties from 2 Dec 2027 " + _s("C33"), "Compliance by design: section 14"],
    ], [11, 17, 42, 30])
)

# ---------------------------------------------------------------- 3 intro and 3.3 gaps
COMP_INTRO = (
    "<p class=\"lead\">Competitors fall into three groups: Indian volume platforms, global networks and job boards, and "
    "AI-native tools. Each solves part of the problem; none solves trust, two-way accountability and the five-role "
    "network together.</p>"
    "<ul><li><b>Indian volume platforms</b> (Naukri, foundit, Shine, iimjobs, Instahyre, Cutshort, Apna, WorkIndia, Internshala, Unstop, Superset) win on "
    "reach and price but often charge candidates for visibility and carry low trust ratings.</li>"
    "<li><b>Global networks and boards</b> (LinkedIn, Indeed, Handshake, Wellfound) lead on AI agents and verification "
    "but reserve trust features for expensive tiers and price through auctions.</li>"
    "<li><b>AI-native and marketplace players</b> (Mercor, Paraform, Eightfold, HireVue, Juicebox, Greenhouse, Workday) "
    "prove the value of AI interviews, recruiter marketplaces and fraud detection, and show the legal risks of hidden or "
    "biased AI.</li></ul>"
)

GAPS = (
    "<p class=\"lead\">Ten gaps recur across the research. Talent-IQ's differentiators are built to close each one.</p>"
    + _t(["Gap in the market", "Evidence", "Talent-IQ answer", "Requirements"], [
        ["Trust is optional, partial or sold", "Paid “verified resume” add-ons " + _s("I9") + "; checked profiles only in premium tiers " + _s("N4") + "; fraud handled by an advice page and one email address " + _s("N11") + "; employer ID checks only in some countries " + _s("G10") + "; 93% scam exposure " + _s("C3"), "Every employer, partner and institution verified; candidates never pay", "ORG-01, PTR-01, EDU-01, BR-01"],
        ["Candidates pay for visibility", "Naukri Pro sells a recruiter-search profile boost " + _s("N1") + "; jobseeker services billed ₹176 crore in FY26 " + _s("C21") + "; other Pro plans sell starred applications " + _s("I11"), "Visibility never for sale; optional Pro covers coaching only", "BR-01, Q7"],
        ["Silence has no cost", "61% ghosted; ghost jobs 18–22% of postings " + _s("C1"), "Response Guarantee, Responsiveness Score, 30-day job expiry", "BR-03, BR-04, ORG-12"],
        ["Volume beats signal", "11,000 applications per minute " + _s("G6") + "; applicants per job doubled " + _s("C8"), "Priority Apply, verified skills, mass-application detection", "USR-09, USR-05, ORG-23"],
        ["AI is hidden", "Hidden-score class action " + _s("G20") + "; 8% think AI is fair " + _s("C6"), "Explainable Match Score visible to the candidate; human decides", "USR-06, BR-11, RAI-02"],
        ["Agencies are banned, ignored or exploited", "Consultancy bans " + _s("I21") + "; at the market leader agencies are just another database buyer " + _s("C21") + "; bounty racing " + _s("G18"), "Partner Exchange: ownership rule, single contact, escrow, 7-day payouts", "PTR-03, PTR-04, PTR-07, BR-06"],
        ["Campus data dies at graduation", "Campus products serve students but not placement cells " + _s("N6", "N7") + ", or run only the placement cycle " + _s("I30"), "Placement-cell console plus institution-issued credentials in a lifelong Talent Passport", "EDU-03, EDU-06, USR-04"],
        ["Spam after applying", "Candidates report floods of unsolicited recruiter calls after applying " + _s("N9"), "Masked contact details and consent before any contact", "BR-05, PLT-06"],
        ["Voice and vernacular only for blue-collar", "Regional-language AI calling exists in blue-collar apps " + _s("I15") + " while professional platforms stay English-first", "Voice and 12 languages across every segment and role", "USR-03, PLT-05, PLT-14"],
        ["Offer dropouts unmanaged", "50% reneging " + _s("C10"), "Joining-risk prediction, pre-boarding, backups, two-way commitment", "ORG-14, BR-16"],
    ], [18, 34, 31, 17])
)

# ---------------------------------------------------------------- 12 revenue
REVENUE = (
    "<p class=\"lead\">Organizations and partners pay for outcomes; candidates never pay to be seen. All prices are "
    "published, none is set by auction, and charges apply only to completed applications, hires or services delivered. "
    "Prices below are hypotheses to validate in discovery.</p>"
    "<h3>Market price benchmarks</h3>"
    + _t(["Platform", "Public price point"], [
        ["Naukri (employers)", "SMB packs ₹3,500 (2 jobs, 60 CV views, 30 days) to ₹6,000 (5 jobs, 150 views, 60 days); Resdex quoted " + _s("N3")],
        ["Naukri (candidates)", "Naukri Pro ₹999 for 1 month, ₹1,999 for 3 months, ₹2,999 for 6 months " + _s("N2")],
        ["Cutshort (employers)", "₹30,000 a month for unlimited posts and seats; assisted sourcing 8.33% of CTC on hire " + _s("N14")],
        ["Indian agencies", "Typically 8.33% of CTC, 10–12% for niche roles (competitor blog) " + _s("N12")],
        ["Apna (employers)", "₹1,949 for 3 job credits (30 days) to ₹7,099 for 13 (180 days); pay-per-hire revenue booked after the retention period " + _s("I17", "I14")],
        ["Shine (recruiters)", "₹4,999 for 100 profile views and 3 jobs (30 days) to ₹22,999 for 2,300 views and 45 jobs (90 days) " + _s("I8")],
        ["Internshala (employers)", "₹2,999 per listing; free plan available " + _s("I23")],
        ["LinkedIn Recruiter Lite", "About $170 per seat per month, without AI features (third-party reported) " + _s("G3")],
        ["Indeed", "Pay-per-click or pay-per-started-application by auction " + _s("G9")],
        ["Wellfound", "Free posting; AI seats $135–$199 per month; done-for-you $500 per role per month plus 10% placement fee " + _s("G14")],
        ["Paraform", "About 20–25% of first-year pay on success; recruiter keeps 70% (claim) " + _s("G16", "G17")],
        ["Candidate plans", "iimjobs Pro ₹2,000 for 6 months " + _s("I11") + "; Unstop Pro ₹10,999 per year list price " + _s("I28")],
    ], [24, 76])
    + "<h3>Talent-IQ revenue streams</h3>"
    + _t(["Stream", "Payer", "What is included", "Pricing hypothesis"], [
        ["Free", "Organization", "2 active jobs, AI shortlist of top 10, Response Guarantee tools, 1 seat", "₹0"],
        ["Starter", "Organization", "5 active jobs, 2 seats, AI screening chat, scheduling", "₹2,999 per month"],
        ["Growth", "Organization", "25 active jobs, 5 seats, Hiring Room, assessment credits, analytics, campus hiring", "₹14,999 per month"],
        ["Enterprise", "Organization", "Unlimited jobs, SSO, ATS and HRIS sync, API, AI-governance reports, dedicated success manager", "Annual contract, quoted"],
        ["Pay-per-hire", "Organization", "No subscription; pay only when a hire completes 30 days", "4% of first-year CTC for professional roles; ₹2,500 flat for volume roles"],
        ["Partner Exchange", "Partner (from the agency fee)", "Mandates, ownership protection, escrow, payouts", "Partner keeps 85% of the fee; platform 15%"],
        ["Service marketplace", "Service partner", "Assessments, background verification, upskilling ordered in-flow", "10–20% commission per order"],
        ["Education premium", "Institution", "Advanced analytics, accreditation exports, pooled drives (core features free)", "₹50,000–₹2,00,000 per year by student count"],
        ["Candidate Pro (optional)", "User", "Unlimited mock interviews and coaching; never visibility or ranking", "₹149 per month or ₹999 per year"],
        ["Employer branding", "Organization", "Promoted brand page, always labelled “Sponsored”", "Per thousand impressions"],
    ], [17, 15, 40, 28])
    + "<p class=\"small\">Pay-per-hire at 4% of CTC sits at half the usual 8.33% agency or assisted-sourcing fee " + _s("N12", "N14") +
      ". Partner split of 85% is set above the 70% a leading recruiter marketplace advertises " + _s("G17") +
      ", to win agency supply. All hypotheses are tested in Discovery (gate G0, section 17).</p>"
)

# ---------------------------------------------------------------- 14 compliance
COMPLIANCE = (
    "<p class=\"lead\">India's DPDP Rules fully apply from 13 May 2027, three months before MVP launch, so Talent-IQ "
    "launches compliant. AI is built to the EU high-risk standard from day one, because recruitment AI is regulated "
    "in every market Talent-IQ may enter.</p>"
    "<h2 style=\"margin-top:10pt\">Regulatory obligations</h2>"
    + _t(["ID", "Obligation", "What it requires", "Talent-IQ requirement", "Applies from"], [
        ["CMP-01", "DPDP Act 2023 and Rules 2025 (India)", "Itemized notice and consent; rights requests answered within 90 days; processing logs kept &ge; 1 year; security safeguards; penalties up to ₹250 crore " + _s("C22", "C23"), "Consent ledger (PLT-12), itemized notices, rights portal (ADM-12), logs 3 years", "13 May 2027"],
        ["CMP-02", "DPDP breach notification", "Inform affected users without delay; detailed report to the Data Protection Board within 72 hours " + _s("C24"), "Breach runbook, quarterly drills, pre-approved notice templates", "13 May 2027"],
        ["CMP-03", "DPDP consent managers", "Users may manage consent through registered consent managers " + _s("C23", "C27"), "Consent-manager integration", "R2"],
        ["CMP-04", "DPDP children's data", "Anyone under 18 is a child; verifiable parental consent, for example through a DigiLocker token; the education exemption does not cover hiring platforms " + _s("C43", "C25", "C26"), "Age gate, guardian consent, no tracking or targeted ads (EDU-10, BR-14)", "13 May 2027"],
        ["CMP-05", "DPDP Significant Data Fiduciary duties", "If designated: periodic DPIA and audit; check that algorithmic software does not risk users' rights " + _s("C23"), "Fairness monitoring (ADM-06) and annual DPIA from MVP", "On designation"],
        ["CMP-06", "Aadhaar (India)", "Private Aadhaar authentication needs ministry application, UIDAI review and MeitY approval " + _s("C28") + "; consent-based offline verification is available " + _s("C29"), "Use DigiLocker or offline verification; never store Aadhaar numbers (USR-21)", "MVP"],
        ["CMP-07", "Labour codes (India)", "In force from 21 Nov 2025; gig and platform work defined " + _s("C30") + "; aggregators onboard to eShram by API and share worker data " + _s("C31"), "Legal opinion on aggregator status before shift and gig hiring", "Before R3"],
        ["CMP-08", "EU AI Act", "Recruitment AI is high-risk " + _s("C32") + "; duties apply from 2 Dec 2027 " + _s("C33") + "; workplace emotion recognition banned " + _s("C34") + "; deployers keep logs &ge; 6 months with human oversight " + _s("C35") + "; fines up to €15 million or 3% " + _s("C36"), "Design to high-risk standard; conformity assessment before any EU launch", "2 Dec 2027"],
        ["CMP-09", "NYC Local Law 144", "Annual independent bias audit, published summary, candidate notice 10 business days before use " + _s("C37"), "Audit and notice switch for NYC candidates", "If serving NYC"],
        ["CMP-10", "Colorado ADMT Act", "Notice; explanation within 30 days of an adverse outcome; human review on request; records for 3 years (enforcement currently stayed by court) " + _s("C38", "C39"), "Explanation and human-review workflow (BR-11)", "1 Jan 2027"],
        ["CMP-11", "Illinois", "Notice, explanation and consent before AI video interviews " + _s("C40") + "; discriminatory AI and zip-code proxies banned " + _s("C41"), "Consent step for AI video; no location proxies in models", "If serving Illinois"],
        ["CMP-12", "GDPR Article 22", "Right not to be subject to solely automated decisions; human intervention and contest " + _s("C42"), "No solely automated rejection (BR-11)", "If serving the EU"],
    ], [9, 15, 36, 26, 14], id_col=True)
    + "<h2>Responsible-AI controls</h2>"
    + _t(["ID", "Control", "Driven by"], [
        ["RAI-01", "No candidate is rejected solely by AI; a person makes every adverse decision, except recruiter-defined objective knock-outs", "GDPR Art. 22, Colorado, EU AI Act (CMP-08, 10, 12)"],
        ["RAI-02", "Every score shows its reasons; candidates can see their data and scores and correct them", "Colorado explanation duty; hidden-score lawsuit " + _s("G20")],
        ["RAI-03", "No facial, emotion, tone, accent or biometric analysis in interviews; content-only scoring on validated rubrics", "EU AI Act Art. 5 " + _s("C34") + "; industry practice " + _s("G19")],
        ["RAI-04", "Monthly bias monitoring and an annual independent audit with impact ratios by sex and other measurable groups; caste, religion, region and location proxies excluded from models", "NYC LL144, Illinois HB 3773, DPDP Rule 13"],
        ["RAI-05", "Accessibility accommodations and a human alternative for every AI assessment or interview", "Accessibility complaint " + _s("G22")],
        ["RAI-06", "Clear AI disclosure before use, in the candidate's language", "87% of candidates want disclosure " + _s("C6") + "; NYC notice rule"],
        ["RAI-07", "Decision and model logs kept 3 years", "Colorado 3 years; DPDP &ge; 1 year; EU &ge; 6 months"],
        ["RAI-08", "Anti-fraud AI: liveness and deepfake checks, prompt-injection sanitizing of resumes, application rate limits", "Deception data " + _s("C6")],
        ["RAI-09", "Jurisdiction rules engine switches obligations by candidate and employer location", "CMP-08 to CMP-12"],
    ], [9, 61, 30], id_col=True)
    + "<h2>Trust and safety</h2><ul>"
    "<li>Every employer, partner and institution is verified before publishing; recruiter identity shown on every job, the "
    "top trust signal for Indian job seekers " + _s("C3") + ".</li>"
    "<li>Scam scoring before publishing; real-time detection of payment requests; takedown within 4 hours of a confirmed report (ADM-03).</li>"
    "<li>Commercial SMS through DLT-registered templates and WhatsApp messages only with opt-in consent.</li>"
    "<li>Quarterly public transparency report: jobs blocked, accounts suspended, median response times, fairness metrics.</li></ul>"
)

# ---------------------------------------------------------------- appendix A sources
CONTEXT_SOURCES = [
    ("C1", "Greenhouse via PR Newswire — Ghosting, ghost jobs and scams survey (Dec 2024)", "https://prnewswire.com/news-releases/anxious-yet-undeterred-48-of-us-workers-surveyed-say-they-are-on-the-job-hunt-despite-hurdles-like-phantom-jobs-ghosting-bias-and-ai-bot-vs-bot-market-302327722.html"),
    ("C2", "Careers360 — LinkedIn India job-seeker survey (Jan 2026)", "https://news.careers360.com/ai-reshapes-hiring-84-indian-professionals-feel-unprepared-in-2026-top-hiring-job-roles-linkedin-survey"),
    ("C3", "Business Today — Indeed India fake job offers survey (Jul 2026)", "https://www.businesstoday.in/jobs/story/more-than-9-in-10-job-seekers-encounter-fake-job-offers-542006-2026-07-09"),
    ("C4", "The Pioneer — 6,700 Indians rescued from fake job scams", "https://www.dailypioneer.com/2025/india/over-6700-indians-rescued-from-se-asia-fake-job-scams-govt.html"),
    ("C5", "Scroll — 38 lakh cyber-fraud complaints since 2021", "https://scroll.in/latest/1080247/over-38-lakh-cyber-fraud-complaints-since-2021-most-from-up-maharashtra-centre"),
    ("C6", "Greenhouse — AI in Hiring trust report (Nov 2025)", "https://www.greenhouse.com/uk/newsroom/an-ai-trust-crisis-70-of-hiring-managers-trust-ai-to-make-faster-and-better-hiring-decisions-only-8-of-job-seekers-call-it-fair"),
    ("C7", "Greenhouse — Employers turned away real candidates (Nov 2026)", "https://www.greenhouse.com/newsroom/nine-in-ten-employers-believe-theyve-turned-away-real-candidates-as-ai-floods-job-applications"),
    ("C8", "Storyboard18 — AI-generated applications in India (Feb 2026)", "https://www.storyboard18.com/digital/ai-generated-job-applications-add-to-hiring-challenges-in-india-report-88724.htm"),
    ("C9", "Storyboard18 — Apna India at Work 2025", "https://storyboard18.com/digital/indias-hiring-market-embraces-ai-logs-73-lakh-ai-interviews-and-9-crore-job-applications-in-2025-86328.html"),
    ("C10", "SHRM — Half of candidates renege on accepted offers (Gartner)", "https://www.shrm.org/topics-tools/news/talent-acquisition/survey-finds-half-candidates-accepted-job-offer-reneging"),
    ("C11", "Outlook Business — PM Internship Scheme joiners", "https://www.outlookbusiness.com/ampstories/news/less-than-9000-join-under-govt-internship-scheme-despite-153-lakh-offers-heres-what-led-to-it"),
    ("C12", "Careers360 — India Skills Report 2026", "https://news.careers360.com/india-skills-report-2026-employability-56-35-pc-ai-tools-digital-gig-economy-workforce-global-talent-hub"),
    ("C13", "PIB — Higher education backgrounder (Aug 2026)", "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/aug/doc_9738_20260830_10073001.pdf"),
    ("C14", "TestGorilla — State of skills-based hiring 2025", "https://www.testgorilla.com/skills-based-hiring/state-of-skills-based-hiring-2025/"),
    ("C15", "Tribune — WEF: 30% of Indian employers dropping degree requirements", "https://www.tribuneindia.com/news/business/dropping-degree-requirements-30-of-indian-employers-looking-to-shift-to-skills-based-hiring-wef"),
    ("C16", "Korn Ferry — Talent acquisition trends 2026", "https://www.kornferry.com/insights/featured-topics/talent-recruitment-articles/ai-in-recruitment-trends"),
    ("C17", "Free Press Journal — DigiLocker 72.43 crore users", "https://www.freepressjournal.in/business/digilocker-crosses-7243-crore-users-umang-records-1166-crore-registrations-govt-informs-rajya-sabha"),
    ("C18", "Telangana Today — 26.35 crore verified APAAR IDs", "https://telanganatoday.com/26-35-crore-verified-apaar-ids-generated-across-india"),
    ("C19", "Careers360 — APAAR, ABC and DigiLocker institutions", "https://news.careers360.com/education-ministry-more-than-6-crore-apaar-ids-generated-so-far-2600-institutions-rajya-sabha-data-abc-scheme-ncrf-ugc-digilocker"),
    ("C20", "Business Today — IAMAI–Kantar internet users (Jan 2026)", "https://www.businesstoday.in/technology/news/story/indias-internet-user-base-tops-950-million-as-rural-growth-ai-drive-adoption-513353-2026-01-29"),
    ("C21", "Info Edge — FY26 investor call transcript (May 2026)", "https://www.infoedge.in/pdfs/financial_pdfs/f_Earnings/investor-concall-transcript-28May2026.pdf"),
    ("C22", "PIB — DPDP Rules 2025 backgrounder", "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf"),
    ("C23", "Bar &amp; Bench — MeitY notifies final DPDP Rules 2025", "https://www.barandbench.com/amp/story/law-firms/view-point/meity-notifies-final-digital-personal-data-protection-rules-2025"),
    ("C24", "DPDP Rules — Rule 7 breach notification (unofficial text)", "https://dpdpa.com/dpdparules/rule7.html"),
    ("C25", "DPDP Rules — Rule 10 children's data (unofficial text)", "https://dpdpa.com/dpdparules/rule10.html"),
    ("C26", "DPDP Rules — Fourth Schedule exemptions (unofficial text)", "https://www.dpdpa.com/schedule/schedule4.html"),
    ("C27", "Storyboard18 — DPDP consent manager eligibility", "https://www.storyboard18.com/digital/breaking-dpdp-final-rules-out-consent-managers-face-tight-eligibility-e-commerce-social-platforms-get-3-year-data-limitbreaking-dpdp-final-rules-out-consent-managers-face-tight-eligibility-e-comm-84204.htm"),
    ("C28", "UIDAI — Aadhaar authentication for good governance", "https://uidai.gov.in/images/Press_Release-Aadhaar_Authentication_Good_Governace.pdf"),
    ("C29", "News On AIR — 300 entities onboarded for Aadhaar offline verification", "https://newsonair.gov.in/uidai-onboards-300-entities-for-aadhaar-offline-verification/"),
    ("C30", "Al Jazeera — India implements labour codes", "https://www.aljazeera.com/economy/2025/11/21/india-implements-sweeping-labour-reforms-despite-union-opposition"),
    ("C31", "DLA Piper — Aggregator onboarding to eShram", "https://knowledge.dlapiper.com/dlapiperknowledge/globalemploymentlatestdevelopments/2026/india-mandates-aggregator-onboarding-to-eshram-portal-to-expand-social-security-coverage"),
    ("C32", "EU AI Act — Annex III high-risk systems", "https://artificialintelligenceact.eu/annex/3/"),
    ("C33", "Future of Privacy Forum — AI Act timeline under the AI Omnibus", "https://fpf.org/blog/the-ai-act-implementation-timeline-what-changes-under-the-ai-omnibus"),
    ("C34", "EU AI Act — Article 5 prohibited practices", "https://artificialintelligenceact.eu/article/5/"),
    ("C35", "EU AI Act — Article 26 deployer obligations", "https://artificialintelligenceact.eu/article/26/"),
    ("C36", "EU AI Act — Article 99 penalties", "https://artificialintelligenceact.eu/article/99/"),
    ("C37", "NYC DCWP — Automated employment decision tools FAQ", "https://www.nyc.gov/assets/dca/downloads/pdf/about/DCWP-AEDT-FAQ.pdf"),
    ("C38", "Greenberg Traurig — Colorado repeals and replaces its AI Act", "https://www.gtlaw.com/en/insights/2026/5/colorado-repeals-and-replaces-the-colorado-ai-act"),
    ("C39", "PPC Land — Court blocks Colorado AI law enforcement", "https://ppc.land/court-blocks-colorado-ai-law-enforcement-until-14-days-after-xai-ruling/"),
    ("C40", "FindLaw — Illinois AI Video Interview Act", "https://codes.findlaw.com/il/chapter-820-employment/il-st-sect-820-42-5/"),
    ("C41", "Morgan Lewis — Illinois law on AI in the workplace", "https://www.morganlewis.com/de/pubs/2024/09/illinois-passes-new-law-to-address-ai-in-the-workplace"),
    ("C42", "GDPR — Article 22", "https://gdpr-info.eu/art-22-gdpr/"),
    ("C43", "DPDP Act — Section 2 definitions (unofficial text)", "https://dpdpa.com/dpdpa2023/chapter-1/section2.html"),
]


def _src_table(rows):
    out = "".join(
        f'<tr><td class="id">{i}</td><td><a href="{u}">{t}</a><br><span class="src" style="word-break:break-all">{u}</span></td></tr>'
        for i, t, u in rows)
    return ('<table><colgroup><col style="width:8%"><col style="width:92%"></colgroup>'
            f"<thead><tr><th>Ref</th><th>Source</th></tr></thead><tbody>{out}</tbody></table>")


def sources(india_extra=()):
    return (
        "<p class=\"lead\">All sources were opened and read in December 2026. Company figures are the companies' own "
        "claims; review-site ratings reflect small, self-selected samples.</p>"
        "<h3>Market, problems and regulation</h3>" + _src_table(CONTEXT_SOURCES)
        + "<h3>Indian platforms</h3>" + _src_table(list(india_extra) + INDIA_SOURCES)
        + "<h3>Global and AI-native platforms</h3>" + _src_table(GLOBAL_SOURCES)
    )
