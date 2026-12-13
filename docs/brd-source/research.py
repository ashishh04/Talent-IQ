"""Research-backed sections of the Talent-IQ BRD (competitive, market, regulatory).

Every figure here was taken from a page opened during research in Dec 2026; sources are listed in SOURCES.
Company-reported figures are labelled as claims.
"""


def _t(headers, rows, widths):
    cg = "<colgroup>" + "".join(f'<col style="width:{w}%">' for w in widths) + "</colgroup>"
    th = "".join(f"<th>{h}</th>" for h in headers)
    body = "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows)
    return f"<table>{cg}<thead><tr>{th}</tr></thead><tbody>{body}</tbody></table>"


def _s(*ns):
    """Inline source reference(s)."""
    return " ".join(f'<span class="src">[{n}]</span>' for n in ns)


_P = "<p>Pending research.</p>"
EXEC_PROBLEM = CONTEXT_INTRO = MARKET = PROBLEMS = COMP_INTRO = GLOBAL = GAPS = _P
REVENUE = COMPLIANCE = SOURCES = _P

# ---------------------------------------------------------------- 3.1 Indian platforms
NAUKRI_ROW = ["<b>Naukri</b> (Info Edge)",
              "White-collar, all sectors; market leader. JobHai (blue-collar), hirist and iimjobs in the same group " + _s("C21"),
              "About 115 million resumes, adding about 21,000 a day " + _s("C21") + "; Resdex database with 20+ filters " + _s("N3") +
              "; AI-Rex agentic sourcing, 1,000+ clients by May 2026 " + _s("C21", "N5") +
              "; “Naukri Checked Profiles” only in premium hiring " + _s("N4") + "; Naukri Campus, 4.5 million+ student profiles " + _s("N7"),
              "SMB packs ₹3,500 (2 jobs, 60 CV views, 30 days) to ₹6,000 (5 jobs, 150 views, 60 days); Resdex custom-priced " + _s("N3") +
              ". Candidate Naukri Pro ₹999 a month to ₹2,999 for 6 months, with a recruiter-search “profile boost” " + _s("N1", "N2") +
              "; jobseeker services billed ₹176 crore in FY26 " + _s("C21"),
              "Trustpilot 1.6/5 (202 reviews): paid plans with no interview calls, upsell calls, refunds denied " + _s("N8") +
              "; spam calls after applying " + _s("N9") + "; scammers reuse portal data, one victim lost ₹11.28 lakh " + _s("N10") +
              "; Resdex prices up 15–25% a year (competitor survey) " + _s("N12")]

CUTSHORT_ROW = ["<b>Cutshort</b>", "Tech roles at startups and GCCs; 3.5 million+ professionals (claim) " + _s("N13"),
                "AI matching; companies invite candidates; API and MCP access for AI sourcing agents " + _s("N13", "N14"),
                "Unlimited plan ₹30,000 a month or ₹2.99 lakh a year; assisted sourcing 8.33% of CTC on hire " + _s("N14"),
                "Few reviews (7); claims of fake jobs and ghosting " + _s("N15")]

NAUKRI_SOURCES = [
    ("N1", "Naukri — Naukri 360 Pro", "https://www.naukri.com/naukri360-pro"),
    ("N2", "Tribune — Naukri AI resume maker and Pro pricing", "https://www.tribuneindia.com/news/business/naukri-launches-ai-powered-resume-maker-to-help-job-seekers-build-professional-recruiter-ready-cvs-effortlessly"),
    ("N3", "Naukri — Resume database and job posting packages", "https://www.naukri.com/recruit/buy-resume-database-access-packages"),
    ("N4", "Naukri — PremiumX", "https://www.naukri.com/recruit/premiumX"),
    ("N5", "YourStory — Naukri launches AI recruitment platform (AI-Rex)", "https://yourstory.com/2026/07/naukri-launches-ai-recruitment-platform-india"),
    ("N6", "CXOToday — Naukri Campus launch", "https://cxotoday.com/press-release/naukri-com-launches-naukri-campus-a-career-platform-exclusively-for-college-students/"),
    ("N7", "Tribune — Naukri Campus CareerVerse", "https://www.tribuneindia.com/news/business/naukri-campus-launches-careerverse-indias-largest-virtual-career-fair-for-college-students/"),
    ("N8", "Trustpilot — Naukri reviews", "https://www.trustpilot.com/review/naukri.com"),
    ("N9", "Business Today — Job seeker on spam after applying", "https://www.businesstoday.in/latest/trends/story/linkedin-naukri-nothing-short-of-horror-frustrated-job-seeker-on-how-job-platforms-in-2025-are-sucking-soul-460167-2025-01-09"),
    ("N10", "Free Press Journal — ₹11.28 lakh fake job scam", "https://www.freepressjournal.in/amp/mumbai/mumbai-woman-loses-1128-lakh-to-fake-job-offer-scam-after-uploading-biodata-on-job-portals"),
    ("N11", "Naukri — Fake job trends advisory", "https://company.naukri.com/landing-page/fakejobtrend/new/index.html"),
    ("N12", "Cutshort — Naukri Resdex, LinkedIn and agency pricing in India", "https://cutshort.io/blog/hiring/naukri-resdex-linkedin-and-recruitment-agency-pricing-and-trends-in-india"),
    ("N13", "Cutshort — Naukri alternatives", "https://cutshort.io/naukri-alternatives"),
    ("N14", "Cutshort — Pricing", "https://cutshort.io/pricing"),
    ("N15", "Trustpilot — Cutshort reviews", "https://www.trustpilot.com/review/cutshort.io"),
]

