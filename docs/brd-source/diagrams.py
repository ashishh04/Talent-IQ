"""Inline SVG diagrams for the Talent-IQ BRD."""

NAVY = "#1E2A4A"
ROLE = {
    "User": "#4F46E5",
    "Organization": "#0E7490",
    "Partner": "#B45309",
    "Education": "#15803D",
    "Admin": "#64748B",
    "Platform": NAVY,
}

_DEFS = """
<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0,0 L10,5 L0,10 z" fill="#475569"/>
  </marker>
</defs>
"""


def ecosystem() -> str:
    def role_box(x, y, name, sub):
        c = ROLE[name]
        return f"""
  <g>
    <rect x="{x}" y="{y}" width="180" height="74" rx="10" fill="#FFFFFF" stroke="{c}" stroke-width="1.6"/>
    <rect x="{x}" y="{y}" width="8" height="74" rx="4" fill="{c}"/>
    <text x="{x+22}" y="{y+30}" font-size="16" font-weight="700" fill="{c}">{name}</text>
    <text x="{x+22}" y="{y+52}" font-size="11" fill="#334155">{sub}</text>
  </g>"""

    pills = [
        (318, 238, "Talent Graph"), (458, 238, "AI Match Engine"),
        (318, 270, "Trust &amp; Verification"), (458, 270, "Messaging &amp; Scheduling"),
        (318, 302, "Payments &amp; Escrow"), (458, 302, "Analytics &amp; Insights"),
    ]
    pill_svg = "".join(
        f'<rect x="{x}" y="{y}" width="126" height="24" rx="12" fill="#2F3D63"/>'
        f'<text x="{x+63}" y="{y+16}" font-size="10.5" fill="#E2E8F0" text-anchor="middle">{t}</text>'
        for x, y, t in pills
    )

    def label(x, y, lines, anchor="start"):
        out = ""
        for i, (k, v) in enumerate(lines):
            out += (f'<text x="{x}" y="{y + i*16}" font-size="11.5" fill="#334155" text-anchor="{anchor}">'
                    f'<tspan font-weight="700" fill="#0F172A">{k}</tspan> {v}</text>')
        return out

    line = 'stroke="#475569" stroke-width="1.5" fill="none" marker-start="url(#ah)" marker-end="url(#ah)"'
    return f"""
<svg viewBox="0 0 900 560" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial, sans-serif" role="img" aria-label="Talent-IQ ecosystem">
{_DEFS}
  <rect x="300" y="190" width="300" height="180" rx="14" fill="{NAVY}"/>
  <text x="450" y="222" font-size="18" font-weight="700" fill="#FFFFFF" text-anchor="middle">Talent-IQ Core</text>
  {pill_svg}
  <text x="450" y="352" font-size="10.5" fill="#94A3B8" text-anchor="middle">One data model shared by all five roles</text>

  {role_box(40, 40, "User", "Candidates · students")}
  {role_box(680, 40, "Organization", "Recruiters · hiring teams")}
  {role_box(40, 440, "Education", "Placement cells · faculty")}
  {role_box(680, 440, "Partner", "Agencies · vendors")}
  {role_box(360, 470, "Admin", "Ops · trust · finance")}

  <path d="M220,114 L300,190" {line}/>
  <path d="M680,114 L600,190" {line}/>
  <path d="M220,440 L300,370" {line}/>
  <path d="M680,440 L600,370" {line}/>
  <path d="M450,370 L450,470" {line}/>

  {label(40, 146, [("gives:", "profile, applications, consent"), ("gets:", "matches, status, offers")])}
  {label(880, 146, [("gives:", "jobs, decisions, feedback"), ("gets:", "ranked shortlists, Hiring Room")], "end")}
  {label(40, 402, [("gives:", "credentials, drives"), ("gets:", "employers, gap insights")])}
  {label(880, 402, [("gives:", "candidates, services"), ("gets:", "mandates, escrow payouts")], "end")}
  {label(438, 414, [("does:", "verify, moderate, audit"), ("", "configure, reconcile")], "end")}
</svg>
"""


