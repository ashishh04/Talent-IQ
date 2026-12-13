"""Build the Talent-IQ Strategy Brief PDF (differentiation, money flow, real-world case).

Draws on BRD v1.0 content and its Appendix A sources. Same look and print pipeline as build.py.

Usage:  python brief.py
"""
import re
import subprocess
import sys
from pathlib import Path

from pypdf import PdfReader, PdfWriter

from research_context import CONTEXT_SOURCES
from research_global import GLOBAL_SOURCES, INDIA_SOURCES

HERE = Path(__file__).resolve().parent
HTML = HERE / "brief.html"
TMP = HERE / "_brief.pdf"
FINAL = HERE.parent / "Talent-IQ_Strategy_Brief_v1.0.pdf"
CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]

CSS = """
@page {
  size: A4;
  margin: 18mm 16mm 16mm 16mm;
  @top-left { content: "Talent-IQ"; font: 600 8pt 'Segoe UI', Arial; color: #4F46E5; }
  @top-right { content: "Strategy brief · Confidential"; font: 8pt 'Segoe UI', Arial; color: #64748B; }
  @bottom-left { content: "Based on BRD v1.0 · 9 December 2026"; font: 8pt 'Segoe UI', Arial; color: #64748B; }
  @bottom-right { content: "Page " counter(page) " of " counter(pages); font: 8pt 'Segoe UI', Arial; color: #64748B; }
}
@page :first { @top-left { content: none; } @top-right { content: none; } }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 9.6pt; line-height: 1.45; color: #1E293B; margin: 0; }
h1, h2, h3 { color: #1E2A4A; break-after: avoid; page-break-after: avoid; }
h1 { font-size: 15pt; margin: 16pt 0 8pt; padding-bottom: 4pt; border-bottom: 2.5px solid #4F46E5; }
h1 .num { color: #4F46E5; margin-right: 8pt; }
h2 { font-size: 11.5pt; margin: 12pt 0 5pt; }
h3 { font-size: 10.2pt; margin: 10pt 0 4pt; }
p { margin: 0 0 7pt; }
.lead { font-size: 10.4pt; color: #0F172A; border-left: 3px solid #4F46E5; padding: 2pt 0 2pt 10pt; margin: 4pt 0 10pt; }
ul, ol { margin: 0 0 8pt; padding-left: 18pt; }
li { margin: 0 0 4pt; }
.newpage { break-before: page; page-break-before: always; margin-top: 0; }
.keep { break-inside: avoid; page-break-inside: avoid; }
table { width: 100%; border-collapse: collapse; margin: 4pt 0 10pt; font-size: 8.6pt; line-height: 1.35; }
thead { display: table-header-group; }
th { background: #1E2A4A; color: #FFFFFF; text-align: left; font-weight: 600; padding: 5pt 6pt; vertical-align: bottom; }
td { padding: 4.5pt 6pt; border-bottom: 1px solid #E2E8F0; vertical-align: top; }
tr { break-inside: avoid; page-break-inside: avoid; }
tbody tr:nth-child(even) td { background: #F8FAFC; }
td.k { font-weight: 700; color: #1E2A4A; }
table.srcs { font-size: 8.2pt; line-height: 1.22; }
table.srcs td { padding: 1.8pt 6pt; }
table.srcs .src { font-size: 7.2pt; }
tr.total td { font-weight: 700; background: #EEF2FF !important; color: #1E2A4A; }
.callout { background: #EEF2FF; border: 1px solid #C7D2FE; border-radius: 6pt; padding: 8pt 10pt; margin: 6pt 0 10pt; break-inside: avoid; }
.callout.big { font-size: 12pt; font-weight: 600; color: #1E2A4A; padding: 10pt 12pt; }
.warn { background: #FFF7ED; border-color: #FED7AA; }
figure { margin: 6pt 0 10pt; break-inside: avoid; page-break-inside: avoid; }
figure svg { width: 100%; height: auto; display: block; }
figcaption { font-size: 8.4pt; color: #475569; margin-top: 4pt; }
.kpis { display: flex; gap: 8pt; margin: 6pt 0 10pt; }
.kpi { flex: 1; border: 1px solid #E2E8F0; border-radius: 6pt; padding: 7pt 8pt; }
.kpi .v { font-size: 15pt; font-weight: 700; color: #4F46E5; line-height: 1.1; }
.kpi .l { font-size: 8pt; color: #475569; }
.small { font-size: 8.2pt; color: #475569; }
.src { font-size: 7.6pt; color: #64748B; }
a { color: #4338CA; text-decoration: none; }
.two { display: flex; gap: 10pt; margin: 4pt 0 10pt; }
.two > div { flex: 1; border: 1px solid #E2E8F0; border-radius: 6pt; padding: 8pt 10pt; }
.two h3 { margin-top: 0; }
.two .after { border-color: #C7D2FE; background: #F5F7FF; }

/* title band */
.band { background: #1E2A4A; color: #FFFFFF; border-radius: 8pt; padding: 16pt 18pt 14pt; margin: 0 0 12pt; border-left: 10pt solid #4F46E5; }
.band .brand { font-size: 9pt; letter-spacing: 2.5pt; text-transform: uppercase; color: #A5B4FC; font-weight: 600; }
.band .title { font-size: 22pt; font-weight: 700; line-height: 1.15; margin: 6pt 0 4pt; }
.band .sub { font-size: 10.5pt; color: #CBD5E1; }
.band .meta { margin-top: 10pt; padding-top: 7pt; border-top: 1px solid #334155; font-size: 8.6pt; color: #CBD5E1; display: flex; gap: 18pt; }
.band .meta b { color: #FFFFFF; }
"""

