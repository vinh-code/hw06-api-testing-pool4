# CI/CD report

The workflow in [api-contract.yml](../.github/workflows/api-contract.yml) provisions Node.js, installs locked test dependencies, verifies the generated collection, checks out the pinned EShop revision, starts it on loopback, and runs Newman. CI applies a small reference patch to the disposable runtime to verify that the original failures are caught and pass after correcting the contract behavior. The artifact upload runs even when an assertion fails. The HTML reporter omits sensitive headers and response bodies. The workflow also accepts manual execution of the full specification suite.

| Run | Case result | Requests | Assertions | Evidence |
|---|---:|---:|---:|---|
| GitHub Actions, CI reference build | 120/120 pass | 156 | 169 | [Run](https://github.com/vinh-code/hw06-api-testing-pool4/actions/runs/46231467873) · [HTML](runs/github-green/newman.html) · [Screenshot](../evidence/github-actions-green.png) |
| GitHub Actions, intentional one-case failure | 119/120 pass, 1 fail | 156 | 169 | [Run](https://github.com/vinh-code/hw06-api-testing-pool4/actions/runs/46231469957) · [HTML](runs/github-red/newman.html) · [Screenshot](../evidence/github-actions-red.png) |
| Full contract suite, local verification | 66/120 pass, 54 fail | 156 | 169 | [HTML](runs/full/newman.html) |

All three runs execute the same 120 API cases. The `full` input uses the original EShop at the pinned revision for defect evidence. The `ci` input verifies [the reference patch](../patches/ci-reference-contract.patch), which addresses profile validation, coupon computation, boundaries, required fields and input handling and adds authorization checks. The two CI demonstrations use the same corrected build. The branch `ci-demo/one-failing-case` adds a deliberate one-dong mismatch to B-02's expected discount for its run. Exactly one case and one assertion failed. The observed original EShop results remain in their own report.

GitHub Actions ran commit [cd34405](https://github.com/vinh-code/hw06-api-testing-pool4/commit/cd3440512960cfa7b0713e5d0c46afdc39be2b57) on `main` and commit [536603f](https://github.com/vinh-code/hw06-api-testing-pool4/commit/536603f3a93f09397314ac84deee45f24ba3dc60) on `ci-demo/one-failing-case`. The downloaded Newman summaries verify that the demo failure was B-02 and no other case failed. The downloaded artifacts include both HTML reports and matching header console transcripts.
