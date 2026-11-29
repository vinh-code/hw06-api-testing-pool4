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

The full suite exits with a nonzero code on observed contract failures. The CI mode applies the reference fix to its disposable runtime and passes 130 Newman cases and five in-process authorization checks. The intentional demonstration shows one failing case on the same corrected build. The data-driven companion run tests three boundary values using CSV and reproduces one original EShop defect. Each local run creates an HTML report, a case-level JSON summary and the pre-request header console output in `raw-results/`. Use `HW06_OUTPUT` to direct an individual run to a separate directory.

The collection and local environment are in [postman/](postman/). Import both for Postman. Start the pinned demo SUT and apply the [usage fixtures](scripts/seed.py) before using Postman's Collection Runner. Do this in a disposable local clone.

## Verified test summary

| Pool | Initial AI cases | AI-assisted extensions | Student Newman cases | Executed | Passed | Failed |
|---|---:|---:|---:|---:|---:|---:|
| A | 35 | 5 | 4 | 44 | 21 | 23 |
| B | 35 | 5 | 2 | 42 | 36 | 6 |
| C | 35 | 5 | 4 | 44 | 14 | 30 |
| **Total** | **105** | **15** | **10** | **130** | **71** | **59** |

Confirmed and grouped business defects **5**. See [Main report](reports/MAIN-REPORT.md), [Newman full run](reports/runs/full/newman.html), [AI Audit](reports/AI-AUDIT.md) and [CI/CD](reports/CI-CD.md). [Public GitHub repository](https://github.com/vinh-code/hw06-api-testing-pool4) · [GitHub Issues](https://github.com/vinh-code/hw06-api-testing-pool4/issues)

Five additional [student-selected security controls](reports/SECURITY-REVIEW.md) passed in-process on the corrected CI reference build. The Newman table counts only API requests executed through Newman. [Student validation findings](reports/STUDENT-VALIDATION-FINDINGS.md).

## Self-assessment

| Criteria | Available | Student self-assessment |
|---|---:|---:|
| Pool A full pipeline | 30 | 28 |
| Pool B full pipeline | 30 | 28 |
| Pool C full pipeline | 30 | 28 |
| AI test generator design | 10 | 10 |
| Total | 100 | 94 |

The self-assessment reflects the reviewed suite and deliverables. The [generator diagram](design/api-test-generator.png) was designed and drawn by the student. The [15 extensions](reports/EXTENSIONS.md) and execution suite were verified against EShop and the CI pipeline. See the [AI Audit](reports/AI-AUDIT.md) for provenance.
