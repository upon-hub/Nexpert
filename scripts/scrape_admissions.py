#!/home/mia/scraper-venv/bin/python3
"""
scrape_admissions.py
Scrape 2026/2027 undergraduate bachelor entry requirement pages for Nexpert's
NZ Top 8 + Australian Group of Eight universities.

Outputs:
  /home/mia/nexpert/data/scraped_admissions.json   (raw text per page)
  /home/mia/nexpert/data/scraped_admissions.log    (run log)

Uses Playwright (chromium headless). No external API key needed.
Run on forecast-vm where it was installed:
  /home/mia/scraper-venv/bin/python3 /home/mia/nexpert/scripts/scrape_admissions.py
"""

import json
import re
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any
from urllib.parse import urljoin, urlparse

from playwright.sync_api import sync_playwright, TimeoutError as PWTimeoutError

ROOT = Path("/home/mia/nexpert")
OUT_DIR = ROOT / "data"
OUT_FILE = OUT_DIR / "scraped_admissions.json"
LOG_FILE = OUT_DIR / "scraped_admissions.log"

OUT_DIR.mkdir(parents=True, exist_ok=True)

# Degree targets per university. Values are (degree_label, official_url).
# Pages selected are the public "admission requirements" / "entry requirements"
# landing pages for each programme.
TARGETS: list[dict[str, Any]] = [
    # --- NZ TOP 8 ---
    {
        "university": "University of Auckland",
        "country": "NZ",
        "base_url": "https://www.auckland.ac.nz",
        "degrees": [
            ("BE(Hons)", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/engineering-honours/bachelor-of-engineering-honours-be-hons/undergraduate-admission.html"),
            ("MBChB", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/medicine-and-bachelor-of-surgery/bachelor-of-medicine-and-bachelor-of-surgery/undergraduate-admission.html"),
            ("LLB", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/laws/bachelor-of-laws/undergraduate-admission.html"),
            ("BCom", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/commerce/bachelor-of-commerce/undergraduate-admission.html"),
            ("BSc", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/science/bachelor-of-science/undergraduate-admission.html"),
            ("BA", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/arts/bachelor-of-arts/undergraduate-admission.html"),
            ("BProp", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/property/bachelor-of-property/undergraduate-admission.html"),
            ("BDes", "https://www.auckland.ac.nz/en/study/study-options/find-a-study-option/design/bachelor-of-design/undergraduate-admission.html"),
        ],
    },
    {
        "university": "University of Otago",
        "country": "NZ",
        "base_url": "https://www.otago.ac.nz",
        "degrees": [
            ("Health Sciences First Year", "https://www.otago.ac.nz/healthsciences/study/undergraduate/health-sciences-first-year"),
            ("MBChB", "https://www.otago.ac.nz/medicine/study/undergraduate/mbbs/admissions"),
            ("BCom", "https://www.otago.ac.nz/commerce/study/undergraduate/bachelor-of-commerce"),
            ("BSc", "https://www.otago.ac.nz/science/study/undergraduate/degrees/bachelor-of-science"),
            ("BA", "https://www.otago.ac.nz/humanities/study/undergraduate/degrees/bachelor-of-arts"),
            ("LLB", "https://www.otago.ac.nz/law/study/undergraduate/bachelor-of-laws"),
            ("BAppSc", "https://www.otago.ac.nz/science/study/undergraduate/degrees/bachelor-of-applied-science"),
        ],
    },
    {
        "university": "Victoria University of Wellington",
        "country": "NZ",
        "base_url": "https://www.wgtn.ac.nz",
        "degrees": [
            ("LLB", "https://www.wgtn.ac.nz/law/study/undergraduate-law"),
            ("BCom", "https://www.wgtn.ac.nz/commerce/study/undergraduate"),
            ("BSc", "https://www.wgtn.ac.nz/science/study/undergraduate"),
            ("BA", "https://www.wgtn.ac.nz/arts/study/undergraduate"),
            ("BArch", "https://www.wgtn.ac.nz/architecture/study/undergraduate"),
            ("BE(Hons)", "https://www.wgtn.ac.nz/engineering/study/undergraduate"),
            ("BCA", "https://www.wgtn.ac.nz/cacr/study/bachelor-of-cultural-anthropology"),
        ],
    },
    {
        "university": "University of Canterbury",
        "country": "NZ",
        "base_url": "https://www.canterbury.ac.nz",
        "degrees": [
            ("BE(Hons)", "https://www.canterbury.ac.nz/engineering/study/qualifications/bachelor-engineering-honours"),
            ("BCom", "https://www.canterbury.ac.nz/business/study/qualifications/bachelor-commerce"),
            ("BSc", "https://www.canterbury.ac.nz/science/study/qualifications/bachelor-science"),
            ("BA", "https://www.canterbury.ac.nz/arts/study/qualifications/bachelor-arts"),
            ("LLB", "https://www.canterbury.ac.nz/law/study/qualifications/bachelor-laws"),
        ],
    },
    {
        "university": "Massey University",
        "country": "NZ",
        "base_url": "https://www.massey.ac.nz",
        "degrees": [
            ("BVSc", "https://www.massey.ac.nz/massey/learning/qualifications/qualification.cfm?qual_code=BVSC"),
            ("BAgriCommerce", "https://www.massey.ac.nz/massey/learning/qualifications/qualification.cfm?qual_code=BAGRIBUS"),
            ("BCom", "https://www.massey.ac.nz/massey/learning/qualifications/qualification.cfm?qual_code=BCOM"),
            ("BSc", "https://www.massey.ac.nz/massey/learning/qualifications/qualification.cfm?qual_code=BSC"),
            ("BA", "https://www.massey.ac.nz/massey/learning/qualifications/qualification.cfm?qual_code=BA"),
            ("BDes", "https://www.massey.ac.nz/massey/learning/qualifications/qualification.cfm?qual_code=BDES"),
            ("BAV", "https://www.massey.ac.nz/massey/learning/qualifications/qualification.cfm?qual_code=BAV"),
        ],
    },
    {
        "university": "University of Waikato",
        "country": "NZ",
        "base_url": "https://www.waikato.ac.nz",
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
        "base_url": "https://www.aut.ac.nz",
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
        "base_url": "https://www.lincoln.ac.nz",
        "degrees": [
            ("BAgSci", "https://www.lincoln.ac.nz/study/qualifications/bachelor-of-agricultural-science"),
            ("BAgCommerce", "https://www.lincoln.ac.nz/study/qualifications/bachelor-of-agribusiness-and-food-marketing"),
            ("BEnvMgmt", "https://www.lincoln.ac.nz/study/qualifications/bachelor-of-environmental-management-and-planning"),
            ("BLArch", "https://www.lincoln.ac.nz/study/qualifications/bachelor-of-landscape-architecture"),
            ("BCom", "https://www.lincoln.ac.nz/study/qualifications/bachelor-of-commerce"),
        ],
    },
    # --- AUSTRALIAN GROUP OF EIGHT ---
    {
        "university": "University of Melbourne",
        "country": "AU",
        "base_url": "https://study.unimelb.edu.au",
        "degrees": [
            ("Bachelor of Biomedicine", "https://study.unimelb.edu.au/find/study-areas/biomedicine-and-dentistry/undergraduate-degrees/bachelor-of-biomedicine/entry-requirements"),
            ("Bachelor of Science", "https://study.unimelb.edu.au/find/study-areas/science-and-mathematics/undergraduate-degrees/bachelor-of-science/entry-requirements"),
            ("Bachelor of Commerce", "https://study.unimelb.edu.au/find/study-areas/business-and-economics/undergraduate-degrees/bachelor-of-commerce/entry-requirements"),
            ("Bachelor of Arts", "https://study.unimelb.edu.au/find/study-areas/arts/undergraduate-degrees/bachelor-of-arts/entry-requirements"),
            ("Bachelor of Engineering (Honours)", "https://study.unimelb.edu.au/find/study-areas/engineering/undergraduate-degrees/bachelor-of-engineering-honours/entry-requirements"),
        ],
    },
    {
        "university": "Australian National University",
        "country": "AU",
        "base_url": "https://programsandcourses.anu.edu.au",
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
        "base_url": "https://www.sydney.edu.au",
        "degrees": [
            ("B Engineering (Honours)", "https://www.sydney.edu.au/courses/courses/uc/bachelor-of-engineering-honours.html"),
            ("B Commerce", "https://www.sydney.edu.au/courses/courses/uc/bachelor-of-commerce.html"),
            ("B Science", "https://www.sydney.edu.au/courses/courses/uc/bachelor-of-science.html"),
            ("B Arts", "https://www.sydney.edu.au/courses/courses/uc/bachelor-of-arts.html"),
            ("B Laws", "https://www.sydney.edu.au/courses/courses/uc/bachelor-of-laws.html"),
            ("B Advanced Studies", "https://www.sydney.edu.au/courses/courses/uc/bachelor-of-advanced-studies.html"),
        ],
    },
    {
        "university": "University of Queensland",
        "country": "AU",
        "base_url": "https://my.uq.edu.au",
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
        "base_url": "https://www.unsw.edu.au",
        "degrees": [
            ("B Engineering (Honours)", "https://www.unsw.edu.au/study/undergraduate/bachelor-of-engineering-honours"),
            ("B Commerce", "https://www.unsw.edu.au/study/undergraduate/bachelor-of-commerce"),
            ("B Science", "https://www.unsw.edu.au/study/undergraduate/bachelor-of-science"),
            ("B Laws", "https://www.unsw.edu.au/study/undergraduate/bachelor-of-laws"),
            ("B Advanced Science (Honours)", "https://www.unsw.edu.au/study/undergraduate/bachelor-of-advanced-science-honours"),
        ],
    },
    {
        "university": "Monash University",
        "country": "AU",
        "base_url": "https://www.monash.edu",
        "degrees": [
            ("B Engineering (Honours)", "https://www.monash.edu/study/courses/find-a-course/2026/engineering-e3001?international=true"),
            ("B Commerce", "https://www.monash.edu/study/courses/find-a-course/2026/commerce-b2001?international=true"),
            ("B Science", "https://www.monash.edu/study/courses/find-a-course/2026/science-s3001?international=true"),
            ("B Laws", "https://www.monash.edu/study/courses/find-a-course/2026/laws-l3002?international=true"),
            ("B Pharmaceutical Science", "https://www.monash.edu/study/courses/find-a-course/2026/pharmaceutical-science-p3001?international=true"),
        ],
    },
    {
        "university": "University of Western Australia",
        "country": "AU",
        "base_url": "https://www.uwa.edu.au",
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
        "base_url": "https://www.adelaide.edu.au",
        "degrees": [
            ("B Engineering (Honours)", "https://www.adelaide.edu.au/degree-finder/2026/beng-bachelorofengineering(honours).html"),
            ("B Commerce", "https://www.adelaide.edu.au/degree-finder/2026/bcom-bachelorofcommerce.html"),
            ("B Science", "https://www.adelaide.edu.au/degree-finder/2026/bsc-bachelorofscience.html"),
            ("B Laws", "https://www.adelaide.edu.au/degree-finder/2026/blaws-bacheloroflaws.html"),
            ("B Viticulture and Oenology", "https://www.adelaide.edu.au/degree-finder/2026/bvoe-bachelorofviticultureoenology.html"),
        ],
    },
]


def is_page_useful(text: str) -> bool:
    """Return False if the page is clearly a generic landing / 404 / no requirements."""
    lower = text.lower()
    if len(text.strip()) < 400:
        return False
    # Reject generic faculty landing pages that don't list entry requirements.
    bad_signals = [
        "page not found",
        "we can't find",
        "access denied",
        "site maintenance",
        "no results",
        "undergraduate study",
        "why study",
    ]
    return not any(s in lower for s in bad_signals)


def scrape_page(url: str, context) -> dict[str, Any]:
    page = context.new_page()
    result: dict[str, Any] = {
        "url": url,
        "status": None,
        "title": None,
        "markdown": "",
        "links": [],
        "error": None,
    }
    try:
        response = page.goto(url, wait_until="domcontentloaded", timeout=30000)
        result["status"] = response.status if response else None
        # Try to dismiss common cookie banners so body content isn't masked.
        try:
            page.evaluate(
                """() => {
                    const selectors = [
                        '[id*="cookie"]', '[class*="cookie"]', '[id*="consent"]', '[class*="consent"]',
                        'button[class*="accept"]', 'button[id*="accept"]'
                    ];
                    for (const s of selectors) {
                        for (const el of document.querySelectorAll(s)) {
                            if (el.offsetParent !== null && (el.textContent || '').match(/accept|agree|continue|ok|yes|i understand/i)) {
                                el.click();
                            }
                        }
                    }
                }"""
            )
        except Exception:
            pass
        # Wait for any content.
        page.wait_for_timeout(2000)
        # Try to get main content element first.
        selectors = ["main", "article", "[role='main']", ".content", "#content", "body"]
        best_text = ""
        best_title = page.title()
        for sel in selectors:
            try:
                el = page.locator(sel).first
                if el.count():
                    txt = el.inner_text(timeout=5000)
                    if len(txt) > len(best_text):
                        best_text = txt
            except Exception:
                continue
        result["title"] = best_title
        result["markdown"] = best_text.strip()
        # Find any on-page links containing admission/requirement words.
        try:
            links = page.eval_on_selector_all(
                "a[href]",
                """els => els
                    .map(a => ({text: (a.innerText || '').trim().slice(0, 120), href: a.href}))
                    .filter(x => /admission|requirement|entry|apply|international|ncea|atar|ib|cambridge|alevel/i.test(x.text))""",
            )
            result["links"] = links[:10]
        except Exception:
            pass
    except PWTimeoutError:
        result["error"] = "timeout"
    except Exception as e:
        result["error"] = str(e)
    finally:
        page.close()
    return result


def extract_requirement_snippets(text: str) -> dict[str, list[str]]:
    """Pull sentences that mention NCEA, IB, Cambridge, ATAR, rank score, etc."""
    out: dict[str, list[str]] = {"all": [], "ncea": [], "ib": [], "cambridge": [], "atar": [], "rank_score": [], "prerequisites": []}
    # Split into sentences.
    sentences = re.split(r'(?<=[.!?])\s+', text)
    for s in sentences:
        s = re.sub(r'\s+', ' ', s).strip()
        if not s or len(s) > 500:
            continue
        lower = s.lower()
        if any(k in lower for k in (
            "ncea", "new zealand", "rank score", "rank points",
            "ib", "international baccalaureate",
            "cambridge", "a-level", "a level", "alevel",
            "atar", "australian tertiary",
        )):
            out["all"].append(s)
        if "ncea" in lower or "rank score" in lower or "rank points" in lower:
            out["ncea"].append(s)
        if "ib" in lower or "international baccalaureate" in lower:
            out["ib"].append(s)
        if "cambridge" in lower or "a-level" in lower or "a level" in lower:
            out["cambridge"].append(s)
        if "atar" in lower:
            out["atar"].append(s)
        if any(p in lower for p in ("prerequisite", "assumed knowledge", "recommended", "required subject", "level 3")):
            out["prerequisites"].append(s)
    return out


def main() -> int:
    log_lines: list[str] = [f"Run started: {datetime.now(timezone.utc).isoformat()}"]
    final: list[dict[str, Any]] = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            user_agent=(
                "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/120.0.0.0 Safari/537.36"
            ),
            viewport={"width": 1280, "height": 800},
            locale="en-AU",
        )
        total = sum(len(u["degrees"]) for u in TARGETS)
        processed = 0
        for uni in TARGETS:
            uni_name = uni["university"]
            for degree_label, url in uni["degrees"]:
                processed += 1
                print(f"[{processed}/{total}] {uni_name} – {degree_label}", flush=True)
                entry = {
                    "university": uni_name,
                    "country": uni["country"],
                    "degree": degree_label,
                    "url": url,
                    "scraped_at": datetime.now(timezone.utc).isoformat(),
                }
                raw = scrape_page(url, context)
                entry.update(raw)
                entry["snippets"] = extract_requirement_snippets(raw.get("markdown", ""))
                entry["useful"] = is_page_useful(raw.get("markdown", ""))
                final.append(entry)
                status_note = f"status={raw.get('status')} chars={len(raw.get('markdown',''))} useful={entry['useful']}"
                if raw.get("error"):
                    status_note += f" error={raw['error']}"
                log_lines.append(f"{uni_name} | {degree_label}: {status_note}")
        browser.close()

    OUT_FILE.write_text(json.dumps(final, indent=2, ensure_ascii=False))
    LOG_FILE.write_text("\n".join(log_lines) + "\n")
    print(f"\nWrote {len(final)} entries to {OUT_FILE}")
    print(f"Log written to {LOG_FILE}")
    useful_count = sum(1 for e in final if e.get("useful"))
    print(f"Useful pages: {useful_count}/{len(final)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