# ---------------------------------------------------------------- helpers
USED = []


def s(*refs):
    """Source reference, matching BRD Appendix A codes."""
    for r in refs:
        if r not in USED:
            USED.append(r)
    return " ".join(f'<span class="src">[{r}]</span>' for r in refs)


def T(headers, rows, widths, key_col=False, total_last=False):
    cg = "<colgroup>" + "".join(f'<col style="width:{w}%">' for w in widths) + "</colgroup>"
    th = "".join(f"<th>{h}</th>" for h in headers)
    body = []
    for n, r in enumerate(rows):
        cls = ' class="total"' if (total_last and n == len(rows) - 1) else ""
        tds = "".join(f'<td{" class=\"k\"" if (key_col and i == 0) else ""}>{c}</td>' for i, c in enumerate(r))
        body.append(f"<tr{cls}>{tds}</tr>")
    return f"<table>{cg}<thead><tr>{th}</tr></thead><tbody>{''.join(body)}</tbody></table>"


def H1(num, title, newpage=False):
    cls = ' class="newpage"' if newpage else ""
    return f'<h1{cls}><span class="num">{num}</span>{title}</h1>'


# ---------------------------------------------------------------- money-flow diagram
MONEY_SVG = """
<svg viewBox="0 0 760 340" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial, sans-serif">
<defs>
  <marker id="ai" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#4F46E5"/></marker>
  <marker id="ag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#94A3B8"/></marker>
</defs>
<g font-size="11.5" text-anchor="middle">
  <!-- payers -->
  <rect x="10" y="40" width="150" height="170" rx="8" fill="#F1F5F9" stroke="#CBD5E1"/>
  <text x="85" y="118" font-size="14" font-weight="700" fill="#1E2A4A">Organization</text>
  <text x="85" y="136" fill="#64748B">employer</text>
  <text x="85" y="151" fill="#64748B">pays on outcomes</text>
  <rect x="10" y="228" width="150" height="40" rx="8" fill="#F1F5F9" stroke="#CBD5E1"/>
  <text x="85" y="252" font-size="13" font-weight="700" fill="#1E2A4A">Institution</text>
  <rect x="10" y="285" width="150" height="40" rx="8" fill="#F1F5F9" stroke="#CBD5E1"/>
  <text x="85" y="309" font-size="13" font-weight="700" fill="#1E2A4A">Candidate</text>
  <!-- intermediaries -->
  <rect x="305" y="40" width="150" height="56" rx="8" fill="#FFFFFF" stroke="#CBD5E1"/>
  <text x="380" y="64" font-size="13" font-weight="700" fill="#1E2A4A">Escrow</text>
  <text x="380" y="82" font-size="10.5" fill="#64748B">licensed payment partner</text>
  <rect x="305" y="150" width="150" height="56" rx="8" fill="#FFFFFF" stroke="#CBD5E1"/>
  <text x="380" y="174" font-size="13" font-weight="700" fill="#1E2A4A">Service vendor</text>
  <text x="380" y="192" font-size="10.5" fill="#64748B">background checks, tests</text>
  <rect x="600" y="8" width="150" height="48" rx="8" fill="#FFFFFF" stroke="#CBD5E1"/>
  <text x="675" y="37" font-size="13" font-weight="700" fill="#1E2A4A">Agency partner</text>
  <rect x="600" y="88" width="150" height="237" rx="8" fill="#4F46E5"/>
  <text x="675" y="200" font-size="17" font-weight="700" fill="#FFFFFF">Talent-IQ</text>
  <text x="675" y="219" fill="#C7D2FE">revenue</text>

  <!-- pass-through money (grey) -->
  <line x1="160" y1="68" x2="303" y2="68" stroke="#94A3B8" stroke-width="2" marker-end="url(#ag)"/>
  <text x="232" y="60" fill="#334155">Agency fee</text>
  <text x="232" y="84" font-size="10.5" fill="#64748B">at offer acceptance</text>
  <line x1="455" y1="56" x2="598" y2="36" stroke="#94A3B8" stroke-width="2" marker-end="url(#ag)"/>
  <text x="522" y="20" fill="#334155">85% to partner</text>
  <text x="522" y="33" font-size="10.5" fill="#64748B">after join + 60 days</text>
  <line x1="160" y1="178" x2="303" y2="178" stroke="#94A3B8" stroke-width="2" marker-end="url(#ag)"/>
  <text x="232" y="170" fill="#334155">Orders checks, tests</text>
  <text x="232" y="194" font-size="10.5" fill="#64748B">inside the offer flow</text>

  <!-- Talent-IQ revenue (indigo) -->
  <line x1="455" y1="84" x2="598" y2="104" stroke="#4F46E5" stroke-width="2.4" marker-end="url(#ai)"/>
  <text x="516" y="80" fill="#3730A3" font-weight="600">15% platform fee</text>
  <line x1="160" y1="123" x2="598" y2="123" stroke="#4F46E5" stroke-width="2.4" marker-end="url(#ai)"/>
  <text x="380" y="115" fill="#3730A3" font-weight="600">Subscription · pay-per-hire</text>
  <text x="380" y="140" font-size="10.5" fill="#64748B">4% of CTC or ₹2,500 · branding</text>
  <line x1="455" y1="178" x2="598" y2="178" stroke="#4F46E5" stroke-width="2.4" marker-end="url(#ai)"/>
  <text x="527" y="170" fill="#3730A3" font-weight="600">10–20% commission</text>
  <line x1="160" y1="248" x2="598" y2="248" stroke="#4F46E5" stroke-width="2.4" marker-end="url(#ai)"/>
  <text x="380" y="240" fill="#3730A3" font-weight="600">Premium analytics · ₹50k–₹2L per year</text>
  <text x="380" y="264" font-size="10.5" fill="#64748B">core features free</text>
  <line x1="160" y1="305" x2="598" y2="305" stroke="#4F46E5" stroke-width="2" stroke-dasharray="6 4" marker-end="url(#ai)"/>
  <text x="380" y="297" fill="#3730A3" font-weight="600">Optional Pro ₹149/month · coaching only</text>
  <text x="380" y="321" font-size="10.5" fill="#B91C1C">never pays to apply or be seen (BR-01)</text>
</g>
</svg>
"""

