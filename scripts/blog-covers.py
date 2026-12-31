# /// script
# requires-python = ">=3.11"
# dependencies = ["cairosvg==2.9.1", "fonttools[woff]==4.69.1", "pillow==13.0.0"]
# ///
"""After pnpm install, run `uv run scripts/blog-covers.py [slug ...]` from the repo root.

Give each post its own 705 x 236 illustration and ticket palette below.
The frame supplies the type, date, perforation, barcode and AYSH imprint.
Only the exported WebPs ship. Rendering uses the system Cairo library.
"""

import io
import json
import random
import re
import subprocess
import sys
from collections.abc import Callable
from datetime import date
from functools import cache
from math import cos, pi, sin
from pathlib import Path
from typing import NamedTuple

import cairosvg
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image


class Ticket(NamedTuple):
    header: str
    subtitle: str
    stub: tuple[str, str, str]
    footer: str
    art: Callable[[], str]
    background: tuple[str, str]
    accent: str
    angle: int
    pattern: str
    left_stub: bool = False


INK = "#070e23"
PAPER = "#f6f3e8"
MONOGRAM = re.search(r'd="([^"]+)"', Path("src/components/identity/published-logo.tsx").read_text())[1]


@cache
def font(name, weight):
    file = Path("node_modules/@fontsource-variable") / name / "files" / f"{name}-latin-wght-normal.woff2"
    face = instantiateVariableFont(TTFont(file), {"wght": weight})
    return face.getGlyphSet(), face.getBestCmap(), face["head"].unitsPerEm


def text(x, y, value, size, weight, spacing, align=0, color=INK, display=False, limit=None):
    """Outline the site's variable fonts so Cairo doesn't depend on installed fonts."""
    glyphs, chars, em = font("bricolage-grotesque" if display else "jetbrains-mono", weight)
    paths = []
    offset = 0
    for char in value:
        glyph = glyphs[chars[ord(char)]]
        pen = SVGPathPen(glyphs)
        glyph.draw(pen)
        paths.append(f'<path d="{pen.getCommands()}" transform="translate({offset} 0)"/>')
        offset += glyph.width + spacing * em
    width = offset - spacing * em
    scale = size / em
    if limit:
        scale = min(scale, limit / width)
    return f'<g fill="{color}" transform="translate({x - width * scale * align} {y}) scale({scale} {-scale})">{"".join(paths)}</g>'


def load_icons():
    names = (
        "SiAppwrite",
        "SiPostgresql",
        "SiReact",
        "SiNextdotjs",
        "Webhook",
        "PhoneOff",
        "Mic",
        "Video",
        "Globe",
        "ShieldCheck",
        "CloudSun",
        "ArrowUpRight",
        "ArrowUp",
    )
    script = """
      import {createElement} from 'react';
      import {renderToStaticMarkup} from 'react-dom/server';
      import * as brands from 'react-icons/si';
      import * as icons from 'lucide-react';
      const svg = name => renderToStaticMarkup(createElement(brands[name] ?? icons[name], {size:24}));
      console.log(JSON.stringify(Object.fromEntries(process.argv.slice(1).map(name => [name, svg(name)]))));
    """
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", script, *sorted(names)]))


ICONS = load_icons()


def icon(name, x, y, size, color):
    svg = ICONS[name].replace("currentColor", color)
    if name == "SiPostgresql":
        # The first closed path is the elephant silhouette. Reverse out its details.
        outline = re.search(r'd="(M[^z]+z)', svg)[1]
        svg = f'<path d="{outline}" fill="{color}"/>' + svg.replace(color, PAPER)
    return f'<g transform="translate({x - size / 2} {y - size / 2}) scale({size / 24})">{svg}</g>'


def title(x, y, value, size, color=INK, align=0, limit=None):
    return text(x, y, value, size, 790, -0.055, align, color, display=True, limit=limit)


def label(x, y, value, size=18, color=INK, align=0):
    return text(x, y, value, size, 650, 0.06, align, color)


