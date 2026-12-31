"""Synchronize the public website navigation without rewriting article bodies."""
from pathlib import Path
import argparse
import re
import sys
from sync_primary_footer import transform_footer, validate_footer
ROOT=Path(__file__).resolve().parent
PUBLIC={"aptitude","compare","about","advertise","blog","calculators","categories","contact","difference-between","disclaimer","english","exam-tools","full-forms","jee","jee-main","jee-advanced","ncert-solutions","periodic-table","privacy-policy","riddles","terms-conditions","worksheets","sitemap"}
TEMPLATE=(ROOT/"assets/components/primary-header.html").read_text(encoding="utf-8").strip()
CSS='<link rel="stylesheet" href="/assets/css/primary-header.css?v=2">'
JS='<script src="/assets/js/primary-header.js?v=5" defer></script>'
EDU=("/ncert-solutions/","/jee-main/","/jee-advanced/","/full-forms/","/blog/education/","/riddles/","/worksheets/","/english/","/difference-between/","/periodic-table/")
LINKS=("/calculators/","/exam-tools/","/compare/","/blog/","/about/","/contact/")
LEGACY=re.compile(r"menu-toggle|mobile-nav-panel|quick-search-btn|theme-toggle-btn|theme-btn|theme-icon|menu-btn|primary-nav|nav-links|nav-center|themeToggle|mobileNav|navToggle|menuToggle|themeButton|darkModeToggle|nav-menu|navbar-toggle",re.I)
SKIP=re.compile(r'<meta\b[^>]*(?:\bnoindex\b|http-equiv\s*=\s*["\']refresh)',re.I)
HEADER=re.compile(r'<header\b[^>]*id="cp-primary-header"[^>]*>[\s\S]*?</header>',re.I)
HEADER_LEGACY = re.compile(r'<div\b[^>]*data-cp-legacy-header[^>]*>\s*<header\b[^>]*>[\s\S]*?</header>', re.I)
def pages():
    yield ROOT/"index.html"
    for name in sorted(PUBLIC):
        if (ROOT/name).is_dir():
            yield from sorted((ROOT/name).rglob("*.html"))
def render(path):
    rel=path.relative_to(ROOT).as_posix()
    url="/" if rel=="index.html" else "/"+re.sub(r"(?:index\.html|\.html)$","",rel)
    if not url.endswith("/"): url+="/"
    edu=next((p for p in EDU if url.startswith(p)),None)
    active=edu or ("/calculators/" if url.startswith("/categories/") else "/" if url=="/" else next((p for p in LINKS if url.startswith(p)),None))
    markup=TEMPLATE
    if active:
        markup=re.sub(r'href="'+re.escape(active)+r'"(?=>[^<]+</a>)','href="'+active+'" aria-current="page"',markup,count=1)
    if edu or url=="/jee/": markup=markup.replace('class="cp-header-education"','class="cp-header-education is-current"')
    return markup
def has_home_controls(source, path):
    return path == ROOT/"index.html" and 'data-cp-header="home"' in source

def transform(source,path):
    if SKIP.search(source): return source
    # The homepage controller owns its search, bookmarks, theme and mobile menu.
    if has_home_controls(source, path):
        return transform_footer(source).replace('src="/logo.png" width="44" height="44"', 'src="/assets/home-v8/logo-v8.webp" width="44" height="44"')
    if HEADER.search(source):
        result=HEADER.sub(lambda _:render(path),source,count=1)
    else:
        body=re.search(r'<body\b[^>]*>',source,re.I)
        if not body or not re.search(r'</head>',source,re.I): return source
        start=body.end()
        post=source[start:]
        h=re.search(r'<header\b[^>]*>[\s\S]*?</header>',post,re.I)
        main=re.search(r'<main\b',post,re.I)
        inline="\n".join(code for attrs,code in re.findall(r'<script\b([^>]*)>([\s\S]*?)</script>',source,re.I) if not re.search(r'\bsrc\s*=|application/ld\+json',attrs,re.I))
        markup=render(path)
        if h and (not main or h.start()<main.start()) and re.search(r'<nav\b|logo|brand|CalcuPortal',h.group(),re.I):
            old=h.group()
            # Keep old control IDs only when an inline controller still requires them.
            shim=('<div data-cp-legacy-header hidden inert aria-hidden="true" style="display:none!important">'+old+'</div>') if LEGACY.search(inline) else ''
            result=source[:start+h.start()]+markup+shim+source[start+h.end():]
        else:
            result=source[:start]+markup+source[start:]
    # Some pages keep the original header hidden for legacy menu controls.
    if "data-cp-legacy-header" in result:
        def label_legacy_logo(match):
            return re.sub(
                r'<img\b(?=[^>]*\ssrc="/logo\.png")[^>]*>',
                lambda image: image.group().replace(' alt=""', ' alt="CalcuPortal logo"'),
                match.group(), flags=re.I,
            )
        result = HEADER_LEGACY.sub(label_legacy_logo, result)
    # Insert footer CSS before normalizing the header script so repeated runs are stable.
    result = transform_footer(result)
    # Keep only the current shared script version on generated pages.
    result=re.sub(r'<script src="/assets/js/primary-header\.js\?v=\d+" defer></script>', "", result)
    extra=(" " if CSS not in result else "")+(CSS if CSS not in result else "")+(JS if JS not in result else "")
    result = re.sub(r'</head>',extra+'</head>',result,count=1,flags=re.I) if extra else result
    return result
def validate(source,path):
    if SKIP.search(source): return False
    home = has_home_controls(source, path)
    if source.count('id="cp-primary-header"')!=1 or (not home and (CSS not in source or JS not in source)):
        raise ValueError(f"Missing or duplicate canonical navigation: {path}")
    header=HEADER.search(source).group()
    if home:
        for control in ("nav", "hamb", "education", "saved", "mode"):
            if header.count(f'id="{control}"') != 1:
                raise ValueError(f"Missing or duplicate homepage control {control}: {path}")
    for url in ("/","/calculators/","/exam-tools/",*EDU,"/compare/","/blog/","/about/","/contact/"):
        if f'href="{url}"' not in header: raise ValueError(f"Missing destination {url}: {path}")
    validate_footer(source,path)
    return True
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--check",action="store_true")
    args=parser.parse_args()
    checked=changed=skipped=0
    for path in pages():
        old=path.read_text(encoding="utf-8-sig")
        new=transform(old,path)
        if validate(new,path): checked+=1
        else: skipped+=1
        if transform(new,path)!=new: raise ValueError(f"Non-idempotent navigation: {path}")
        if old!=new:
            changed+=1
            if not args.check: path.write_text(new,encoding="utf-8")
    print(f"Primary navigation: {checked} public pages checked, {skipped} redirect/noindex pages skipped, {changed} {'need updates' if args.check else 'updated'}.")
    if args.check and changed: sys.exit(1)
if __name__=="__main__": main()