# ---------------------------------------------------------------- content
BAND = """
<div class="band">
  <div class="brand">Talent-IQ</div>
  <div class="title">Strategy brief: why Talent-IQ wins</div>
  <div class="sub">What we change, what sets us apart, where the money flows, and how it plays out in a real hiring case.</div>
  <div class="meta"><span><b>Date</b> 9 December 2026</span><span><b>Source</b> BRD v1.0 and its Appendix A research</span><span><b>Classification</b> Confidential</span></div>
</div>
"""

HIGHLIGHT = (
    H1("1", "The highlight")
    + '<div class="callout big">Talent-IQ is the hiring platform where every claim is verified, every application is '
      "answered, and candidates never pay to be seen.</div>"
    + "<p>Three business rules make this promise enforceable, not just a slogan: candidates never pay to apply or to be "
      "seen (BR-01), every job shows a salary range (BR-02), and every application reaches a status within 14 days "
      "(BR-03). Changing any of them needs leadership approval.</p>"
    + """<div class="kpis">
<div class="kpi"><div class="v">&le; 2 min</div><div class="l">sign-up to first explained match</div></div>
<div class="kpi"><div class="v">&le; 48 h</div><div class="l">job live to verified shortlist</div></div>
<div class="kpi"><div class="v">&lt; 5%</div><div class="l">ghosting, against 61% today</div></div>
<div class="kpi"><div class="v">&ge; 85%</div><div class="l">offer-to-join, against ~50% reneging</div></div>
</div>"""
)