def rect(x, y, w, h, fill, r=0):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" rx="{r}"/>'


def dot(x, y, r, fill):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>'


def stroke(d, color, w):
    return f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>'


def migration():
    return f'''{icon("SiAppwrite", 157, 108, 109, "#ff437f")}
      {icon("SiPostgresql", 545, 108, 122, "#3157e5")}
      <path d="M265 107H431M398 75L431 107L398 140" fill="none" stroke="{INK}" stroke-width="9"/>
      {text(157, 210, "Appwrite", 42, 720, -0.043, 0.5, display=True)}
      {text(545, 210, "Postgres", 42, 720, -0.043, 0.5, display=True)}'''


def patch_bay():
    # Three patch cables carry MCP's three server primitives.
    panel = rect(0, 0, 705, 236, "#172d36")
    panel += title(32, 153, "MCP", 156, "#a4ffcc")
    panel += label(43, 196, "MODEL CONTEXT PROTOCOL", 17, PAPER)
    for x in (407, 628):
        panel += rect(x - 36, 5, 72, 226, "#0a1823", 19)
    for i, color in enumerate(("#fd7cab", "#5decc0", "#ffcc52")):
        y, end = 44 + 74 * i, (118, 192, 44)[i]
        for x, cy in ((407, y), (628, end)):
            panel += dot(x, cy, 22, "#839ca1") + dot(x, cy, 17, INK)
        curve = f"M407 {y} C490 {y + 54} 545 {end + 50} 628 {end}"
        panel += stroke(curve, INK, 25) + stroke(curve, color, 15)
        panel += dot(407, y, 9, color) + dot(628, end, 9, color)
    return panel


def video_call():
    art = rect(0, 0, 705, 236, "#1d1a4c")
    for i, (bg, skin, shirt) in enumerate((("#ffaca4", "#ac553c", "#ffe650"), ("#96ceff", "#ffba7e", "#5243d9"))):
        art += f'<g transform="translate({181 + 343 * i} 0)">'
        art += rect(-166, 6, 332, 224, bg, 17)
        if i:
            art += dot(0, 108, 85, INK) + dot(53, 50, 37, INK)
        art += f'<path d="M-106 230Q-95 159 0 159T106 230" fill="{shirt}"/>'
        art += rect(-23, 124, 46, 60, skin, 18) + rect(-54, 44, 108, 118, skin, 50)
        art += dot(-54, 105, 12, skin) + dot(54, 105, 12, skin)
        if i:
            art += f'<path d="M-58 92Q6 81 18 50Q30 80 59 90Q58 16 0 27Q-65 27 -58 92" fill="{INK}"/>'
        else:
            art += "".join(dot(x, 56 + abs(x) * 0.32, 25, INK) for x in range(-42, 43, 21))
            art += stroke("M-37 97h28v21h-28zM9 97h28v21H9zM-9 104H9", INK, 4)
        art += dot(-21, 106, 4, INK) + dot(21, 106, 4, INK) + stroke("M-12 132Q0 143 12 132", INK, 4)
        art += "</g>"
    art += rect(247, 168, 211, 56, INK, 28) + dot(352, 196, 22, "#fe4268")
    for x, name in [(286, "Mic"), (352, "PhoneOff"), (418, "Video")]:
        art += icon(name, x, 196, 24, PAPER)
    return art


def airmail():
    trim = "".join(
        stroke(f"M{x} 0l13 -17M{x} 247l13 -17", "#e93736" if x % 48 else "#224aa2", 13) for x in range(-24, 730, 24)
    )
    return f"""{trim}
      <g transform="rotate(-10 142 119)">
        {rect(47, 56, 191, 131, "#ff693d", 9)}
        <path d="M48 181l95 -77 94 77" fill="#ec3c31"/>
        <path d="M47 58L143 139L238 58" fill="#ffc080"/>
        {dot(143, 120, 34, INK)}{icon("Webhook", 143, 120, 46, PAPER)}
      </g>
      {title(264, 147, "Webhooks", 87, INK, limit=411)}
      {label(270, 190, "EVENT DELIVERY", 21, "#c32e25")}
      <g transform="rotate(12 577 55)">
        <rect x="502" y="25" width="155" height="51" rx="5" fill="none" stroke="#cd362f" stroke-width="4"/>
        {label(579, 60, "200 OK", 27, "#cd362f", 0.5)}
      </g>"""


