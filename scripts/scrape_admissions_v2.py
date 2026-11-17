#!/home/mia/scraper-venv/bin/python3
"""
scrape_admissions_v2.py
Improved Playwright scraper for Nexpert university entry requirements.

Changes vs v1:
- Corrected official URLs for 2026/2027 admissions pages.
- Stealth mode (user-agent + viewport + reduce automation flags).
- Waits for network idle, then targets "entry requirements" / "admission" sections.
- Extracts structured snippets for NCEA / IB / Cambridge / ATAR / rank score.
- Outputs JSON + markdown per degree.

Run on forecast-vm:
  /home/mia/scraper-venv/bin/python3 /home/mia/nexpert/scripts/scrape_admissions_v2.py
"""

import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from playwright.sync_api import sync_playwright, TimeoutError as PWTimeoutError

ROOT = Path("/home/mia/nexpert")
OUT_DIR = ROOT / "data"
OUT_FILE = OUT_DIR / "scraped_admissions_v2.json"
LOG_FILE = OUT_DIR / "scraped_admissions_v2.log"
OUT_DIR.mkdir(parents=True, exist_ok=True)

TARGETS: list[dict[str, Any]] = [
    # --- NZ TOP 8 ---
    {
        "university": "University of Auckland",
        "country": "NZ",
        "degrees": [
            ("BE(Hons)", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-engineering-honours-be-hons.html"),
            ("MBChB", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-medicine-and-bachelor-of-surgery.html"),
            ("LLB", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-laws.html"),
            ("BCom", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-commerce.html"),
            ("BSc", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-science.html"),
            ("BA", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/bachelor-of-arts.html"),
        ],
    },
    {
        "university": "University of Otago",
        "country": "NZ",
        "degrees": [
            ("Health Sciences First Year", "https://www.otago.ac.nz/study/qualifications/health-sciences-first-year"),
            ("MBChB", "https://www.otago.ac.nz/study/qualifications/bachelor-of-medicine-and-bachelor-of-surgery"),
            ("BCom", "https://www.otago.ac.nz/study/qualifications/bachelor-of-commerce"),
            ("BSc", "https://www.otago.ac.nz/study/qualifications/bachelor-of-science"),
            ("BA", "https://www.otago.ac.nz/study/qualifications/bachelor-of-arts"),
            ("LLB", "https://www.otago.ac.nz/study/qualifications/bachelor-of-laws"),
        ],
    },
    {
        "university": "Victoria University of Wellington",
        "country": "NZ",
        "degrees": [
            ("LLB", "https://www.wgtn.ac.nz/study/programmes-courses/undergraduate-degrees/bachelor-of-laws"),
            ("BCom", "https://www.wgtn.ac.nz/study/programmes-courses/undergraduate-degrees/bachelor-of-commerce"),
            ("BSc", "https://www.wgtn.ac.nz/study/programmes-courses/undergraduate-degrees/bachelor-of-science"),
            ("BA", "https://www.wgtn.ac.nz/study/programmes-courses/undergraduate-degrees/bachelor-of-arts"),
            ("BArch", "https://www.wgtn.ac.nz/study/programmes-courses/undergraduate-degrees/bachelor-of-building-science"),
            ("BE(Hons)", "https://www.wgtn.ac.nz/study/programmes-courses/undergraduate-degrees/bachelor-of-engineering-honours"),
        ],
    },
    {
        "university": "University of Canterbury",
        "country": "NZ",
        "degrees": [
            ("BE(Hons)", "https://www.canterbury.ac.nz/study/qualifications/bachelor-of-engineering-with-honours"),
            ("BCom", "https://www.canterbury.ac.nz/study/qualifications/bachelor-of-commerce"),
            ("BSc", "https://www.canterbury.ac.nz/study/qualifications/bachelor-of-science"),
            ("BA", "https://www.canterbury.ac.nz/study/qualifications/bachelor-of-arts"),
            ("LLB", "https://www.canterbury.ac.nz/study/qualifications/bachelor-of-laws"),
        ],
    },
    {
        "university": "Massey University",
        "country": "NZ",
        "degrees": [
            ("BVSc", "https://www.massey.ac.nz/study/qualifications-and-courses/bachelor-of-veterinary-science/"),
            ("BAgriCommerce", "https://www.massey.ac.nz/study/qualifications-and-courses/bachelor-of-agribusiness/"),
            ("BCom", "https://www.massey.ac.nz/study/qualifications-and-courses/bachelor-of-commerce/"),
            ("BSc", "https://www.massey.ac.nz/study/qualifications-and-courses/bachelor-of-science/"),
            ("BA", "https://www.massey.ac.nz/study/qualifications-and-courses/bachelor-of-arts/"),
        ],
    },
    {
        "university": "University of Waikato",
        "country": "NZ",
        "degrees": [
            ("BCompSci", "https://www.waikato.ac.nz/study/qualifications/bachelor-of-computing-and-mathematical-sciences"),
            ("BEd", "https://www.waikato.ac.nz/study/qualifications/bachelor-of-education"),
            ("BMS", "https://www.waikato.ac.nz/study/qualifications/bachelor-of-management-studies"),
            ("BSc", "https://www.waikato.ac.nz/study/qualifications/bachelor-of-science"),
            ("BA", "https://www.waikato.ac.nz/study/qualifications/bachelor-of-arts"),
            ("LLB", "https://www.waikato.ac.nz/study/qualifications/bachelor-of-laws"),
        ],
    },
    {
        "university": "Auckland University of Technology",
        "country": "NZ",
        "degrees": [
            ("BHealthSci", "https://www.aut.ac.nz/study/study-options/health-sciences/courses/bachelor-of-health-science"),
            ("BEngineering", "https://www.aut.ac.nz/study/study-options/engineering-computer-and-mathematical-sciences/courses/bachelor-of-engineering"),
            ("BDesign", "https://www.aut.ac.nz/study/study-options/art-and-design/courses/bachelor-of-design"),
            ("BCompSci", "https://www.aut.ac.nz/study/study-options/engineering-computer-and-mathematical-sciences/courses/bachelor-of-computer-and-information-sciences"),
            ("BBA", "https://www.aut.ac.nz/study/study-options/business/courses/bachelor-of-business"),
            ("BComm", "https://www.aut.ac.nz/study/study-options/communication-studies/courses/bachelor-of-communication-studies"),
            ("BSport", "https://www.aut.ac.nz/study/study-options/sport-and-recreation/courses/bachelor-of-sport-and-recreation"),
        ],
    },
    {
        "university": "Lincoln University",
        "country": "NZ",
        "degrees": [
            ("BAgSci", "https://www.lincoln.ac.nz/study/qualifications/bachelor-of-agricultural-science"),
            ("BAgCommerce", "https://www.lincoln.ac.nz/study/qualifications/bachelor-of-commerce-agriculture"),
            ("BEnvMgmt", "https://www.lincoln.ac.nz/study/qualifications/bachelor-of-environmental-policy-and-planning"),
            ("BLArch", "https://www.lincoln.ac.nz/study/qualifications/bachelor-of-landscape-architecture"),
        ],
    },
    # --- AUSTRALIAN GROUP OF EIGHT ---
    {
        "university": "University of Melbourne",
        "country": "AU",
        "degrees": [
            ("Bachelor of Biomedicine", "https://study.unimelb.edu.au/find/courses/undergraduate/bachelor-of-biomedicine/entry-requirements/"),
            ("Bachelor of Science", "https://study.unimelb.edu.au/find/courses/undergraduate/bachelor-of-science/entry-requirements/"),
            ("Bachelor of Commerce", "https://study.unimelb.edu.au/find/courses/undergraduate/bachelor-of-commerce/entry-requirements/"),
            ("Bachelor of Arts", "https://study.unimelb.edu.au/find/courses/undergraduate/bachelor-of-arts/entry-requirements/"),
            ("Bachelor of Engineering (Honours)", "https://study.unimelb.edu.au/find/courses/undergraduate/bachelor-of-engineering-honours/entry-requirements/"),
        ],
    },
    {
        "university": "Australian National University",
        "country": "AU",
        "degrees": [
            ("B Engineering (Honours)", "https://programsandcourses.anu.edu.au/2026/program/BENG"),
            ("B Commerce", "https://programsandcourses.anu.edu.au/2026/program/BCOM"),
            ("B Science", "https://programsandcourses.anu.edu.au/2026/program/BSC"),
            ("B Arts", "https://programsandcourses.anu.edu.au/2026/program/BARTS"),
            ("B Laws (Honours)", "https://programsandcourses.anu.edu.au/2026/program/BLAWS"),
            ("B Advanced Computing (Honours)", "https://programsandcourses.anu.edu.au/2026/program/BACOM"),
        ],
    },
    {
        "university": "University of Sydney",
        "country": "AU",
        "degrees": [
            ("B Engineering (Honours)", "https://www.sydney.edu.au/courses/courses/uc/bachelor-of-engineering-honours.html"),
            ("B Commerce", "https://www.sydney.edu.au/courses/courses/uc/bachelor-of-commerce.html"),
            ("B Science", "https://www.sydney.edu.au/courses/courses/uc/bachelor-of-science.html"),
            ("B Arts", "https://www.sydney.edu.au/courses/courses/uc/bachelor-of-arts.html"),
            ("B Laws", "https://www.sydney.edu.au/courses/courses/uc/bachelor-of-laws.html"),
        ],
    },
    {
        "university": "University of Queensland",
        "country": "AU",
        "degrees": [
            ("BE(Hons)", "https://my.uq.edu.au/programs-course-level/requirements/program/2007/2026"),
            ("BCom", "https://my.uq.edu.au/programs-course-level/requirements/program/2040/2026"),
            ("BSc", "https://my.uq.edu.au/programs-course-level/requirements/program/2000/2026"),
            ("BA", "https://my.uq.edu.au/programs-course-level/requirements/program/2002/2026"),
            ("LLB(Hons)", "https://my.uq.edu.au/programs-course-level/requirements/program/2453/2026"),
        ],
    },
    {
        "university": "UNSW Sydney",
        "country": "AU",
        "degrees": [
            ("B Engineering (Honours)", "https://www.unsw.edu.au/study/undergraduate/bachelor-of-engineering-honours"),
            ("B Commerce", "https://www.unsw.edu.au/study/undergraduate/bachelor-of-commerce"),
            ("B Science", "https://www.unsw.edu.au/study/undergraduate/bachelor-of-science"),
            ("B Laws", "https://www.unsw.edu.au/study/undergraduate/bachelor-of-laws"),
        ],
    },
    {
        "university": "Monash University",
        "country": "AU",
        "degrees": [
            ("B Engineering (Honours)", "https://www.monash.edu/study/courses/find-a-course/2026/engineering-e3001"),
            ("B Commerce", "https://www.monash.edu/study/courses/find-a-course/2026/commerce-b2001"),
            ("B Science", "https://www.monash.edu/study/courses/find-a-course/2026/science-s3001"),
            ("B Laws", "https://www.monash.edu/study/courses/find-a-course/2026/laws-l3002"),
        ],
    },
    {
        "university": "University of Western Australia",
        "country": "AU",
        "degrees": [
            ("B Engineering (Honours)", "https://www.uwa.edu.au/study/courses/bachelor-of-engineering-honours"),
            ("B Commerce", "https://www.uwa.edu.au/study/courses/bachelor-of-commerce"),
            ("B Science", "https://www.uwa.edu.au/study/courses/bachelor-of-science"),
            ("B Arts", "https://www.uwa.edu.au/study/courses/bachelor-of-arts"),
            ("B Laws", "https://www.uwa.edu.au/study/courses/juris-doctor"),
        ],
    },
    {
        "university": "University of Adelaide",
        "country": "AU",
        "degrees": [
            ("B Engineering (Honours)", "https://www.adelaide.edu.au/degree-finder/2026/beng-bachelorofengineering(honours).html"),
            ("B Commerce", "https://www.adelaide.edu.au/degree-finder/2026/bcom-bachelorofcommerce.html"),
            ("B Science", "https://www.adelaide.edu.au/degree-finder/2026/bsc-bachelorofscience.html"),
            ("B Laws", "https://www.adelaide.edu.au/degree-finder/2026/blaws-bacheloroflaws.html"),
            ("B Viticulture and Oenology", "https://www.adelaide.edu.au/degree-finder/2026/bvoe-bachelorofviticultureoenology.html"),
        ],
    },
]


try:
    from playwright_stealth import stealth_sync  # optional
    STEALTH = True
except Exception:
    STEALTH = False


def extract_entry_section(text: str) -> tuple[str, str]:
    """Try to isolate the entry requirements / admission section."""
    # Patterns that start an entry section
    markers = [
        r"(?i)(entry requirements|admission requirements|minimum entry|entry criteria|admission criteria)",
        r"(?i)(admission information|how to apply|application requirements)",
        r"(?i)(international students?.*entry|domestic students?.*entry)",
        r"(?i)(prerequisites?|assumed knowledge|recommended subjects)",
    ]
    # Find earliest marker
    best_start = -1
    for pat in markers:
        m = re.search(pat, text)
        if m:
            if best_start == -1 or m.start() < best_start:
                best_start = m.start()
    if best_start == -1:
        return text, "full_page"
    # Try to find a reasonable end: next major heading or a lot of whitespace
    remaining = text[best_start:]
    # Cut at obvious next section headings
    end_pat = re.compile(r"(?i)\n\s*(fees|scholarships|career|course structure|course map|subjects|study plan|why study|apply now|contact|related courses)\s*\n", re.MULTILINE)
    end_m = end_pat.search(remaining)
    section = remaining[:end_m.start()] if end_m else remaining[:4000]
    return section, "entry_section"


def extract_snippets(text: str) -> dict[str, list[str]]:
    sentences = re.split(r'(?<=[.!?])\s+', text.replace('\n', ' '))
    out: dict[str, list[str]] = {"all": [], "ncea": [], "ib": [], "cambridge": [], "atar": [], "rank_score": [], "prerequisites": [], "general": []}
    for s in sentences:
        s = re.sub(r'\s+', ' ', s).strip()
        if not s or len(s) < 30 or len(s) > 400:
            continue
        lower = s.lower()
        # Must contain a relevant keyword
        relevant = any(k in lower for k in (
            "ncea", "rank score", "rank points", "ib", "international baccalaureate",
            "cambridge", "a-level", "a level", "alevel", "atar", "australian tertiary",
            "university entrance", "entry requirement", "admission requirement",
            "prerequisite", "assumed knowledge", "recommended subject", "level 3",
            "selection rank", "guaranteed entry",
        ))
        if not relevant:
            continue
        out["all"].append(s)
        if any(k in lower for k in ("ncea", "rank score", "rank points", "university entrance")):
            out["ncea"].append(s)
        if any(k in lower for k in ("ib", "international baccalaureate")):
            out["ib"].append(s)
        if any(k in lower for k in ("cambridge", "a-level", "a level", "alevel")):
            out["cambridge"].append(s)
        if "atar" in lower or "selection rank" in lower:
            out["atar"].append(s)
        if any(k in lower for k in ("prerequisite", "assumed knowledge", "recommended subject", "level 3")):
            out["prerequisites"].append(s)
    return out


def scrape(url: str, page, context) -> dict[str, Any]:
    result: dict[str, Any] = {"url": url, "status": None, "title": None, "markdown": "", "entry_section": "", "snippets": {}, "error": None}
    try:
        resp = page.goto(url, wait_until="networkidle", timeout=35000)
        result["status"] = resp.status if resp else None
        # Accept/dismiss cookie banners
        try:
            page.evaluate(
                """() => {
                    const selectors = [
                        'button[id*="accept"]', 'button[class*="accept"]', '[class*="cookie"] button',
                        '[id*="cookie"] button', '[class*="consent"] button', 'button:has-text("Accept")',
                        'button:has-text("Agree")', 'button:has-text("Continue")', 'button:has-text("OK")'
                    ];
                    for (const s of selectors) {
                        for (const el of document.querySelectorAll(s)) {
                            if (el.offsetParent !== null) { try { el.click(); } catch(e){} }
                        }
                    }
                }"""
            )
        except Exception:
            pass
        page.wait_for_timeout(2500)
        # Try to expand tabs / accordions labelled entry/admission
        tab_selectors = [
            "button:has-text('Entry requirements')", "button:has-text('Admission')", "button:has-text('International students')",
            "a:has-text('Entry requirements')", "a:has-text('Admission')", "a:has-text('Requirements')",
            "[role='tab']:has-text('Entry')", "[role='tab']:has-text('Admission')", "[role='tab']:has-text('International')",
        ]
        for sel in tab_selectors:
            try:
                for tab in page.locator(sel).all()[:3]:
                    if tab.is_visible():
                        tab.click()
                        page.wait_for_timeout(800)
            except Exception:
                pass
        title = page.title()
        result["title"] = title
        # Extract main content
        best_text = ""
        for sel in ["main", "article", "[role='main']", ".content", "#content", "body"]:
            try:
                el = page.locator(sel).first
                if el.count():
                    txt = el.inner_text(timeout=5000)
                    if len(txt) > len(best_text):
                        best_text = txt
            except Exception:
                continue
        result["markdown"] = best_text.strip()[:12000]
        section, source = extract_entry_section(best_text)
        result["entry_section"] = section.strip()[:8000]
        result["section_source"] = source
        result["snippets"] = extract_snippets(section)
    except PWTimeoutError:
        result["error"] = "timeout"
    except Exception as e:
        result["error"] = str(e)
    return result


def is_useful(r: dict[str, Any]) -> bool:
    if r.get("error"):
        return False
    if r.get("status") and r["status"] >= 400:
        return False
    text = r.get("entry_section", "") or r.get("markdown", "")
    if len(text.strip()) < 200:
        return False
    snippets = r.get("snippets", {})
    return len(snippets.get("all", [])) >= 2


def main() -> int:
    log_lines = [f"Run started: {datetime.now(timezone.utc).isoformat()}"]
    final: list[dict[str, Any]] = []
    with sync_playwright() as p:
        browser = p.chromium.launch(
            headless=True,
            args=[
                "--disable-blink-features=AutomationControlled",
                "--no-sandbox",
                "--disable-dev-shm-usage",
                "--disable-extensions",
                "--disable-gpu",
            ],
        )
        context = browser.new_context(
            user_agent=(
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
            ),
            viewport={"width": 1366, "height": 768},
            locale="en-AU",
            timezone_id="Australia/Sydney",
        )
        if STEALTH:
            page = context.new_page()
            stealth_sync(page)
        total = sum(len(u["degrees"]) for u in TARGETS)
        processed = 0
        for uni in TARGETS:
            uni_name = uni["university"]
            for degree, url in uni["degrees"]:
                processed += 1
                print(f"[{processed}/{total}] {uni_name} – {degree}", flush=True)
                page = context.new_page()
                if STEALTH:
                    stealth_sync(page)
                raw = scrape(url, page, context)
                page.close()
                entry = {
                    "university": uni_name,
                    "country": uni["country"],
                    "degree": degree,
                    "url": url,
                    "scraped_at": datetime.now(timezone.utc).isoformat(),
                }
                entry.update(raw)
                entry["useful"] = is_useful(raw)
                final.append(entry)
                status = f"status={raw.get('status')} chars={len(raw.get('markdown',''))} entry_chars={len(raw.get('entry_section',''))} useful={entry['useful']}"
                if raw.get("error"):
                    status += f" error={raw['error']}"
                log_lines.append(f"{uni_name} | {degree}: {status}")
        browser.close()

    OUT_FILE.write_text(json.dumps(final, indent=2, ensure_ascii=False))
    LOG_FILE.write_text("\n".join(log_lines) + "\n")
    useful = sum(1 for e in final if e["useful"])
    print(f"\nWrote {len(final)} entries to {OUT_FILE}")
    print(f"Useful: {useful}/{len(final)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
