# CI/CD report

The workflow in [api-contract.yml](../.github/workflows/api-contract.yml) provisions Node.js, installs locked test dependencies, verifies the generated collection, checks out the pinned EShop revision, starts it on loopback, and runs Newman. CI applies a small reference patch to the disposable runtime to verify that the original failures are caught and pass after correcting the contract behavior. The artifact upload runs even when an assertion fails. The HTML reporter omits sensitive headers and response bodies. The workflow also accepts manual execution of the full specification suite.

| Run | Case result | Requests | Assertions | Evidence |
|---|---:|---:|---:|---|
| Full suite on CI reference build, local verification | 105/105 pass | 124 | 135 | [HTML](runs/ci-green/newman.html) · [Screenshot](../evidence/newman-ci-green.png) |
| Intentional one-case failure on CI reference build, local verification | 104/105 pass, 1 fail | 124 | 135 | [HTML](runs/ci-red/newman.html) · [Screenshot](../evidence/newman-ci-red.png) |
| Full contract suite, local verification | 57/105 pass, 48 fail | 124 | 135 | [HTML](runs/full/newman.html) |

All three runs execute the same 105 API cases. The `full` input uses the original EShop at the pinned revision for defect evidence. The `ci` input verifies [the reference patch](../patches/ci-reference-contract.patch), which addresses profile validation, coupon computation, boundaries, required fields and input handling and adds authorization checks. The two CI demonstrations use the same corrected build. The branch `ci-demo/one-failing-case` adds a deliberate one-dong mismatch to B-02's expected discount for its run. Exactly one case and one assertion failed. The observed original EShop results remain in their own report.

GitHub-hosted workflow run links and screenshots are pending authorization to publish. The HTML reports above were produced by local execution of the same runner and were not GitHub Actions runs.
