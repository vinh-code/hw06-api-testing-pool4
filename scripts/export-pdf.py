"""Export the Markdown reports to PDF using Chrome and markdown-it-py."""
import subprocess
import tempfile
from pathlib import Path

from markdown_it import MarkdownIt

reports = Path(__file__).resolve().parents[1] / "reports"
renderer = MarkdownIt("commonmark", {"html": False}).enable("table")
style = """
@page { size: A4; margin: 16mm 16mm 18mm; }
body { font: 10.6pt/1.5 Arial, sans-serif; color: #182b42; }
h1 { font-size: 23pt; line-height: 1.2; }
h2 { font-size: 16pt; }
h1, h2, h3 { break-after: avoid; color: #123654; }
table { border-collapse: collapse; width: 100%; font-size: 9pt; }
th { background: #e8f1f8; }
td, th { border: 1px solid #94a8bc; text-align: left; padding: 5px 7px; }
tr { break-inside: avoid; }
pre, code { color: #0b4766; overflow-wrap: anywhere; }
pre { white-space: pre-wrap; padding: 8px 12px; background: #f0f4f8; }
blockquote { border-left: 3px solid #91a7bb; margin-left: 0; padding-left: 12px; }
a { color: #1b5b87; overflow-wrap: anywhere; }
img { max-width: 100%; }
.appendix { break-before: page; }
"""


def render(document, markdown, directory):
    html = (
        '<!doctype html><html lang="en"><meta charset="utf-8">'
        f'<base href="{reports.as_uri()}/"><style>{style}</style>{markdown}</html>'
    )
    source = directory / f"{document}.html"
    source.write_text(html, encoding="utf-8")
    subprocess.run([
        "google-chrome", "--headless", "--disable-gpu", "--no-pdf-header-footer",
        f"--user-data-dir={directory / 'chrome'}",
        f"--print-to-pdf={reports / (document + '.pdf')}", source.as_uri(),
    ], check=True, capture_output=True)


with tempfile.TemporaryDirectory(prefix="hw06-print-") as scratch:
    directory = Path(scratch)
    audit = renderer.render((reports / "AI-AUDIT.md").read_text())
    for document in ["MAIN-REPORT", "AI-AUDIT", "AI-CRITIQUE-DRAFT"]:
        text = renderer.render((reports / (document + ".md")).read_text())
        if document == "MAIN-REPORT":
            text += '<section class="appendix">' + audit + "</section>"
        render(document, text, directory)