def indexes():
    art = rect(0, 0, 705, 236, "#ffce58")
    for i, color in enumerate(["#f16c3f", "#386ae8", PAPER]):
        x, y = 47 + i * 197, 13 + i * 18
        art += rect(x, y, 178, 42, color, 12) + rect(0, y + 32, 705, 182, color)
        art += label(x + 89, y + 23, ["A - H", "I - P", "Q - Z"][i], 17, INK if i != 1 else PAPER, 0.5)
    art += title(35, 185, "B-tree", 100, INK, limit=287)
    art += stroke(
        "M497 109v27M419 164v-28h156v28M419 164v21h-40v25M419 185h40v25M575 164v21h-40v25M575 185h40v25", INK, 5
    )
    art += stroke("M497 109v27h78v49h-40v25", "#ff5a28", 7)
    for x, y in [(497, 109), (419, 164), (575, 164), (379, 207), (459, 207), (535, 207), (615, 207)]:
        art += rect(x - 25, y - 12, 50, 24, "#ff5a28" if x in (497, 575, 535) else "#2951d7", 6)
    return art


def matchup():
    return f"""{rect(0, 0, 705, 236, "#fed46f")}
       <path d="M400 0H705V236H290Z" fill="#6348d6"/>
       {title(159, 147, "SQL", 120, INK, 0.5, 275)}
       {title(543, 147, "NoSQL", 106, PAPER, 0.5, 270)}
       {label(156, 198, "TABLES", 19, INK, 0.5)}
       {label(543, 198, "DOCUMENTS", 19, PAPER, 0.5)}
       {dot(345, 118, 42, INK)}
       {title(345, 132, "vs", 47, PAPER, 0.5)}"""


def citation():
    return f"""{rect(0, 0, 705, 236, "#efeaff")}
        {dot(128, 98, 79, "#8c73fa")}{icon("Globe", 128, 98, 157, INK)}
        {stroke("M186 158l49 47", INK, 25)}
        {rect(269, 77, 322, 80, "#cfff5c", 6)}
        {title(268, 145, "AI search", 81, INK, limit=320)}
        {label(593, 79, "[1]", 32, "#6734cc")}
        {label(276, 197, "SOURCE CITED", 19, "#5024aa")}
        {icon("ArrowUpRight", 458, 190, 35, "#5024aa")}
        <path d="M215 16Q213 54 177 54Q215 54 215 92Q215 54 253 54Q215 54 215 16" fill="#ff4c88"/>"""


def transit():
    art = title(30, 104, "Load", 85) + title(30, 178, "balancing", 78, limit=322)
    for i, color in enumerate(("#0e9c80", "#244ce8", "#f65733")):
        y = 45 + i * 73
        art += stroke(f"M375 {102 + i * 16}H425C485 {102 + i * 16} 477 {y} 542 {y}H601", color, 14)
        art += dot(601, y, 23, INK) + dot(601, y, 14, PAPER)
        art += label(637, y + 7, f"S{i + 1}", 21)
    return art + rect(400, 82, 32, 72, INK, 16) + rect(408, 90, 16, 56, PAPER, 8)


def radio():
    art = rect(0, 0, 705, 236, "#19152f")
    for j in range(70):
        h = 9 + abs(80 * sin(j * 0.23) * cos(j * 0.66))
        art += rect(5 + 10 * j, 118 - h, 6, h * 2, "#f96998" if j < 35 else "#a686ff", 3)
    art += rect(62, 62, 581, 111, "#19152f", 55)
    art += title(352, 147, "WebSockets", 94, PAPER, 0.5, 531)
    art += rect(276, 168, 147, 62, "#19152f")
    return art + dot(308, 201, 7, "#ff477b") + label(329, 209, "LIVE", 21, "#ff91b6")