def hiring_journey() -> str:
    lanes = [("Organization", ROLE["Organization"]), ("Talent-IQ", NAVY), ("Candidate", ROLE["User"]),
             ("Partner", ROLE["Partner"]), ("Education", ROLE["Education"])]
    top, lh, lab_w = 20, 96, 108
    col_x = lambda c: 122 + (c - 1) * 97
    lane_mid = lambda i: top + i * lh + lh / 2
    bw, bh = 90, 54

    svg = [f'<svg viewBox="0 0 1000 520" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial, sans-serif" role="img" aria-label="Hiring journey swimlane">', _DEFS]
    for i, (name, c) in enumerate(lanes):
        y = top + i * lh
        fill = "#F8FAFC" if i % 2 == 0 else "#FFFFFF"
        svg.append(f'<rect x="0" y="{y}" width="1000" height="{lh}" fill="{fill}" stroke="#E2E8F0"/>')
        svg.append(f'<rect x="0" y="{y}" width="{lab_w}" height="{lh}" fill="{c}"/>')
        svg.append(f'<text x="{lab_w/2}" y="{y + lh/2 + 5}" font-size="13" font-weight="700" fill="#FFFFFF" text-anchor="middle">{name}</text>')
    lane_end = len(svg)

    boxes = {}

    def box(key, lane, col, lines, strong=False):
        x = col_x(col)
        y = lane_mid(lane) - bh / 2
        c = lanes[lane][1]
        boxes[key] = (x, y)
        fill = c if strong else "#FFFFFF"
        tc = "#FFFFFF" if strong else "#0F172A"
        svg.append(f'<rect x="{x}" y="{y}" width="{bw}" height="{bh}" rx="7" fill="{fill}" stroke="{c}" stroke-width="1.4"/>')
        n = len(lines)
        start = y + bh / 2 - (n - 1) * 6.5 + 3.5
        for k, t in enumerate(lines):
            weight = "700" if k == 0 else "400"
            svg.append(f'<text x="{x + bw/2}" y="{start + k*13}" font-size="10" font-weight="{weight}" fill="{tc}" text-anchor="middle">{t}</text>')

    O, T, C, P, E = 0, 1, 2, 3, 4
    box("1", O, 1, ["1 · Job request", "AI drafts JD", "+ salary range"], True)
    box("2", T, 2, ["2 · Verify job", "scam + pay check", "publish"], True)
    box("3", T, 3, ["3 · Match", "and route to", "every channel"], True)
    box("c3", C, 3, ["Sees match", "score + reasons"])
    box("p3", P, 3, ["Picks up", "mandate"])
    box("e3", E, 3, ["Campus drive", "scheduled"])
    box("c4", C, 4, ["4 · Applies", "in one tap"], True)
    box("p4", P, 4, ["4 · Submits", "with candidate", "consent"], True)
    box("e4", E, 4, ["4 · Students", "register"], True)
    box("5", T, 5, ["5 · Rank +", "explain,", "de-duplicate"], True)
    box("6", O, 6, ["6 · Hiring Room", "screen +", "interview"], True)
    box("c6", C, 6, ["Books slot", "self-serve"])
    box("7", O, 7, ["7 · Offer", "approve,", "e-sign"], True)
    box("c7", C, 7, ["Accepts", "offer in-app"])
    box("8", P, 8, ["8 · Background", "verification"], True)
    box("9", O, 9, ["9 · Confirms", "joining"], True)
    box("10", T, 9, ["10 · Close loop", "pay partner,", "attest Passport"], True)

    A = 'stroke="#475569" stroke-width="1.3" fill="none" marker-end="url(#ah)"'
    AA = 'stroke="#475569" stroke-width="1.3" fill="none" marker-start="url(#ah)" marker-end="url(#ah)"'

    def right(k):
        x, y = boxes[k]; return x + bw, y + bh / 2

    def left(k):
        x, y = boxes[k]; return x, y + bh / 2

    def bottom(k):
        x, y = boxes[k]; return x + bw / 2, y + bh

    def topc(k):
        x, y = boxes[k]; return x + bw / 2, y

    p = []
    # 1 -> 2 (elbow)
    x1, y1 = right("1"); x2, y2 = left("2")
    p.append(f'<path d="M{x1},{y1} L{x2-12},{y1} L{x2-12},{y2} L{x2},{y2}" {A}/>')
    # 2 -> 3
    x1, y1 = right("2"); x2, y2 = left("3")
    p.append(f'<path d="M{x1},{y1} L{x2},{y2}" {A}/>')
    # 3 fan-out via trunk
    tx = col_x(3) - 10
    x1, y1 = bottom("3")
    p.append(f'<path d="M{x1},{y1} L{x1},{y1+10} L{tx},{y1+10} L{tx},{lane_mid(E)}" stroke="#475569" stroke-width="1.3" fill="none"/>')
    for k in ("c3", "p3", "e3"):
        xa, ya = left(k)
        p.append(f'<path d="M{tx},{ya} L{xa},{ya}" {A}/>')
    # 3x -> 4x
    for a, b in (("c3", "c4"), ("p3", "p4"), ("e3", "e4")):
        xa, ya = right(a); xb, yb = left(b)
        p.append(f'<path d="M{xa},{ya} L{xb},{yb}" {A}/>')
    # 4x -> 5 via trunk
    tx = col_x(5) - 10
    for k in ("c4", "p4", "e4"):
        xa, ya = right(k)
        p.append(f'<path d="M{xa},{ya} L{tx},{ya}" stroke="#475569" stroke-width="1.3" fill="none"/>')
    x5, y5 = left("5")
    p.append(f'<path d="M{tx},{lane_mid(E)} L{tx},{y5} L{x5},{y5}" {A}/>')
    # 5 -> 6 (elbow up)
    xa, ya = right("5"); xb, yb = left("6")
    p.append(f'<path d="M{xa},{ya} L{xb-10},{ya} L{xb-10},{yb} L{xb},{yb}" {A}/>')
    # 6 <-> c6
    xa, ya = bottom("6"); xb, yb = topc("c6")
    p.append(f'<path d="M{xa},{ya} L{xb},{yb}" {AA}/>')
    # 6 -> 7
    xa, ya = right("6"); xb, yb = left("7")
    p.append(f'<path d="M{xa},{ya} L{xb},{yb}" {A}/>')
    # 7 -> c7
    xa, ya = bottom("7"); xb, yb = topc("c7")
    p.append(f'<path d="M{xa},{ya} L{xb},{yb}" {A}/>')
    # c7 -> 8
    xa, ya = right("c7"); xb, yb = left("8")
    p.append(f'<path d="M{xa},{ya} L{xb-10},{ya} L{xb-10},{yb} L{xb},{yb}" {A}/>')
    # 8 -> 9
    xa, ya = topc("8"); xb, yb = left("9")
    p.append(f'<path d="M{xa},{ya} L{xa},{yb} L{xb},{yb}" {A}/>')
    # 9 -> 10
    xa, ya = bottom("9"); xb, yb = topc("10")
    p.append(f'<path d="M{xa},{ya} L{xb},{yb}" {A}/>')

    svg = svg[:lane_end] + p + svg[lane_end:]
    svg.append("</svg>")
    return "\n".join(svg)


