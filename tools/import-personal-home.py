#!/usr/bin/env python3
"""Import the personal site from a checkout of nimania/nimaafsharnaderi.

Usage: python3 tools/import-personal-home.py <path-to-nimaafsharnaderi>
Home -> /, about/ -> /nima/, social-responsibility/ keeps its path (the existing /about/ belongs to Nima Diner and stays).
"""
import pathlib, re, shutil, sys

src = pathlib.Path(sys.argv[1])
root = pathlib.Path(__file__).resolve().parent.parent
OLD, NEW = "https://nimania.github.io/nimaafsharnaderi", "https://nimania.net"
VERIFY = '<meta name="google-site-verification" content="Dn8BoEITUIXrF7N1QXzz99mTvFvtI5sfz9t4YTVo38Q">'


def convert(html, home, robots="index,follow"):
    html = html.replace('<meta name="robots" content="noindex">', "")
    html = html.replace('href="../#school"', 'href="/social-responsibility/#school"').replace('href="report-2010/"', 'href="/social-responsibility/report-2010/"')
    html = html.replace(OLD + "/about/", NEW + "/nima/").replace(OLD + "/assets/", NEW + "/assets/personal/").replace(OLD, NEW)
    # Absolute links to this site become root-relative; the bare domain meant the Diner home.
    html = re.sub(r'(<a [^>]*href=")https://nimania\.net/"', r'\1/diner/"', html)
    html = re.sub(r'(<a [^>]*href=")https://nimania\.net/', r'\1/', html)
    html = re.sub(r'((?:href|src)=")(?:\.\./)*assets/', r'\1/assets/personal/', html)
    html = re.sub(r'href="(?:\.\./)*about/"', 'href="/nima/"', html)
    html = re.sub(r'href="(?:\.\./)*(social-responsibility|projects|jadval|nameh|videos|writing|ketab|jostoju|references)/', r'href="/\1/', html)
    html = re.sub(r'href="(?:\./|(?:\.\./)+)(#[^"]*)?"', lambda m: 'href="/%s"' % (m[1] or ""), html)
    html = html.replace("<body>", '<body class="nima-site">')
    html = html.replace('<link rel="canonical"', f'<meta name="robots" content="{robots}">\n<link rel="canonical"')
    if home:
        html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + VERIFY)
        # Anchors that earlier homepages exposed keep working.
        html = html.replace('<section class="hero">', '<section class="hero" id="author">')
        html = html.replace('<h2>ویدئوها</h2>', '<h2 id="inside">ویدئوها</h2>')
        html = html.replace('<ul class="books">', '<ul class="books" id="get-book">')
    return html


out = root / "content/personal-home"; out.mkdir(exist_ok=True)
(out / "home.html").write_text(convert((src / "index.html").read_text("utf-8"), True), "utf-8")
# Preserve the owner-approved Forough entry when importing a new personal-site snapshot.
nima = convert((src / "about/index.html").read_text("utf-8"), False)
forough = (out / "forough-cv.fragment").read_text("utf-8").strip()
if 'id="forough-editorial"' not in nima:
    if "ماهنامهٔ فروغ" in nima or "ماهنامه فروغ" in nima:
        raise ValueError("Review the existing Forough entry before importing")
    heading = nima.find("<h2>پیش از این</h2>")
    insert = nima.find("<ul>", heading) if heading >= 0 else -1
    if insert < 0:
        raise ValueError("Cannot place the approved Forough CV entry")
    insert += len("<ul>")
    nima = nima[:insert] + "\n" + forough + "\n" + nima[insert:]
# Retain the attributed early-blogging account across personal-site imports.
blogging = (out / "blogging-cv.fragment").read_text("utf-8").strip()
if 'id="persian-blogging"' not in nima:
    pattern = r"<li(?:\s[^>]*)?>\s*<h3>وبلاگ‌نویسی</h3>[\s\S]*?</li>"
    nima, count = re.subn(pattern, lambda _: blogging, nima, count=1)
    if count != 1:
        raise ValueError("Review the Persian-blogging CV entry before importing")
# Preserve the exhibitions in both the current and legacy photography entries.
photography = (out / "photography-cv.fragment").read_text("utf-8").strip()
pattern = r'<li(?:\s[^>]*)?>\s*<h3>عکاسی و تصویرسازی</h3>[\s\S]*?</li>'
nima, count = re.subn(pattern, lambda _: photography, nima)
if count != 1:
    raise ValueError("Expected one photography CV entry")
(out / "nima.html").write_text(nima, "utf-8")
# Keep site-maintained reference panel while updating the live upstream video grid.
video_path = out / "videos.html"
panel_re = r'<aside class="program-reference"[\s\S]*?</aside>'
local_panel = re.search(panel_re, video_path.read_text("utf-8")) if video_path.exists() else None
for page in ("social-responsibility", "projects", "jadval", "nameh", "videos", "writing", "ketab"):
    html = convert((src / page / "index.html").read_text("utf-8"), False)
    if page == "videos" and local_panel:
        if re.search(panel_re, html):
            html = re.sub(panel_re, lambda _: local_panel.group(0), html, count=1)
        else:
            html = html.replace('<div class="filters"', local_panel.group(0) + '\n<div class="filters"', 1)
    (out / (page + ".html")).write_text(html, "utf-8")
for page in ("retro", "pendar", "pishkhan", "graffiti", "badbadak", "reading-research", "websites"):
    (out / f"project-{page}.html").write_text(convert((src / "projects" / page / "index.html").read_text("utf-8"), False), "utf-8")
# Search results are not a landing page: usable, but kept out of search engines and the sitemap.
(out / "jostoju.html").write_text(convert((src / "jostoju/index.html").read_text("utf-8"), False, "noindex,follow"), "utf-8")
(out / "unesco.html").write_text(convert((src / "social-responsibility/unesco/index.html").read_text("utf-8"), False), "utf-8")
(out / "isar.html").write_text(convert((src / "social-responsibility/isar/index.html").read_text("utf-8"), False), "utf-8")
(out / "report-2010.html").write_text(convert((src / "social-responsibility/report-2010/index.html").read_text("utf-8"), False), "utf-8")
for path, name in (("references", "references"), ("references/hirschman-exit-voice-loyalty", "reference-hirschman"), ("references/olson-logic-of-collective-action", "reference-olson")):
    (out / (name + ".html")).write_text(convert((src / path / "index.html").read_text("utf-8"), False), "utf-8")
assets = root / "assets/personal"
shutil.rmtree(assets, ignore_errors=True); shutil.copytree(src / "assets", assets)
css = assets / "site.css"
css.write_text(css.read_text("utf-8") + "\n/* site-global.css forces Vazirmatn with !important on Diner pages. */\nbody.nima-site,body.nima-site *{font-family:Estedad,Tahoma,sans-serif!important}\n", "utf-8")