def json_prompt():
    art = rect(0, 0, 705, 236, "#112936")
    for x, brace in [(78, "{"), (628, "}")]:
        art += text(x, 183, brace, 166, 760, 0, 0.5, "#c0f467")
    for y, key, value in [(76, "task", "extract"), (134, "format", "json"), (192, "strict", True)]:
        art += text(142, y, f'"{key}":', 37, 600, -0.04, color="#86e2fb")
        art += text(348, y, "true" if value is True else f'"{value}",', 37, 600, -0.04, color="#ffb584")
    return art


def caution():
    stripes = "".join(stroke(f"M{x} 25l29 -30M{x} 241l29 -30", INK, 15) for x in range(-20, 710, 37))
    return f"""{rect(0, 0, 705, 236, "#ffcf38")}{stripes}
      {icon("SiReact", 119, 118, 146, INK)}
      {label(220, 87, "DO YOU NEED", 23)}
      {title(215, 173, "useEffect?", 97, INK, limit=445)}"""


def spectrum():
    colors = ["#f44e75", "#ff933f", "#ffdd57", "#44deab", "#60acff", "#b47dff"]
    rays = "".join(stroke(f"M460 119L730 {46 + 28 * i}", c, 22) for i, c in enumerate(colors))
    return f"""{rect(0, 0, 705, 236, "#101831")}
      {stroke("M0 119H449", PAPER, 6)}{rays}
      {rect(18, 54, 302, 130, "#101831")}
      {title(32, 152, "Prisma", 95, PAPER, limit=275)}
      <path d="M459 16L354 211H564Z" fill="#273581" stroke="#a5e3ff" stroke-width="5"/>
      <path d="M459 16L455 211H564Z" fill="#414ee6"/>
      {title(458, 189, "7", 114, PAPER, 0.5)}"""


def access_pass():
    stripes = "".join(stroke(f"M{x} 0l-100 236", "#74dbc1", 3) for x in range(0, 330, 10))
    return f"""{rect(0, 0, 705, 236, "#d8f7e9")}{stripes}
        {dot(152, 118, 94, "#0a574a")}
        {icon("ShieldCheck", 152, 118, 137, "#a5ffd1")}
        {title(293, 108, "Data access", 77, INK, limit=373)}
        {title(293, 174, "layer", 75, INK)}
        {rect(483, 133, 176, 44, INK, 5)}
        {label(571, 161, "SERVER ONLY", 18, PAPER, 0.5)}"""


def tokyo():
    return f'''{rect(0, 0, 705, 236, "#ffdbb4")}
      {dot(496, 97, 82, "#ff4d37")}
      <path d="M0 199L141 171L272 189L376 142L455 159L599 79L705 126V236H0Z" fill="#859cdf"/>
      <path d="M209 236L352 172L469 76H514L597 144L705 188V236Z" fill="#1743a6"/>
      <path d="M410 125L469 76H514L572 124L521 110L525 136L485 111L462 137L466 112Z" fill="{PAPER}"/>
      <path d="M0 227Q211 175 360 211T705 201V236H0Z" fill="#09235a"/>
      {title(38, 120, "Tokyo", 116, INK, limit=340)}
      {label(50, 161, "GET_WEATHER()", 20)}
      {icon("CloudSun", 627, 63, 85, INK)}'''


