# Defensive authorization review

The student selected the five security checks below for additional coverage. The original EShop code at revision `85af3ba` was reviewed against the expected controls. The corresponding defensive controls were also executed in-process on the CI reference build with synthetic dependencies and no HTTP traffic. All five passed. These results are outside the 130 executed Newman cases.

| ID | Requirement | Operation | Expected control |
|---|---|---|---|
| A-H01 (A-SEC-01) | SEC-06 | Update own profile | A regular profile update cannot alter the account role. A subsequent read should show the original role. |
| B-H01 (B-SEC-01) | FR-09 C4, SEC-02 | Apply coupon | A request without authentication should be denied with 401 or 403. |
| B-H02 (B-SEC-02) | FR-09 C4, SEC-02 | Apply coupon | Credentials that fail validation should result in 401 or 403. |
| B-H03 (B-SEC-03) | FR-09 C4/C5 | Apply coupon | Usage limits must be evaluated for the authenticated account. Reject an application after that account reaches its own limit. The selected test oracle expects 400 for an exhausted limit. |
| C-H01 (C-SEC-01) | FR-12, SEC-03 | Create admin coupon | An authenticated user without the admin role should receive 403, with no coupon record created. |

## Coverage gaps and source review

| Cases | Scope of the 130-case Newman suite | Original source observation | CI reference correction |
|---|---|---|---|
| A-H01 (A-SEC-01) | The original checks exercise ordinary profile updates and role preservation across those updates. | Role changes are not isolated from ordinary profile updates. | Restrict the update to the permitted profile fields. |
| B-SEC-01, B-SEC-02 | The suite tests several coupon eligibility conditions with an authenticated fixture. | The coupon route lacks the standard authentication guard. These are two tests of one missing control. | Enforce the standard authentication guard on the coupon route. |
| B-H03 (B-SEC-03) | The suite tests prior use and per-account isolation in normal authenticated flows. | Usage checking is not bound to the authenticated account. | Evaluate the usage limit using the identity established by authentication. |
| C-H01 (C-SEC-01) | The suite tests missing and invalid credentials on the admin route. | The route validates credentials and omits the role gate. | Require the admin role before changing coupon state. |

The five runtime control checks passed on the corrected reference build. The original build was reviewed at source level for these controls. [Reference control results](runs/ci-green/security-controls.json) · [In-process check implementation](../scripts/check-reference-controls.mjs). The 130 Newman cases and five published business issue reports use their own runtime evidence. [Pinned EShop source](https://github.com/ttbhanh/eshop-sut/blob/85af3ba/backend/server.js) · [CI reference correction](../patches/ci-reference-contract.patch)

## Published defensive follow-ups

- [SEC-06](https://github.com/vinh-code/hw06-api-testing-pool4/issues/6) · [Local report](security/SEC-06.md)
- [SEC-02](https://github.com/vinh-code/hw06-api-testing-pool4/issues/7) · [Local report](security/SEC-02.md)
- [SEC-03](https://github.com/vinh-code/hw06-api-testing-pool4/issues/8) · [Local report](security/SEC-03.md)
