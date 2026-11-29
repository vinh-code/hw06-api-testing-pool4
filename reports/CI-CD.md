# CI/CD report

The workflow in [api-contract.yml](../.github/workflows/api-contract.yml) provisions Node.js, installs locked test dependencies, verifies the generated collection, checks out the pinned EShop revision, starts it on loopback, and runs Newman. The artifact upload runs even when an assertion fails. The HTML reporter omits sensitive headers and response bodies. The workflow also accepts manual execution of the full specification suite.

| Run | Case result | Requests | Assertions | Evidence |
|---|---:|---:|---:|---|
| Normal CI suite, local verification | 25/25 pass | 29 | 32 | [HTML](runs/ci-green/newman.html) |
| Intentional one-case failure, local verification | 24/25 pass, 1 fail | 29 | 32 | [HTML](runs/ci-red/newman.html) |
| Full contract suite, local verification | 57/105 pass, 48 fail | 124 | 135 | [HTML](runs/full/newman.html) |

The normal CI run executes a 25-case regression selection spanning all three target APIs. The remaining cases are available in the full collection and workflow `full` input. The testing target is the original EShop revision, where the full suite exposes specification divergences. The failing demonstration branch `ci-demo/one-failing-case` adds a deliberate one-dong mismatch to the expected B-02 discount for the CI selection only. Its local result includes exactly one failed case and one failed assertion. The full contract remains independent of this demonstration.

GitHub-hosted workflow run links and screenshots are pending authorization to publish. The HTML reports above were produced by local execution of the same runner and were not GitHub Actions runs.