def road_sign():
    return f'''{rect(0, 0, 705, 236, "#056648")}
       <rect x="13" y="13" width="679" height="210" rx="16" fill="none" stroke="{PAPER}" stroke-width="5"/>
       {icon("ArrowUp", 79, 78, 74, PAPER)}
       {icon("ArrowUpRight", 79, 163, 74, PAPER)}
       {title(138, 98, "App Router", 72, PAPER, limit=379)}
       {title(138, 184, "Page Router", 72, PAPER, limit=379)}
       {rect(552, 49, 105, 135, "#ffd659", 8)}
       {icon("SiNextdotjs", 604, 99, 70, INK)}
       {label(605, 165, "NEXT.JS", 17, INK, 0.5)}'''


TICKETS = {
    "migrating-appwrite-to-planetscale": Ticket(
        "KAKIYO",
        "LIVE DATABASE MIGRATION",
        ("TRANSFER", "40M+", "ROWS"),
        "35+ TABLES",
        migration,
        ("#1839c1", "#385ffd"),
        "#ff80ac",
        -8,
        "waves",
    ),
    "mcp-production-guide": Ticket(
        "MCP",
        "PRODUCTION SERVERS",
        ("STREAMABLE", "HTTP", "TRANSPORT"),
        "TOOLS / RESOURCES / PROMPTS",
        patch_bay,
        ("#05413b", "#0c886e"),
        "#a4ffcc",
        6,
        "grid",
    ),
    "how-video-calling-works-webrtc": Ticket(
        "WEBRTC",
        "VIDEO CALLS",
        ("DIRECT", "P2P", "MEDIA"),
        "SIGNALING / ICE / SDP",
        video_call,
        ("#38289f", "#8764ee"),
        "#ffa992",
        -5,
        "rings",
        True,
    ),
    "webhooks-complete-guide": Ticket(
        "WEBHOOKS",
        "EXPRESS DELIVERY",
        ("HTTP", "POST", "REQUEST"),
        "ACKNOWLEDGE / QUEUE / PROCESS",
        airmail,
        ("#b52722", "#ff6034"),
        "#ffca85",
        8,
        "stripes",
    ),
    "database-indexes-complete-guide": Ticket(
        "INDEXES",
        "DATABASE LOOKUPS",
        ("EXAMPLE", "3 ms", "LOOKUP"),
        "QUERY TIME: 3 S TO 3 MS",
        indexes,
        ("#122c72", "#2055c4"),
        "#ffce58",
        -4,
        "grid",
    ),
    "sql-vs-nosql-databases": Ticket(
        "DATABASES",
        "CHOOSING A DATA MODEL",
        ("COMPARE", "02", "MODELS"),
        "SQL / NOSQL",
        matchup,
        ("#70225a", "#e7488b"),
        "#ffa5cd",
        5,
        "rays",
        True,
    ),
    "ai-seo-optimization": Ticket(
        "AI SEARCH",
        "VISIBILITY FOR LLMS",
        ("SEARCH", "SEO", "FOR LLMS"),
        "ROBOTS.TXT / LLMS.TXT",
        citation,
        ("#472496", "#8d62da"),
        "#cefa73",
        -9,
        "stars",
    ),
    "load-balancing-complete-guide": Ticket(
        "SYSTEM DESIGN",
        "TRAFFIC ROUTING",
        ("POLICY", "RR", "ROUND ROBIN"),
        "HEALTH CHECKS",
        transit,
        ("#075660", "#129395"),
        "#ff956c",
        -6,
        "waves",
        True,
    ),
    "realtime-communication-systems": Ticket(
        "REAL TIME",
        "TWO-WAY MESSAGING",
        ("PROTOCOL", "WS", "FULL DUPLEX"),
        "POLLING / SSE / SOCKET.IO",
        radio,
        ("#30105e", "#982589"),
        "#ff8abb",
        4,
        "rings",
    ),
    "json-prompting": Ticket(
        "JSON",
        "STRUCTURED PROMPTING",
        ("OUTPUT", "{ }", "OBJECT"),
        "KEYS / VALUES",
        json_prompt,
        ("#052741", "#185778"),
        "#bbf584",
        -5,
        "grid",
        True,
    ),
    "useeffect-best-practices": Ticket(
        "REACT",
        "EFFECTS & DEPENDENCIES",
        ("HOOK", "[ ]", "RUN ON MOUNT"),
        "SYNC / CLEANUP",
        caution,
        ("#a4340a", "#f77027"),
        "#ffedbd",
        -9,
        "stripes",
    ),
    "prisma-7": Ticket(
        "PRISMA 7",
        "QUERY ENGINE UPGRADE",
        ("BUNDLE", "90%", "SMALLER"),
        "RUST TO TYPESCRIPT",
        spectrum,
        ("#101438", "#3341ac"),
        "#9bc7ff",
        7,
        "stars",
    ),
    "data-access-layer-nextjs": Ticket(
        "NEXT.JS",
        "SECURITY CLEARANCE",
        ("ACCESS", "DAL", "RESTRICTED"),
        "AUTH / FILTER / RETURN",
        access_pass,
        ("#003a30", "#0d7c5c"),
        "#65e4c3",
        -4,
        "waves",
        True,
    ),
    "tool-calling-llms": Ticket(
        "TOOL CALLING",
        "WEATHER API",
        ("RESULT", "15°C", "TOKYO"),
        "LLM / FUNCTION CALL",
        tokyo,
        ("#962638", "#f46056"),
        "#ffdfa3",
        6,
        "rays",
    ),
    "nextjs-app-router-vs-page-router": Ticket(
        "NEXT.JS",
        "ROUTING SYSTEMS",
        ("ROUTES", "02", "ROUTERS"),
        "APP/ VS PAGES/",
        road_sign,
        ("#0d2750", "#21519a"),
        "#ffd659",
        -7,
        "stripes",
    ),
}


