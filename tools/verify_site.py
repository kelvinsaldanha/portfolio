"""Validate the generated Pages directory without contacting external links."""
import argparse
import json
import re
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from xml.etree import ElementTree

SITE = "https://kelvinsaldanha.github.io"
BASE = "/portfolio/"


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.references = []
        self.canonicals = []
        self.errors = []
        self.jsonld = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if identifier := attrs.get("id"):
            if identifier in self.ids:
                self.errors.append(f"duplicate id: {identifier}")
            self.ids.add(identifier)
        for attr in ("href", "src", "poster", "data-full-src", "data-download"):
            if attrs.get(attr):
                self.references.append(attrs[attr])
        for candidate in attrs.get("srcset", "").split(","):
            if candidate.strip():
                self.references.append(candidate.split()[0])
        for attr in ("aria-labelledby", "aria-describedby", "aria-controls"):
            self.references.extend("#" + value for value in attrs.get(attr, "").split())
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs.get("href"))
        if tag == "meta" and attrs.get("property") == "og:image":
            self.references.append(attrs["content"])
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self.jsonld = ""

    def handle_data(self, data):
        if self.jsonld is not None:
            self.jsonld += data

    def handle_endtag(self, tag):
        if tag == "script" and self.jsonld is not None:
            try:
                json.loads(self.jsonld)
            except ValueError as error:
                self.errors.append(f"invalid JSON-LD: {error}")
            self.jsonld = None


def validate(root):
    pages = {}
    errors = []
    references = 0
    for file in sorted(root.rglob("*.html")):
        path = file.relative_to(root).as_posix()
        content = file.read_text(encoding="utf-8")
        page = Page()
        page.feed(content)
        pages[path] = page
        errors.extend(f"{path}: {error}" for error in page.errors)
        if "google" not in path and len(page.canonicals) != 1:
            errors.append(f"{path}: expected one canonical")
        markup = re.sub(r"<(?:pre|code)\b[^>]*>.*?</(?:pre|code)>|<!--.*?-->", "", content, flags=re.S)
        if "{%" in markup or "{{ " in markup:
            errors.append(f"{path}: unresolved Liquid")
    for path, page in pages.items():
        url = SITE + BASE + path.removesuffix("index.html")
        for ref in page.references:
            target = urlsplit(urljoin(url, ref))
            if target.scheme not in ("https", "http") or target.netloc != urlsplit(SITE).netloc:
                continue
            if not target.path.startswith(BASE):
                # Other independently published projects share the same Pages origin.
                if ref.startswith("/") and not ref.startswith("//"):
                    errors.append(f"{path}: internal reference bypasses baseurl: {ref}")
                continue
            references += 1
            relative = unquote(target.path[len(BASE):])
            if not relative or relative.endswith("/"):
                relative += "index.html"
            if not (root / relative).is_file():
                errors.append(f"{path}: missing {ref}")
            elif target.fragment and relative in pages and unquote(target.fragment) not in pages[relative].ids:
                errors.append(f"{path}: missing anchor {ref}")
    publications = (root / "publicacoes/index.html").read_text(encoding="utf-8")
    dates = re.findall(r"<time\b[^>]*>(.*?)</time>", publications, flags=re.S)
    months = r"(?:jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)\."
    readable = rf"\d{{1,2}}\s+{months}\s+\d{{4}}"
    numeric = r"\d{2}/\d{2}/\d{4}"
    if not dates or any(not re.fullmatch(rf"(?:{readable}|{numeric})", " ".join(date.split())) for date in dates):
        errors.append("publicacoes/: invalid rendered dates")
    sitemap = ElementTree.parse(root / "sitemap.xml")
    if any("admin-publicacoes" in loc.text or "404.html" in loc.text for loc in sitemap.findall(".//{*}loc")):
        errors.append("sitemap contains a private tool or the error page")
    if (root / "admin-publicacoes").exists() or (root / "tools").exists():
        errors.append("local utilities were emitted into the public build")
    print(f"{len(pages)} HTML pages, {references} local references, {len(dates)} publication dates")
    for error in errors:
        print(error)
    return bool(errors)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    raise SystemExit(validate(parser.parse_args().directory))
