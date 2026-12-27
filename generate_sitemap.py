"""Generate CalcuPortal's sitemap index and disjoint, directory-scoped URL sets."""
from argparse import ArgumentParser
from datetime import date
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
from urllib.parse import urljoin, quote
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parent
BASE = "https://www.calcuportal.com/"
NS = "http://www.sitemaps.org/schemas/sitemap/0.9"
SECTIONS = ("aptitude", "blog", "calculators", "compare", "difference-between", "english", "exam-tools", "full-forms",
            "jee-main", "ncert-solutions", "periodic-table", "riddles", "worksheets")
EXCLUDED = {"admin", "assets", "cms", "node_modules", "vendor", "css", "js", "tests"}
EXCLUDED_FILES = {"404.html", "category-template.html"}


class Metadata(HTMLParser):
    def __init__(self):
        super().__init__()
        self.blocked = False
        self.canonicals = []

    def handle_starttag(self, tag, attrs):
        a = {k: (v or "").strip() for k, v in attrs}
        if tag == "meta":
            if a.get("name", "").lower() in ("robots", "googlebot"):
                values = re.split(r"[,;\s]+", a.get("content", "").lower())
                self.blocked |= bool({"noindex", "none"}.intersection(values))
            if a.get("http-equiv", "").lower() == "refresh":
                self.blocked = True
        if tag == "link" and "canonical" in a.get("rel", "").lower().split():
            self.canonicals.append(a.get("href", ""))


def public_url(path, root):
    rel = path.relative_to(root)
    if path.name in EXCLUDED_FILES or path.is_symlink():
        return None
    if any(part.startswith(".") or part in EXCLUDED for part in rel.parts):
        return None
    if path.name == "index.html":
        route = rel.as_posix()[:-len("index.html")]
    elif (path.with_suffix("") / "index.html").is_file():
        return None
    else:
        route = rel.with_suffix("").as_posix()
    url = BASE + quote(route, safe="/-._~")
    meta = Metadata()
    source = path.read_text(encoding="utf-8-sig")
    meta.feed(re.split(r"</head\s*>", source, maxsplit=1, flags=re.I)[0])
    meta.close()
    if meta.blocked:
        return None
    if any(not href or urljoin(url, href) != url for href in meta.canonicals):
        print(f"Excluded noncanonical path: {rel}")
        return None
    return url


def modification_dates(root):
    # One history walk instead of an individual Git process for every page.
    # Do not redate the entire site after a shared navigation refresh.
    try:
        log = subprocess.check_output(
            ["git", "log", "--no-merges", "--no-renames", "--diff-filter=AM",
             "--format=:%cs %s", "--name-only", "--", "*.html"], cwd=root,
            text=True, errors="replace", stderr=subprocess.DEVNULL)
    except (OSError, subprocess.CalledProcessError):
        return {}
    dates = {}
    stamp = None
    for line in log.splitlines():
        if line.startswith(":"):
            stamp = line[1:11]
            if line[12:].startswith("chore: synchronize public headers and footers"):
                stamp = None
        elif stamp and line.endswith(".html"):
            dates.setdefault(line, stamp)
    return dates


def serialize(kind, locations):
    root = ET.Element(kind, xmlns=NS)
    for url, modified in sorted(locations.items()):
        item = ET.SubElement(root, "sitemap" if kind == "sitemapindex" else "url")
        ET.SubElement(item, "loc").text = url
        if modified:
            ET.SubElement(item, "lastmod").text = date.fromisoformat(modified).isoformat()
    ET.indent(root)
    data = '<?xml version="1.0" encoding="UTF-8"?>\n' + ET.tostring(root, encoding="unicode") + "\n"
    if not locations or len(locations) > 50000 or len(data.encode()) > 52428800:
        raise ValueError(f"Invalid {kind} size ({len(locations)} entries)")
    return data


def split_maps(pages):
    if BASE not in pages:
        raise ValueError("Missing public homepage")
    groups = {"sitemap-main.xml": {}}
    for section in SECTIONS:
        groups[section + "/sitemap.xml"] = {}
    for url, stamp in pages.items():
        if not url.startswith(BASE) or "?" in url or "#" in url:
            raise ValueError(f"Invalid URL: {url}")
        first = url[len(BASE):].split("/", 1)[0]
        name = first + "/sitemap.xml" if first in SECTIONS else "sitemap-main.xml"
        groups[name][url] = stamp
    outputs = {key: serialize("urlset", group) for key, group in groups.items()}
    outputs["sitemap.xml"] = serialize("sitemapindex", {BASE + k: None for k in groups})
    return outputs


def build(root):
    dates = modification_dates(root)
    pages = {}
    for path in sorted(root.rglob("*.html")):
        url = public_url(path, root)
        if url:
            if url in pages:
                raise ValueError(f"Duplicate page: {url}")
            pages[url] = dates.get(path.relative_to(root).as_posix())
    return split_maps(pages)


def main():
    parser = ArgumentParser()
    parser.add_argument("--check", action="store_true")
    check = parser.parse_args().check
    outputs = build(ROOT)
    changed = []
    for name, data in outputs.items():
        path = ROOT / name
        if not path.exists() or path.read_text(encoding="utf-8") != data:
            changed.append(name)
            if not check:
                path.parent.mkdir(exist_ok=True, parents=True)
                path.write_text(data, encoding="utf-8")
        print(name, data.count("<url>") if name != "sitemap.xml" else data.count("<sitemap>"))
    if check and changed:
        raise SystemExit("Stale sitemaps: " + ", ".join(changed))


if __name__ == "__main__":
    main()
