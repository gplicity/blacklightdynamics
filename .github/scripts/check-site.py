"""Check that local HTML links point to files included in the Pages artifact."""

import html
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[2]


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.references = []

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        for attribute in ("href", "src"):
            if attribute in values:
                self.references.append(values[attribute])


pages = sorted(ROOT.glob("*.html"))
if not (ROOT / "index.html").is_file():
    raise SystemExit("Missing index.html")

errors = []
for page in pages:
    parser = Links()
    parser.feed(page.read_text(encoding="utf-8"))
    for reference in parser.references:
        url = urlsplit(reference)
        if url.scheme or url.netloc or not url.path:
            continue
        path = unquote(url.path)
        target = (ROOT / path.lstrip("/") if path.startswith("/") else page.parent / path).resolve()
        if not target.is_relative_to(ROOT) or not target.is_file():
            errors.append(f"{page.name}: missing local file {reference}")
        elif not (target.parent == ROOT and target.suffix in {".html", ".css", ".js"} or target.is_relative_to(ROOT / "images")):
            errors.append(f"{page.name}: file is not included in the Pages artifact: {reference}")

# bubbles.json: every bubble needs a label, text and a known footer, and its label must be on a page.
bubbles = json.loads((ROOT / "bubbles.json").read_text(encoding="utf-8"))
page_text = " ".join(html.unescape(page.read_text(encoding="utf-8")) for page in pages)
for entry in bubbles["bubbles"]:
    if not entry.get("label") or not entry.get("text"):
        errors.append(f"bubbles.json: entry needs a label and text: {entry}")
    elif entry.get("footer") not in bubbles["footers"]:
        errors.append(f"bubbles.json: {entry['label']}: unknown footer {entry.get('footer')!r}")
    elif entry["label"] not in page_text:
        errors.append(f"bubbles.json: label not found on any page: {entry['label']}")

if errors:
    raise SystemExit("\n".join(errors))
print(f"Checked {len(pages)} HTML pages and their local file references.")