DIFFERENCE = (
    H1("2", "The difference we make")
    + '<p class="lead">Each target is a month-12 KPI from BRD section 4, set against the problem it answers.</p>'
    + T(["Problem", "Evidence today", "What Talent-IQ does", "Month-12 target"], [
        ["Job scams", "93% of Indian job seekers met suspicious or fake offers; 51% cannot tell a real recruiter from a scammer " + s("C3"),
         "Every employer verified by GST, CIN or work domain before posting; scam scoring; payment-request detection", "Fraud rate &lt; 0.1% of jobs"],
        ["Ghosting", "61% of candidates ghosted after an interview; 18–22% of jobs on one ATS were ghost jobs " + s("C1"),
         "Response Guarantee, public Responsiveness Score, 30-day job expiry", "Ghosting &lt; 5%; employer response P90 &le; 7 days"],
        ["Application flood", "Applicants per job doubled since 2022; recruiters blame AI-written applications " + s("C8"),
         "Verified skills, Priority Apply (3 per week), mass-application detection", "Shortlist &le; 48 h; &ge; 40% of shortlisted reach interview"],
        ["Offer dropouts", "50% of candidates accepted an offer, then joined elsewhere " + s("C10"),
         "Offer-to-Join Shield: joining-risk score, pre-boarding tasks, backup candidates", "Offer-to-join &ge; 85%"],
        ["Hard, form-heavy job hunt", "76% of Indian professionals say job hunting got harder " + s("C2"),
         "Profile built from a resume, voice chat or WhatsApp in Indian languages", "First explained match &le; 2 min"],
    ], [15, 33, 33, 19], key_col=True)
)

DIFFS = (
    H1("3", "Differentiators: moat versus table stakes", newpage=True)
    + '<p class="lead">The BRD lists twelve differentiators. Four are hard for incumbents to copy, because they conflict '
      "with incumbent revenue or need a network nobody else has. The other eight are worth building but should not lead "
      "a pitch: competitors already ship versions of them.</p>"
    + "<h2>The four that form the moat</h2>"
    + T(["Differentiator", "Why it is hard to copy", "BRD reference"], [
        ["Talent Passport", "Built on national rails that already run at scale: DigiLocker has 72.43 crore users " + s("C17")
         + " and 26.35 crore APAAR student IDs are verified " + s("C18") + ". Naukri's ~115 million resumes are self-claimed "
         + s("C21") + "; verifying them after the fact is slow and costly.", "USR-04, USR-05, EDU-06, PLT-10"],
        ["Response Guarantee", "It penalizes the paying side through auto-closure, a public score and a ranking penalty. An "
         "incumbent with large employer contracts puts those accounts at risk by enforcing it.", "USR-10, ORG-12, BR-03"],
        ["Candidates never pay", "Incumbents sell candidate visibility: iimjobs Pro costs ₹2,000 for six months " + s("I11")
         + " and Shine reviews cite paid “verified resume” add-ons " + s("I9") + ". Copying this rule means giving up that revenue.",
         "BR-01, Q7"],
        ["One graph, five roles", "Competitors each own one slice: Superset campuses " + s("I29") + ", Apna blue-collar "
         + s("I14") + ", Paraform agencies " + s("G16") + ", Naukri white-collar. Only a shared graph lets a college credential, "
         "a partner submission and an HRIS joining confirmation all improve the next match.", "PLT-01, section 5.1"],
    ], [18, 64, 18], key_col=True)
    + "<h2>Table stakes: build them, but do not lead with them</h2>"
    + "<ul>"
      "<li><b>AI screening and interview agents.</b> Apna's AI calling agent " + s("I15") + ", Unstop's seven hiring agents "
      + s("I27") + " and LinkedIn Hiring Assistant " + s("G1") + " already exist.</li>"
      "<li><b>Verified skills.</b> LinkedIn launched partner-issued Verified Skills in January 2026 " + s("G5") + ".</li>"
      "<li><b>Employer KYC.</b> Apna Safety " + s("I16") + " and Shine's recruiter KYC " + s("I8") + " verify employers today.</li>"
      "<li><b>Fraud and bot detection.</b> Greenhouse Real Talent flags bots, mass applications and impersonation " + s("G24") + ".</li>"
      "<li><b>Experience features.</b> Career Copilot, Hiring Room, Salary Truth and Open-to-Offers improve the product, but a "
      "well-funded competitor can match each of them.</li>"
      "</ul>"
)

