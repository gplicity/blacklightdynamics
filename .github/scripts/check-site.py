"""Check that local HTML links point to files included in the Pages artifact."""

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

if errors:
    raise SystemExit("\n".join(errors))
print(f"Checked {len(pages)} HTML pages and their local file references.")
