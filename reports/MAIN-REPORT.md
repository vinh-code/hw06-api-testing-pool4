# HW06 API Testing — Pool 4

**Student ID** 23120202  
**SUT** EShop revision `85af3ba875c88283615e22cb108f13e2fccaf0e9`  
**Execution host** `http://127.0.0.1:3000`  
**Execution tool** Postman Collection v2.1, Newman and htmlextra

| Pool | Requirement | Operation | Initial AI cases | AI-assisted extensions | Student Newman cases | Executed | Passed | Failed |
|---|---|---|---:|---:|---:|---:|---:|---:|
| A | FR-04 | PUT /api/users/me | 35 | 5 | 4 | 44 | 21 | 23 |
| B | FR-09 | POST /api/apply-coupon | 35 | 5 | 2 | 42 | 36 | 6 |
| C | FR-17 | POST /api/admin/coupons | 35 | 5 | 4 | 44 | 14 | 30 |
| Total | | | 105 | 15 | 10 | 130 | 71 | 59 |

## Specification and test process

1. Use the API specification for operations, data types illustrated in examples and documented outputs. Use the EShop requirements for phone rules, coupon conditions and roles. Relevant security checks in this run include missing or invalid authorization on protected operations and reading back account identity after normal profile updates. A [defensive source review](SECURITY-REVIEW.md) records five student-selected security checks and their executed results on the patched reference controls. The Newman count excludes these in-process checks.
2. Generate focused case drafts by operation. Pool A covers phone partitions, profile fields and persistence. Pool B exercises four coupon conditions and covers arithmetic, threshold boundaries, recorded usage, active state and response amounts. Pool C covers coupon field partitions, uniqueness, authorization handling and create-to-apply behavior.
3. Audit each draft against the specification. The JSON records contain the AI's initial decision and adjustments. The student confirmed reviewing the baseline suite. The 15 [AI-assisted extensions](EXTENSIONS.md) address gaps in the initial drafts, with the missing coverage recorded for each case. Their provenance is recorded in the AI Audit. The written assignment describes independent authorship for this portion.
4. Run the reviewed AI cases against an isolated copy of EShop. Setup obtains separate seeded user and admin sessions. Each run resets the demo database and inserts controlled usage histories for applicable tests. The collection-level pre-request script upserts `X-Student-Id` and logs the observed header before every request.
5. Read Newman output at case level. A case can include preparation and a follow-up request, and can have multiple assertions. A case passes when the target request executed and all of its assertions passed. The full suite ran 175 requests and 192 assertions. Group repeated manifestations into business defects and keep input-type assumptions separate from confirmed requirements.

## Test oracle

Successful operations expect a 2xx response and a JSON object. Invalid business input is treated as a client error and access denial accepts 401 or 403. Exact statuses are kept flexible where the EShop documentation is silent. Pool B checks both documented monetary fields, their number types and their exact values in integer-valued examples. Where request types are inferred from examples, those results need a contract decision before being reported as requirements defects.

## Postman and Newman features used

Postman Collection v2.1 folders for pools and case steps, environment variables, collection variables for tokens and extracted identifiers, collection-level pre-request scripts, JSON bodies, per-request assertions and multi-request verification. Newman executes all folders against the local environment and generates HTML and machine-readable summaries. A separate collection uses three [CSV iterations](../postman/coupon-boundaries.csv) around the BIGBUY minimum. Newman ran the same parameterized request with each row. The [data-driven run](runs/data/newman.html) independently confirmed a failure at the exact minimum. These iterations are outside the 130-case count. Monitors and mock servers were outside this local run.

## Findings and evidence

Five groups of business defects were confirmed from the contract suite. The 15 extensions contain nine passes and six failures. These six failures map to the existing phone validation, percent calculation and coupon input validation groups. Details, associated cases and the expected/observed results are in the [bug report](BUG-REPORT.md). Five of the ten student-provided Newman cases failed on the original EShop and passed on the reference patch. The [student validation findings](STUDENT-VALIDATION-FINDINGS.md) record the affected cases and oracle. The console screenshot shows the pre-request hook for each primary API.

![Header console evidence](../evidence/header-console.png)

Full run [HTML](runs/full/newman.html), [summary](runs/full/summary.json), and [header console transcript](runs/full/header-console.txt). The demo target uses synthetic fixture accounts and data.

## CI/CD and deliverables

See the [CI/CD report](CI-CD.md) for the two GitHub Actions runs on the corrected reference build and the original EShop contract results. [Test cases and summary workbook](TEST-CASES.xlsx) includes the case matrix, AI review status, expected and observed behavior and per-pool counts. [Public GitHub repository](https://github.com/vinh-code/hw06-api-testing-pool4) · [Published GitHub Issues](https://github.com/vinh-code/hw06-api-testing-pool4/issues).

## API test generator design

The workflow diagram illustrates the specification-driven API test generator designed and drawn by the student for Bloom-AI G9.5.

![EShop API test generator workflow](../design/api-test-generator.png)

## Appendix — AI Audit

The companion [AI Audit](AI-AUDIT.md) records the user prompts, dates, AI responses, and generated artifacts. [AI Critique](AI-CRITIQUE.md) records concrete examples from the draft review and execution.