def roadmap() -> str:
    x0, mw = 170, 40.5          # Jan 2027 starts at x0; 20 months to Aug 2028
    mx = lambda m: x0 + m * mw
    months = "J F M A M J J A S O N D J F M A M J J A".split()
    lanes = [("Product", 70, 100), ("Go-to-market", 170, 90), ("Trust &amp; compliance", 260, 80)]
    s = [f'<svg viewBox="0 0 1000 400" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI, Arial, sans-serif" role="img" aria-label="Release roadmap">']
    # year headers
    s.append(f'<text x="{mx(6)}" y="22" font-size="13" font-weight="700" fill="#0F172A" text-anchor="middle">2027</text>')
    s.append(f'<text x="{mx(16)}" y="22" font-size="13" font-weight="700" fill="#0F172A" text-anchor="middle">2028</text>')
    s.append(f'<line x1="{mx(12)}" y1="8" x2="{mx(12)}" y2="346" stroke="#CBD5E1" stroke-width="1"/>')
    for i, m in enumerate(months):
        s.append(f'<text x="{mx(i)+mw/2}" y="44" font-size="10.5" fill="#64748B" text-anchor="middle">{m}</text>')
    s.append(f'<line x1="{x0}" y1="52" x2="{mx(20)}" y2="52" stroke="#94A3B8"/>')
    for name, y, h in lanes:
        s.append(f'<rect x="0" y="{y-14}" width="1000" height="{h}" fill="#F8FAFC" stroke="#E2E8F0"/>')
        s.append(f'<text x="12" y="{y + h/2 - 9}" font-size="12.5" font-weight="700" fill="#0F172A">{name}</text>')

    def bar(m0, m1, y, text, color, light=False):
        fill = color if not light else "#FFFFFF"
        tc = "#FFFFFF" if not light else color
        s.append(f'<rect x="{mx(m0)+1}" y="{y}" width="{(m1-m0)*mw-2}" height="24" rx="5" fill="{fill}" stroke="{color}" stroke-width="1.3"/>')
        s.append(f'<text x="{mx(m0) + (m1-m0)*mw/2}" y="{y+16}" font-size="10.5" font-weight="600" fill="{tc}" text-anchor="middle">{text}</text>')

    def milestone(m, y, text):
        cx = mx(m)
        s.append(f'<circle cx="{cx}" cy="{y}" r="6" fill="#DC2626"/>')
        s.append(f'<text x="{cx+10}" y="{y+4}" font-size="10.5" font-weight="700" fill="#DC2626">{text}</text>')

    # Product
    bar(0, 2, 62, "Discovery", "#475569")
    bar(2, 6, 62, "MVP build", "#4F46E5")
    bar(6, 7, 62, "Beta", "#6366F1")
    bar(7, 12, 62, "R2 build", "#0E7490")
    bar(12, 18, 62, "R3 build", "#7C3AED")
    milestone(7, 112, "MVP GA Aug 2027")
    milestone(12, 132, "R2 GA Jan 2028")
    milestone(18, 112, "R3 GA Jul 2028")
    # GTM
    bar(0, 2, 162, "Interviews", "#B45309", True)
    bar(6, 7, 162, "Beta", "#B45309", True)
    bar(7, 12, 162, "4-metro launch", "#B45309")
    bar(12, 20, 162, "Pan-India rollout + campus season", "#B45309")
    bar(8, 12, 196, "Partner + campus pilots", "#15803D")
    # Trust
    bar(0, 5, 252, "DPDP readiness, DPIA", "#334155")
    bar(5, 7, 280, "Pentest", "#334155", True)
    bar(10, 12, 280, "Fairness audit", "#334155", True)
    bar(12, 18, 252, "ISO 27001 + SOC 2 Type II", "#334155")
    # Gates
    for m, g in ((2, "G0"), (7, "G1"), (12, "G2"), (18, "G3")):
        x = mx(m)
        s.append(f'<line x1="{x}" y1="52" x2="{x}" y2="352" stroke="#DC2626" stroke-dasharray="4 3" stroke-width="1.2"/>')
        s.append(f'<path d="M{x},{352} l9,12 l-9,12 l-9,-12 z" fill="#DC2626"/>')
        s.append(f'<text x="{x}" y="{392}" font-size="11.5" font-weight="700" fill="#DC2626" text-anchor="middle">{g}</text>')
    s.append("</svg>")
    return "\n".join(s)
