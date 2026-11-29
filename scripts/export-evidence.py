"""Build the report workbook and public-safe evidence excerpts from actual runs."""
import html
import json
from collections import Counter
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter

ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / "reports"
RUN = REPORTS / "runs/full"
SUMMARY = json.loads((RUN / "summary.json").read_text())
RESULTS = {case["id"]: case for case in SUMMARY["cases"]}
CATALOG = json.loads((REPORTS / "bugs/catalog.json").read_text())
OUTPUT = ROOT / ".work" / "evidence-pages"
OUTPUT.mkdir(parents=True, exist_ok=True)


def workbook():
    book = Workbook()
    overview = book.active
    overview.title = "Summary"
    overview.append(["Pool", "Initial AI cases", "AI-assisted extensions", "Student Newman cases", "Executed", "Passed", "Failed"])
    draft_counts = {}
    extension_counts = {}
    student_counts = {}
    for pool in "ABC":
        cases = [case for case in RESULTS.values() if case["pool"] == pool]
        passed = sum(case["pass"] for case in cases)
        draft_counts[pool] = len(json.loads((ROOT / f"cases/raw/{pool}.json").read_text()))
        extension_counts[pool] = len(json.loads((ROOT / f"cases/extensions/{pool}.json").read_text()))
        student_counts[pool] = len(json.loads((ROOT / f"cases/student/{pool}.json").read_text()))
        overview.append([pool, draft_counts[pool], extension_counts[pool], student_counts[pool],
                         len(cases), passed, len(cases) - passed])
    overview.append(["Total", sum(draft_counts.values()), sum(extension_counts.values()), sum(student_counts.values()), len(RESULTS),
                     sum(case["pass"] for case in RESULTS.values()),
                     sum(not case["pass"] for case in RESULTS.values())])
    controls = json.loads((REPORTS / "runs/ci-green/security-controls.json").read_text())["cases"]
    overview.append(["Reference controls (outside Newman)", len(controls)])
    overview.append(["Confirmed grouped defects", len(CATALOG)])
    overview.append(["Execution time (UTC)", SUMMARY["ranAt"]])
    overview.append(["Target", SUMMARY["base"]])
    overview.append(["SUT revision", SUMMARY["revision"]])
    decision = book.create_sheet("AI review counts")
    decision.append(["Pool", "VALID", "INVALID", "INCOMPLETE", "Reviewer"])
    extended = book.create_sheet("Extensions")
    extended.append(["Case ID", "Requirement", "Scenario", "Setup", "Expected", "Why initial draft missed it",
                     "HTTP observed", "Result"])
    student_sheet = book.create_sheet("Student cases")
    student_sheet.append(["Case ID", "Mode", "Scenario", "Expected", "Reason or reference control", "Observed", "Result"])
    for pool in "ABC":
        sheet = book.create_sheet("Pool " + pool)
        sheet.append(["Case ID", "Requirement", "API", "Final scenario", "Auth / setup",
                      "Request override", "Expected outcome", "Audit decision",
                      "AI review reason", "Correction", "Student decision", "HTTP observed",
                      "Observed amounts / checks", "Result", "Case source"])
        drafts = json.loads((ROOT / f"cases/raw/{pool}.json").read_text())
        reviews = {entry["id"]: entry for entry in json.loads((ROOT / f"cases/audit/{pool}.json").read_text())}
        statuses = Counter(entry["draftStatus"] for entry in reviews.values())
        decision.append([pool, statuses["VALID"], statuses["INVALID"], statuses["INCOMPLETE"], "Codex"])
        extensions = json.loads((ROOT / f"cases/extensions/{pool}.json").read_text())
        student = json.loads((ROOT / f"cases/student/{pool}.json").read_text())
        student_ids = {case["id"] for case in student}
        for draft in drafts + extensions + student:
            review = reviews.get(draft["id"], {
                "draftStatus": "Extension",
                "reviewReason": draft.get("whyMissed", ""),
                "correction": {},
            })
            case = {**draft, **review["correction"]}
            result = RESULTS[case["id"]]
            is_student = case["id"] in student_ids
            source = ("Student-provided case" if is_student else
                      "AI-assisted extension" if "whyMissed" in draft else "Initial AI draft")
            expected = {
                "deny": "401 or 403",
                "reject": "4xx, preserve prior state if applicable",
                "profile": "2xx with JSON object",
                "created": "2xx with JSON object",
                "discount": "2xx with exact numeric discount and final amounts",
            }[case["expect"]]
            if case.get("amounts"):
                expected += " " + str(case["amounts"])
            if case.get("verify"):
                expected += " · verify " + case["verify"]
            if case.get("applyAmounts"):
                expected += f" · apply at {case['applyTotal']} → {case['applyAmounts']}"
            setup = case.get("auth", "admin" if pool == "C" else "user")
            details = [case[key] for key in ("before", "fixture") if case.get(key)]
            if case.get("snapshotAuth"):
                details.append("compare " + case["snapshotAuth"] + " profile")
            setup += " · " + " · ".join(details or ["seeded account"])
            observed = result["observed"]
            checks = " · ".join(a["detail"] for a in result["assertions"] if not a["pass"])
            request = case.get("wire", json.dumps(case["patch"], ensure_ascii=False))
            if case.get("omit"):
                request += " · omitted " + ", ".join(case["omit"])
            sheet.append([case["id"], case["basis"], result["endpoint"], case["title"], setup,
                          request, expected, review["draftStatus"], review["reviewReason"],
                          json.dumps(review["correction"], ensure_ascii=False) if review["correction"] else "",
                          "Student-provided scenario" if is_student else
                          "Prior suite reviewed per student" if "whyMissed" not in draft else "Pending review of extension",
                          observed.get("status"),
                          checks or str({key: value for key, value in observed.items() if key.endswith("_amount")}),
                          "PASS" if result["pass"] else "FAIL",
                          source])
            if is_student:
                student_sheet.append([case["id"], "Newman / original", case["title"], expected, case["whyMissed"],
                                      observed.get("status"), "PASS" if result["pass"] else "FAIL"])
            elif "whyMissed" in draft:
                extended.append([case["id"], case["basis"], case["title"], setup, expected, case["whyMissed"],
                                 observed.get("status"), "PASS" if result["pass"] else "FAIL"])
    for control in controls:
        student_sheet.append([control["id"], "In-process / CI reference", control["control"],
                              "Protection enforced", "Original source reviewed separately",
                              control.get("detail"), "PASS" if control["pass"] else "FAIL"])
    student_rows = sorted(list(student_sheet.values)[1:], key=lambda row: row[0])
    student_sheet.delete_rows(2, student_sheet.max_row - 1)
    for row in student_rows:
        student_sheet.append(row)
    for sheet in book:
        sheet.freeze_panes = "B2"
        sheet.auto_filter.ref = sheet.dimensions if sheet.title.startswith("Pool ") else None
        widths = [13, 19, 28, 54, 34, 46, 46, 17, 54, 45, 30, 14, 52, 12, 26]
        if sheet.title.startswith("Pool "):
            for index, width in enumerate(widths, 1):
                sheet.column_dimensions[get_column_letter(index)].width = width
        elif sheet.title in ("Extensions", "Student cases"):
            for index, width in enumerate([13, 20, 54, 48, 48, 66, 14, 12], 1):
                sheet.column_dimensions[get_column_letter(index)].width = width
            sheet.auto_filter.ref = sheet.dimensions
        else:
            for index in range(1, sheet.max_column + 1):
                sheet.column_dimensions[get_column_letter(index)].width = 24
            sheet.column_dimensions["A"].width = 32
            sheet.column_dimensions["B"].width = 48
        for row in sheet:
            sheet.row_dimensions[row[0].row].height = 32 if row[0].row == 1 else 60 if sheet.title == "Extensions" else 45
            for cell in row:
                cell.alignment = Alignment(wrap_text=True, vertical="center")
                if cell.row == 1:
                    cell.fill = PatternFill("solid", fgColor="173250")
                    cell.font = Font(color="FFFFFF", bold=True)
                elif cell.value in ("PASS", "FAIL"):
                    cell.fill = PatternFill("solid", fgColor="CDF1DB" if cell.value == "PASS" else "FADDDD")
    book.save(REPORTS / "TEST-CASES.xlsx")