MONEY = (
    H1("4", "Where the money flows", newpage=True)
    + '<p class="lead">Organizations and partners pay, and they pay for outcomes. Candidates pay only for optional coaching, '
      "never for visibility. All prices are BRD section 12 hypotheses, to be validated at gate G0.</p>"
    + "<figure>" + MONEY_SVG + "<figcaption>Figure 1. Money flows. Indigo lines are Talent-IQ revenue; grey lines are money "
      "passing to third parties. The dashed line is optional.</figcaption></figure>"
    + T(["Stream", "Payer", "Price hypothesis", "When charged"], [
        ["Subscription", "Organization", "Free / ₹2,999 / ₹14,999 per month / Enterprise quoted", "Monthly or annual"],
        ["Pay-per-hire", "Organization", "4% of first-year CTC; ₹2,500 flat for volume roles", "After 30 days in the job"],
        ["Partner Exchange", "Organization, via escrow", "Talent-IQ keeps 15% of the agency fee; partner 85%", "Escrow at offer; paid after join + 60 days"],
        ["Service marketplace", "Service vendors", "10–20% commission per background check or test", "Per order, inside the hiring flow"],
        ["Education premium", "Institution", "₹50k–₹2L per year by student count; core free", "Annual"],
        ["Candidate Pro", "User (optional)", "₹149 per month or ₹999 per year; coaching only", "Monthly or annual"],
        ["Employer branding", "Organization", "Per 1,000 impressions, labelled “Sponsored”", "Per campaign"],
    ], [18, 19, 37, 26], key_col=True)
    + "<h3>Revenue stacks on each hire</h3>"
    + "<p>One hire can earn from three streams: the pay-per-hire fee or the 15% Partner Exchange cut, plus commissions on "
      "the background check and assessment ordered in the same flow. Revenue follows hires, not traffic, which keeps "
      "Talent-IQ's incentives aligned with both sides of the market.</p>"
    + "<h3>Sizing check</h3>"
    + "<p>The BRD targets 5,000 paying organizations at month 12. At an assumed blended ₹5,000–₹15,000 per organization "
      "per month (an illustrative range across tiers, not a BRD figure), subscriptions alone give about ₹30–90 crore a "
      "year. That is roughly 1–4% of Info Edge's FY26 recruitment billings of ₹2,374 crore " + s("C21") + ". Talent-IQ "
      "is a wedge into a large market, not a head-on fight for Naukri's database.</p>"
)

