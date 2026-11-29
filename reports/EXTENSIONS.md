# AI-assisted case extensions

The student confirmed reviewing the initial suite. Codex added the following executable cases at the student’s request. The assignment’s independent-authorship requirement remains open.

The results below come from the original EShop run. The CI reference build passed all 15 additions.

## Pool A

| Case | Scenario | Why the initial draft missed it | Original EShop |
|---|---|---|---|
| A-36 | Round-trip a leading-zero phone as a string | The draft tested an accepted phone and a general profile read-back. It did not use a different leading-zero probe and assert exact string persistence. | PASS · HTTP 200 |
| A-37 | Updating a regular profile leaves the admin profile unchanged | The draft verified identity within one account at a time. It did not compare a second fixture account before and after the update. | PASS · HTTP 200 |
| A-38 | Reject an explicit null phone and preserve the prior profile | The phone partitions covered several incorrect JSON types but omitted explicit null and its effect on stored values. | FAIL · HTTP 200 |
| A-39 | Reject a valid-looking phone with a trailing space | The draft tested an embedded space. It omitted whitespace at the end, which can be accepted accidentally by normalization or weak validation. | FAIL · HTTP 200 |
| A-40 | Repeating an identical PUT keeps the same persisted profile | The original sequence sent two different bodies. It did not check the observable final profile after a retry of the same request. | PASS · HTTP 200 |

## Pool B

| Case | Scenario | Why the initial draft missed it | Original EShop |
|---|---|---|---|
| B-36 | Usage exhaustion for one account does not affect a second account | The seed-based draft varied usage for one account only. It did not test per-account isolation at the exhausted boundary. | PASS · HTTP 200 |
| B-37 | Reject a coupon whose UTC expiration date is today | The draft tested a date years in the past and missed equality at the documented date boundary. | PASS · HTTP 400 |
| B-38 | Apply before first use and reject after recording that use | The draft seeded separate before and after histories. It did not verify the actual transition on the same account and coupon. | PASS · HTTP 400 |
| B-39 | Calculate a 12 percent discount on an eligible order | Both original percentage tests used SAVE10. A separate rate and amount exercise the general formula instead of a single fixture value. | FAIL · HTTP 200 |
| B-40 | A coupon successfully applied before deletion is unavailable afterward | The deletion case checked only the aftermath. It did not establish that the same code was usable immediately before it was deleted. | PASS · HTTP 404 |

## Pool C

| Case | Scenario | Why the initial draft missed it | Original EShop |
|---|---|---|---|
| C-36 | A new zero-minimum fixed coupon is usable on a low-value order | The zero-minimum case checked only the creation response. It did not check whether a low-value order could actually use the stored configuration. | PASS · HTTP 200 |
| C-37 | A newly created percentage coupon uses its configured rate | The earlier percent creation case stopped at the success response. Only fixed coupons had a downstream amount check following creation. | FAIL · HTTP 200 |
| C-38 | Reject a null minimum order amount | The minimum was tested as omitted, negative and nonnumeric. Explicit null is a different JSON value from omission and can be stored differently. | FAIL · HTTP 200 |
| C-39 | Reject an all-whitespace coupon code | The original draft checked missing, empty and null codes. It omitted an input that contains characters but has no meaningful code. | FAIL · HTTP 200 |
| C-40 | Recreate a coupon code after its previous record was deleted | The draft treated uniqueness as an existing-record check. It omitted the transition from a used code to an available code after deletion. | PASS · HTTP 200 |
