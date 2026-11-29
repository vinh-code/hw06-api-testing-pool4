# CI/CD report

The workflow in [api-contract.yml](../.github/workflows/api-contract.yml) provisions Node.js, installs locked test dependencies, verifies the generated collection, checks out the pinned EShop revision, starts it on loopback, and runs Newman. CI applies a small reference patch to the disposable runtime to verify that the original failures are caught and pass after correcting the contract behavior. The artifact upload runs even when an assertion fails. The HTML reporter omits sensitive headers and response bodies. The workflow also accepts manual execution of the full specification suite.

| Run | Case result | Requests | Assertions | Evidence |
|---|---:|---:|---:|---|
| GitHub Actions, CI reference build | 130/130 pass | 175 | 192 | [Run](https://github.com/vinh-code/hw06-api-testing-pool4/actions/runs/46235249332) · [HTML](runs/github-green/newman.html) · [Screenshot](../evidence/github-actions-green.png) |
| GitHub Actions, intentional one-case failure | 129/130 pass, 1 fail | 175 | 192 | [Run](https://github.com/vinh-code/hw06-api-testing-pool4/actions/runs/46235252270) · [HTML](runs/github-red/newman.html) · [Screenshot](../evidence/github-actions-red.png) |
| Full contract suite, local verification | 71/130 pass, 59 fail | 175 | 192 | [HTML](runs/full/newman.html) |

All three runs execute the same 130 Newman cases. The `full` input uses the original EShop at the pinned revision for defect evidence. The `ci` input verifies [the reference patch](../patches/ci-reference-contract.patch), which addresses profile validation, coupon computation, boundaries, required fields and input handling and adds authorization checks. The two CI demonstrations use the same corrected build. The branch `ci-demo/one-failing-case` adds a deliberate one-dong mismatch to B-02's expected discount for its run. Exactly one case and one assertion failed. The observed original EShop results remain in their own report.

GitHub Actions ran commit [cad6d63](https://github.com/vinh-code/hw06-api-testing-pool4/commit/cad6d636b888113b7a0cfea5f5935d61b2073e5c) on `main` and commit [02f52f1](https://github.com/vinh-code/hw06-api-testing-pool4/commit/02f52f197034b10efd994dafbf013e5014dae4f5) on `ci-demo/one-failing-case`. The downloaded Newman summaries verify that the demo failure was B-02 and no other case failed. The downloaded artifacts include both HTML reports and matching header console transcripts.

Both hosted runs also passed five in-process authorization checks before Newman. These are recorded separately in the [green control output](runs/github-green/security-controls.json) and [red control output](runs/github-red/security-controls.json).