def backdrop(pattern):
    if pattern == "waves":
        return "".join(f'<use xlink:href="#wave" y="{13 * i - 225}"/>' for i in range(82))
    if pattern == "rings":
        return "".join(
            f'<circle cx="600" cy="328" r="{r}" fill="none" stroke="white" stroke-width="2" opacity=".22"/>'
            for r in range(90, 710, 17)
        )
    if pattern == "grid":
        return (
            '<g stroke="#ddffff" opacity=".22">'
            + "".join(
                f'<path d="M{i} 0v655M0 {i}h1200" stroke-width="{2 if i % 160 == 0 else 1}"/>'
                for i in range(0, 1201, 32)
            )
            + "</g>"
        )
    if pattern == "stripes":
        return (
            '<g opacity=".09">'
            + "".join(stroke(f"M{x} 0l-655 655", "white", 18) for x in range(0, 1900, 44))
            + "</g>"
        )
    if pattern == "rays":
        points = [(600 + 850 * cos(i * pi / 36), 328 + 850 * sin(i * pi / 36)) for i in range(72)]
        return "".join(
            f'<path d="M600 328L{x} {y}L{u} {v}Z" fill="white" opacity=".1"/>'
            for (x, y), (u, v) in zip(points[::2], points[1::2])
        )
    if pattern == "stars":
        rng = random.Random(22)
        sky = "".join(
            dot(rng.randrange(1200), rng.randrange(655), rng.uniform(0.6, 2), "#b9c8ff") for _ in range(320)
        )
        return sky + "".join(
            f'<path transform="translate({x} {y}) scale({r})" d="M0 -15Q0 0 12 0Q0 0 0 15Q0 0 -12 0Q0 0 0 -15" fill="{PAPER}"/>'
            for x, y, r in [
                (101, 142, 1),
                (193, 82, 0.65),
                (740, 67, 0.9),
                (1083, 405, 0.7),
                (543, 582, 1.1),
                (902, 575, 0.6),
            ]
        )
    raise ValueError(pattern)


