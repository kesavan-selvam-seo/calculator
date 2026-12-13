"""Synchronize shared site footer links while preserving page content and legacy IDs."""
from pathlib import Path
import re
from datetime import date

ROOT = Path(__file__).resolve().parent
TEMPLATE = (ROOT / "assets/components/primary-footer.html").read_text(encoding="utf-8").strip()
CSS = '<link rel="stylesheet" href="/assets/css/primary-footer.css?v=1">'
FOOTER = re.compile(r'<footer\b[^>]*>[\s\S]*?</footer>', re.I)
CANONICAL = re.compile(r'<footer\b[^>]*id="cp-primary-footer"[^>]*>[\s\S]*?</footer>', re.I)
ID = re.compile(r'\bid\s*=\s*["\']([^"\']+)["\']', re.I)
YEAR_IDS = {"year", "current-year", "footer-year", "footerYear"}
URLS = set(re.findall(r'href="([^"]+)"', TEMPLATE))

def transform_footer(source):
    if not re.search(r'</head>', source, re.I) or not re.search(r'</body>', source, re.I):
        return source
    main_ends = list(re.finditer(r'</main\s*>', source, re.I))
    boundary = main_ends[-1].end() if main_ends else 0
    canonical = CANONICAL.search(source)
    candidates = [m for m in FOOTER.finditer(source) if m.start() >= boundary]
    old = canonical or (candidates[-1] if candidates else None)
    old_ids = set(ID.findall(old.group())) if old else set()
    # Keep custom footers with application controls; do not remove their IDs or contents.
    if old and not canonical and old_ids - YEAR_IDS:
        old = None
        old_ids = set()
    markup = TEMPLATE.replace('data-cpf-year>2026', f'data-cpf-year>{date.today().year}')
    if old_ids & YEAR_IDS:
        year_ids = sorted(old_ids & YEAR_IDS)
        markup = markup.replace('data-cpf-year>', f'data-cpf-year id="{year_ids[0]}">', 1)
        extra = ''.join(f'<span id="{x}" hidden>{date.today().year}</span>' for x in year_ids[1:])
        markup = markup.replace('</footer>', extra + '</footer>', 1)
    if old:
        result = source[:old.start()] + markup + source[old.end():]
    else:
        result = re.sub(r'</body>', lambda _: markup + '</body>', source, count=1, flags=re.I)
    if CSS not in result:
        result = re.sub(r'</head>', lambda _: CSS + '</head>', result, count=1, flags=re.I)
    return result

def validate_footer(source, path):
    if not re.search(r'</head>', source, re.I) or not re.search(r'</body>', source, re.I):
        return
    found = CANONICAL.findall(source)
    if len(found) != 1 or CSS not in source:
        raise ValueError(f"Missing or duplicate shared footer: {path}")
    links = re.findall(r'href="([^"]+)"', found[0])
    if len(links) != len(set(links)) or set(links) != URLS:
        raise ValueError(f"Invalid footer links: {path}")