def page(title, content):
    return (
        '<!doctype html><html lang="en"><meta charset="utf-8"><title>' + html.escape(title) +
        '</title><style>body{font:16px/1.5 system-ui;background:#edf3f8;color:#18314b;margin:32px}'
        'main{max-width:1050px;margin:auto;background:white;padding:24px 30px;border:1px solid #cbd5e1}'
        'h1{font-size:27px;margin:.1em 0 .6em}td,th{text-align:left;padding:7px 10px;border-bottom:1px solid #bbc9d5}'
        'table{border-collapse:collapse;width:100%;font-size:14px}p{margin:.5em 0}code{font-size:13px}'
        '</style><main>' + content + '</main></html>'
    )


def bug_pages():
    index = ["# Confirmed business defects", "", "These findings are grouped from the Newman full run.", ""]
    if all(bug.get("githubIssue") for bug in CATALOG):
        index.extend(["[GitHub Issues](https://github.com/vinh-code/hw06-api-testing-pool4/issues) · "
                      "[Screenshot of the published issue list](../evidence/github-issues.png)", ""])
    for bug in CATALOG:
        escape = html.escape
        rows = []
        for case_id in bug["cases"]:
            case = RESULTS[case_id]
            errors = [assertion["detail"] for assertion in case["assertions"] if not assertion["pass"]]
            details = "; ".join(errors).replace("expected", "Expected", 1)
            rows.append(f'<tr><td>{case_id}</td><td>{escape(case["title"])}</td>'
                        f'<td>{case["observed"]["status"]}</td><td>{escape(details)}</td></tr>')
        content = (f'<h1>{bug["id"]} · {escape(bug["title"])}</h1>'
                   f'<p>Newman full run · {SUMMARY["ranAt"]} · {SUMMARY["base"]}</p>'
                   f'<p><strong>Expected</strong> {escape(bug["expected"])}</p>'
                   f'<p><strong>Observed</strong> {escape(bug["actual"])}</p>'
                   '<table><thead><tr><th>Case</th><th>Scenario</th><th>HTTP</th>'
                   '<th>Newman assertion</th></tr></thead><tbody>'
                   + ''.join(rows) + '</tbody></table>')
        (OUTPUT / f'{bug["id"]}.html').write_text(page(bug["title"], content))
        filename = f'{bug["id"]}.md'
        issue = bug.get("githubIssue")
        issue_link = f'[Published GitHub Issue]({issue})\n\n' if issue else ""
        (REPORTS / "bugs" / filename).write_text(
            f'# {bug["title"]}\n\n'
            f'**Requirement** {bug["requirement"]}\n\n'
            f'**Test conditions** {bug["conditions"]}\n\n'
            f'**Expected** {bug["expected"]}\n\n'
            f'**Observed** {bug["actual"]}\n\n'
            f'**Cases** {", ".join(bug["cases"])}\n\n'
            + issue_link + f'![Newman execution evidence](../../evidence/{bug["id"]}.png)\n'
        )
        item = f'- [{bug["id"]} · {bug["title"]}](bugs/{filename})'
        if issue:
            item += f' · [GitHub Issue]({issue})'
        index.append(item)
    (REPORTS / "BUG-REPORT.md").write_text('\n'.join(index) + '\n')


if __name__ == "__main__":
    workbook()
    bug_pages()
