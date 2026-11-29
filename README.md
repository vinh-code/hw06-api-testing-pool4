# HW06 API Testing — Pool 4

Student ID `23120202`. SUT `ttbhanh/eshop-sut` at `85af3ba875c88283615e22cb108f13e2fccaf0e9`.

| Pool | Requirement | Target operation |
|---|---|---|
| A | FR-04 | `PUT /api/users/me` |
| B | FR-09 | `POST /api/apply-coupon` |
| C | FR-17 | `POST /api/admin/coupons` |

## Run locally

Requires Node.js 24, npm, Git, Python 3 and TCP port 3000. The runner checks out a disposable copy of EShop and rebuilds its demo data on each start.

```sh
npm ci
npm run build:collection
npm test
npm run test:ci
npm run test:data
HW06_DEMO_FAILURE=1 npm run test:ci
```

The full suite exits with a nonzero code on observed contract failures. The CI mode applies the reference fix to its disposable runtime and passes all 120 cases. The intentional demonstration shows one failing case on the same corrected build. The data-driven companion run tests three boundary values using CSV and reproduces one original EShop defect. Each local run creates an HTML report, a case-level JSON summary and the pre-request header console output in `raw-results/`. Use `HW06_OUTPUT` to direct an individual run to a separate directory.

The collection and local environment are in [postman/](postman/). Import both for Postman. Start the pinned demo SUT and apply the [usage fixtures](scripts/seed.py) before using Postman's Collection Runner. Do this in a disposable local clone.

## Verified test summary

| Pool | Initial AI cases | AI-assisted extensions | Executed | Passed | Failed |
|---|---:|---:|---:|---:|---:|
| A | 35 | 5 | 40 | 19 | 21 |
| B | 35 | 5 | 40 | 34 | 6 |
| C | 35 | 5 | 40 | 13 | 27 |
| **Total** | **105** | **15** | **120** | **66** | **54** |

Confirmed and grouped business defects **5**. See [Main report](reports/MAIN-REPORT.md), [Newman full run](reports/runs/full/newman.html), [AI Audit](reports/AI-AUDIT.md) and [CI/CD](reports/CI-CD.md).

## Self-assessment

| Criteria | Available | Student self-assessment |
|---|---:|---:|
| Pool A full pipeline | 30 | |
| Pool B full pipeline | 30 | |
| Pool C full pipeline | 30 | |
| AI test generator design | 10 | |
| Total | 100 | |

The student confirmed reviewing the initial suite. The new AI-assisted extensions are available for review in the [extensions report](reports/EXTENSIONS.md). Independently authored test cases, a self-drawn diagram and the final self-assessment remain student deliverables. [Review worksheets](review/) · [Diagram instructions](design/DIAGRAM-INSTRUCTIONS.md).