INDIA_ROWS = [
    NAUKRI_ROW,
    ["<b>foundit</b> (ex-Monster, Quess)", "Mid and senior roles; India, South-East Asia, Middle East",
     "AI relaunch Nov 2023: “Magic Search” with 35+ filters, “super profiles”, job-switch likelihood insights, GenAI job descriptions and outreach " + _s("I6"),
     "Consumption-based recruiter pricing; about 7,000 customers in 2023 (claim) " + _s("I6"),
     "Trustpilot 1.5/5 (31 reviews): paid career services not delivered, refunds refused, sales calls, expired jobs open to apply " + _s("I7")],
    ["<b>Shine</b> (HT Media)", "Mass-market professionals",
     "Recruiter KYC (GST, PAN, registration) before go-live; AI keyword search, two-way “Smart Match”, IVR screening " + _s("I8"),
     "Recruiter packs ₹4,999 (100 profile views, 3 jobs, 30 days) to ₹22,999 (2,300 views, 45 jobs, 90 days) " + _s("I8"),
     "Trustpilot 1.4/5 from 1,310 reviews, 71% one-star: paid “verified resume” and verification add-ons, upsell calls, no refunds " + _s("I9")],
    ["<b>iimjobs, hirist</b> (Info Edge)", "MBA and management; IT",
     "Recruiter chat and application tracking " + _s("I10"),
     "iimjobs jobseeker Pro ₹2,000 for 6 months: applicant comparison, starred applications, no interview guarantee " + _s("I11"),
     "Pay-for-visibility model for candidates"],
    ["<b>Instahyre</b>", "Tech and corporate roles",
     "AI matching (InstaMatch); AI ATS (2023) with “Magic Scheduling”, claimed 3.5× fewer no-shows " + _s("I12"),
     "Free job posting; credit packs for profile access; unused credits expire " + _s("I13"),
     "No public complaint data found; ranking logic not disclosed"],
    CUTSHORT_ROW,
    ["<b>Apna</b>", "Blue- and grey-collar, freshers; 5.9 crore jobseekers and 7 lakh employers (claims) " + _s("I14"),
     "AI Calling Agent (Aug 2025) interviews in Hindi, English and regional languages, 10,000 calls in parallel " + _s("I15") +
     "; Apna Safety (Sep 2025) verifies companies by GST, PAN, CIN and recruiters by Aadhaar " + _s("I16"),
     "Employer job credits ₹1,949 (3 jobs, 30 days) to ₹7,099 (13 jobs, 180 days) " + _s("I17") +
     "; FY25 revenue ₹122 crore, loss ₹50.1 crore " + _s("I14"),
     "Trustpilot 1.3/5 (46 reviews): paid with no hires, refunds refused, irrelevant candidates " + _s("I18")],
    ["<b>WorkIndia</b>", "Blue- and grey-collar, 50 categories",
     "Candidates call employers directly; blocked 3,000+ employers for 8,700+ fake jobs (2024) " + _s("I19"),
     "FY25 revenue ₹78.7 crore; ₹97 crore Series B (Dec 2025) " + _s("I20"),
     "Agencies banned as “consultancies”; employer refund disputes " + _s("I21")],
    ["<b>Internshala</b>", "Students and freshers",
     "10,000+ internships, resume maker, mock interviews, paid placement courses " + _s("I22"),
     "Employer single listing ₹2,999; FY25 revenue ₹44.1 crore " + _s("I23") + _s("I24"),
     "Trustpilot 2.7/5 (108 reviews): fake listings asking money, placement-guarantee refund disputes, no responses " + _s("I25")],
    ["<b>Unstop</b>", "Early talent, 0–3 years; 28 million users (Dec 2025 claim) " + _s("I26"),
     "Competitions and hackathons; seven AI hiring agents launched Jul 2026 " + _s("I27"),
     "Enterprise subscriptions, average ticket above ₹20 lakh; candidate Pro ₹10,999/yr list price " + _s("I26") + _s("I28"),
     "Few public complaints found"],
    ["<b>Superset</b>", "Campus placements; 1,400+ institutions (claim) " + _s("I29"),
     "Placement-cell system of record (eligibility, drives, offers); AI interviews and resume shortlisting " + _s("I30"),
     "No public prices; free for students " + _s("I29"),
     "No agency layer; data stays inside the campus cycle"],
]

INDIA = (
    "<p class=\"lead\">Indian platforms compete on database size and are adding AI fast, but most still charge candidates "
    "for visibility and suffer low trust ratings. None connects agencies, campuses and employers in one verified flow.</p>"
    + _t(["Platform", "Segment", "Standout features", "Model and public prices", "Recurring complaints"], INDIA_ROWS,
         [13, 15, 27, 23, 22])
    + "<p class=\"small\">Trustpilot ratings come from small, self-selected samples and indicate themes, not prevalence. "
      "Figures marked “claim” are company-reported.</p>"
)

from research_global import GLOBAL, GLOBAL_SOURCES, INDIA_SOURCES  # noqa: E402,F401
from research_context import (  # noqa: E402
    EXEC_PROBLEM, CONTEXT_INTRO, MARKET, PROBLEMS, COMP_INTRO, GAPS, REVENUE, COMPLIANCE, sources)

SOURCES = sources(NAUKRI_SOURCES)