SCENARIO = (
    H1("5", "Real-world scenario", newpage=True)
    + "<h2>The employer: five backend engineers in six weeks</h2>"
    + '<p class="lead">A 200-person SaaS company in Pune needs five backend engineers at ₹18 lakh a year within six weeks. '
      "It has one in-house recruiter.</p>"
    + T(["Step", "Today: job boards and agencies", "With Talent-IQ"], [
        ["Post", "Buys a job-board pack (Shine's top pack is ₹22,999 for 90 days " + s("I8") + "); salary often hidden",
         "Job live in 10 minutes from an AI draft; a ₹16–22 lakh salary range is mandatory; supply estimate shown before posting"],
        ["Screen", "About 800 applications, many AI-written; keyword screening on self-claimed resumes; about three weeks to a shortlist",
         "Ranked shortlist within 48 hours; assessed skills and college credentials visible; mass-generated applications flagged with a reason"],
        ["Agencies", "Two agencies submit the same candidate, which leads to a fee dispute",
         "Duplicate check in &le; 2 seconds; the first consented submission owns the candidate for 90 days (BR-06)"],
        ["Offers", "Eight offers; at a 50% renege rate " + s("C10") + " about four join, and the search restarts for the fifth seat",
         "Offer-to-Join Shield flags at-risk joiners and shows the top three backup candidates"],
        ["Rejected applicants", "700+ applicants never hear back, which damages the employer brand",
         "One-click bulk closure with reasons; a high Responsiveness Score lifts the company's jobs in ranking"],
        ["Cash outlay", "2 agency hires × ~₹1.5 lakh* + board pack ≈ <b>₹3.2 lakh</b>",
         "Growth plan for 2 months ₹30,000 + 2 Partner Exchange hires ₹3.0 lakh ≈ <b>₹3.3 lakh</b>"],
    ], [14, 43, 43], key_col=True)
    + '<p class="small">* Agency fee assumed at 8.33% of annual CTC (one month of pay), a common Indian market rate that is '
      "not in the BRD. Applicant counts and timelines are illustrative.</p>"
    + '<div class="two keep">'
      "<div><h3>What the employer gains</h3><p>Cash spend is about the same: Talent-IQ is not cheaper than a board pack. The "
      "gain is speed and fewer failed hires. Using salary as a proxy for output, each week that all five seats are filled "
      "earlier is worth about <b>₹1.7 lakh</b> (5 × ₹18 lakh ÷ 52).</p></div>"
      '<div class="after"><h3>What Talent-IQ earns</h3><p>About <b>₹75,000</b> from this one customer: ₹30,000 in subscription '
      "and ₹45,000 as the 15% cut of ₹3.0 lakh in agency fees, plus commissions on five background checks. The two agencies "
      "keep ₹2.55 lakh, paid within 7 days of escrow release.</p></div>"
      "</div>"
    + "<h2>The candidate: Priya, final-year student at a tier-2 college</h2>"
    + '<div class="two keep">'
      "<div><h3>Today</h3><p>She pays for visibility (for example ₹2,000 for six months of iimjobs Pro " + s("I11") + "), "
      "applies about 100 times and hears back from a handful. She has only a degree to show, while only 56.35% of Indian "
      "graduates are rated employable " + s("C12") + ".</p></div>"
      '<div class="after"><h3>With Talent-IQ</h3><p>She pays nothing. Her college issues credentials to her Talent Passport, '
      "a 10-minute assessment verifies her top skill, and every match shows its reasons and gaps. Every application is "
      "answered within 14 days, and each gap links to a course.</p></div>"
      "</div>"
    + "<p><b>Why it matters to the business.</b> When her campus joins, 3,000 students arrive with institution-verified "
      "credentials. Campuses are the supply engine that solves the cold start in each new city.</p>"
)

