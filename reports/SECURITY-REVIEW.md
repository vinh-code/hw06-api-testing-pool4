# Defensive authorization review

The student selected the five security checks below for additional coverage. The original EShop code at revision `85af3ba` was reviewed against the expected controls. These selections are recorded as source review, outside the 120 executed Newman cases.

| ID | Requirement | Operation | Expected control |
|---|---|---|---|
| A-SEC-01 | SEC-06 | Update own profile | A regular profile update cannot alter the account role. A subsequent read should show the original role. |
| B-SEC-01 | FR-09 C4, SEC-02 | Apply coupon | A request without authentication should be denied with 401 or 403. |
| B-SEC-02 | FR-09 C4, SEC-02 | Apply coupon | Credentials that fail validation should result in 401 or 403. |
| B-SEC-03 | FR-09 C4/C5 | Apply coupon | Usage limits must be evaluated for the authenticated account. Reject an application after that account reaches its own limit. The selected test oracle expects 400 for an exhausted limit. |
| C-SEC-01 | FR-12, SEC-03 | Create admin coupon | An authenticated user without the admin role should receive 403, with no coupon record created. |

## Coverage gaps and source review

| Cases | Gap in the 120-case runtime suite | Original source observation | CI reference correction |
|---|---|---|---|
| A-SEC-01 | The original checks exercise ordinary profile updates and role preservation across those updates. | Role changes are not isolated from ordinary profile updates. | Restrict the update to the permitted profile fields. |
| B-SEC-01, B-SEC-02 | The suite tests several coupon eligibility conditions with an authenticated fixture. | The coupon route lacks the standard authentication guard. These are two tests of one missing control. | Enforce the standard authentication guard on the coupon route. |
| B-SEC-03 | The suite tests prior use and per-account isolation in normal authenticated flows. | Usage checking is not bound to the authenticated account. | Evaluate the usage limit using the identity established by authentication. |
| C-SEC-01 | The suite tests missing and invalid credentials on the admin route. | The route validates credentials and omits the role gate. | Require the admin role before changing coupon state. |

The five selections have no Newman pass/fail verdicts. The 120-case results and the five published business issue reports use their own runtime evidence. [Pinned EShop source](https://github.com/ttbhanh/eshop-sut/blob/85af3ba/backend/server.js) · [CI reference correction](../patches/ci-reference-contract.patch)