def ticket_svg(slug):
    t = TICKETS[slug]
    post = Path(f"src/data/blogs/{slug}.mdx").read_text()
    published = date.fromisoformat(re.search(r'^date: "([0-9-]+)"', post, re.MULTILINE)[1])
    top, value, unit = t.stub
    rng = random.Random(slug)
    bars = []
    x = 279
    while x < 426:
        width = rng.choice([1.5, 2, 3, 4, 6, 8])
        bars.append(f'<rect x="{x}" y="43" width="{width}" height="85"/>')
        x += width + rng.choice([2, 3, 5])
    shadow = "".join(
        f'<rect x="{-452 - j}" y="{-137 - j}" width="{918 + 2 * j}" height="{351 + 2 * j}" rx="{20 + j}" fill="#040a2f" opacity=".034"/>'
        for j in range(30, 0, -1)
    )
    edge, middle = t.background
    face_x, stub_x = (219, -705) if t.left_stub else (0, 0)
    flip = -1 if t.left_stub else 1
    return f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1200 655" width="1200" height="655">
      <defs>
        <linearGradient id="blue" x2="0" y2="1">
          <stop stop-color="{edge}"/><stop offset=".5" stop-color="{middle}"/><stop offset="1" stop-color="{edge}"/>
        </linearGradient>
        <path id="wave" d="M-50 0C200 610 458 -414 765 24S1240 -99 1360 60" fill="none" stroke="#9fb5ff" stroke-width="1.6" opacity=".4"/>
        <clipPath id="ticket"><path transform="scale({flip} 1)" d="M-444 -180H223a20 20 0 0 0 40 0H444q18 0 18 18V162q0 18 -18 18H263a20 20 0 0 0 -40 0H-444q-18 0 -18 -18V-162q0 -18 18 -18Z"/></clipPath>
        <clipPath id="face"><rect width="705" height="236"/></clipPath>
      </defs>
      <rect width="1200" height="655" fill="url(#blue)"/>{backdrop(t.pattern)}
      <g transform="translate(597 320) rotate({t.angle})" fill="{INK}">
        {shadow}
        <g clip-path="url(#ticket)">
          <rect x="-462" y="-180" width="924" height="360" fill="{PAPER}"/>
          <g transform="translate({face_x} 0)">
          <rect x="-462" y="-180" width="705" height="61" fill="#0a1332"/>
          {text(-425, -141, t.header, 24, 760, 0.06, color=PAPER)}
          {text(203, -141, t.subtitle, 16, 500, 0.06, 1, PAPER)}
          <g transform="translate(-462 -119)" clip-path="url(#face)">{t.art()}</g>
          <path d="M-426 117H205" stroke="#0c0f17" stroke-width="1.6"/>
          {text(-425, 155, published.strftime("%d %b %Y").upper(), 18, 600, 0.03)}
          {text(206, 155, t.footer, 18, 600, 0.03, 1, limit=440)}
          </g>
          <g transform="translate({stub_x} 0)">
          <rect x="243" y="-180" width="219" height="360" fill="{t.accent}"/>
          <path d="M{462 if t.left_stub else 243} -180V180" stroke="#0c0f17" stroke-width="2" stroke-dasharray="7 7"/>
          {text(353, -124, top, 18, 650, 0.06, 0.5, limit=185)}
          {text(353, -31, value, 68, 790, -0.065, 0.5, display=True, limit=180)}
          {text(353, 4, unit, 21, 660, 0.08, 0.5, limit=185)}
          {"".join(bars)}
          {text(353, 153, published.strftime("%Y %m %d"), 15, 540, 0.07, 0.5)}
          </g>
        </g>
      </g>
      <path d="{MONOGRAM}" transform="translate(55 568) scale(.65625)" fill="#f2f5ff" fill-rule="evenodd"/>
    </svg>'''


if __name__ == "__main__":
    for slug in sys.argv[1:] or TICKETS:
        png = cairosvg.svg2png(bytestring=ticket_svg(slug).encode(), output_width=2400, output_height=1310)
        image = Image.open(io.BytesIO(png)).resize((1200, 655), Image.Resampling.LANCZOS)
        image.save(f"src/assets/blog/{slug}.webp", quality=82, method=6)