AHEAD = (
    H1("6", "Why we are ahead, and where we are not", newpage=True)
    + '<p class="lead">Talent-IQ is not ahead on traction. It has no users yet, against Naukri\'s ~115 million resumes '
      + s("C21") + " and Apna's claimed 5.9 crore job seekers " + s("I14") + ". It is ahead on structure, in three ways "
      "incumbents cannot easily copy.</p>"
    + "<h2>Structural advantages</h2>"
    + "<ol>"
      "<li><b>Business model.</b> Incumbents earn from candidate visibility and application volume. Adopting “candidates "
      "never pay” and the Response Guarantee would cost them a revenue line and goodwill with the employers who pay them. "
      "This is the hardest advantage to copy.</li>"
      "<li><b>Timing.</b> India's DPDP Rules fully apply from 13 May 2027 " + s("C23") + ", three months before the MVP "
      "launch in August 2027. Talent-IQ launches compliant, while incumbents must retrofit consent and verification across "
      "100+ million existing records. DigiLocker and APAAR make verified profiles cheap for a new entrant.</li>"
      "<li><b>Agency supply.</b> Partners keep 85% of the fee, against the 70% a leading recruiter marketplace advertises "
      + s("G17") + ", while a leading blue-collar platform bans consultancies outright " + s("I21") + ". Agencies bring their "
      "candidate pools with them, which seeds supply in each new city.</li>"
      "</ol>"
    + "<h2>Weak points to fix before pitching</h2>"
    + T(["Weak point", "Why it matters", "Mitigation in the BRD"], [
        ["No traction yet", "Investors and employers buy liquidity, not features",
         "Launch in 4 metros and 3 job families; seed supply through campuses and partners (risk 1, A-01)"],
        ["Single features are copyable", "Apna Safety, LinkedIn Verified Skills and Greenhouse Real Talent already ship pieces",
         "Pitch the combination and the business model, never one feature"],
        ["Friction falls on the payer", "Mandatory salary, verification and the Response Guarantee all add work for employers, who pay",
         "Free tier; one-click bulk closure and reason templates (ORG-12); ranking reward for responsive employers"],
        ["Cold start rated High", "Without jobs, candidates leave; without candidates, employers do not pay",
         "City-by-city liquidity before expansion; free SME tier (risk 1)"],
        ["Thin pay-per-hire margin", "4% of first-year CTC needs volume to cover costs",
         "Attach revenue from background checks and assessments; subscriptions from the Growth tier (Q2)"],
        ["Scope across five roles", "Building five role workspaces at once can stall delivery",
         "MVP limited to User, Organization and Admin; Partner and Education in R2 (risk 6)"],
    ], [20, 38, 42], key_col=True)
)


def sources_html():
    allsrc = {r: (t, u) for r, t, u in CONTEXT_SOURCES + INDIA_SOURCES + GLOBAL_SOURCES}
    order = sorted(USED, key=lambda r: ("CIG".index(r[0]), int(r[1:])))
    rows = "".join(
        f'<tr><td class="k">{r}</td><td><a href="{allsrc[r][1]}">{allsrc[r][0]}</a><br>'
        f'<span class="src" style="word-break:break-all">{allsrc[r][1]}</span></td></tr>'
        for r in order)
    return (H1("A", "Sources", newpage=True)
            + '<p class="small">Reference codes match BRD v1.0 Appendix A. All sources were opened in December 2026. '
              "Company figures are the companies' own claims; review-site ratings reflect small, self-selected samples. "
              "Prices are BRD hypotheses, not final.</p>"
            + '<table class="srcs"><colgroup><col style="width:8%"><col style="width:92%"></colgroup>'
              f"<thead><tr><th>Ref</th><th>Source</th></tr></thead><tbody>{rows}</tbody></table>")


ID_RE = re.compile(r"\b((?:BR|USR|ORG|EDU|PLT|PTR|ADM|RAI|CMP)-\d+)")


def nowrap_ids(html):
    """Keep requirement IDs like BR-01 on one line; leave SVG text untouched."""
    parts = re.split(r"(<svg.*?</svg>)", html, flags=re.S)
    return "".join(p if p.startswith("<svg") else ID_RE.sub(r'<span style="white-space:nowrap">\1</span>', p)
                   for p in parts)


def render():
    body = BAND + HIGHLIGHT + DIFFERENCE + DIFFS + MONEY + SCENARIO + AHEAD
    body = nowrap_ids(body)
    body += sources_html()  # after body so USED is complete
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8">'
            f"<title>Talent-IQ Strategy Brief</title><style>{CSS}</style></head><body>{body}</body></html>")


def chrome():
    for c in CHROME_CANDIDATES:
        if Path(c).exists():
            return c
    sys.exit("Chrome or Edge not found")


def main():
    HTML.write_text(render(), encoding="utf-8")
    subprocess.run([chrome(), "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                    f"--print-to-pdf={TMP}", HTML.as_uri()],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=180)
    writer = PdfWriter()
    writer.append(PdfReader(str(TMP)))
    writer.add_metadata({
        "/Title": "Talent-IQ Strategy Brief: why Talent-IQ wins",
        "/Author": "Talent-IQ Product Team",
        "/Subject": "Differentiation, money flow and a real-world hiring case, based on BRD v1.0",
    })
    with open(FINAL, "wb") as f:
        writer.write(f)
    TMP.unlink(missing_ok=True)
    print(f"pages: {len(writer.pages)}; sources: {len(USED)}; written: {FINAL}")


if __name__ == "__main__":
    main()
