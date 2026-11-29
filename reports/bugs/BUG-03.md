# Coupon minimum order total incorrectly excludes equality

**Requirement** FR-09 C3 allows a total greater than or equal to the minimum.

**Test conditions** Use seeded BIGBUY at 500,000 VND or SAVE10 at 300,000 VND. Both totals match their respective minimum exactly.

**Expected** HTTP success for orders at the minimum when the other conditions are met.

**Observed** Both requests returned HTTP 400. The adjacent below- and above-threshold controls for BIGBUY ran separately.

**Cases** B-04, B-07

[Published GitHub Issue](https://github.com/vinh-code/hw06-api-testing-pool4/issues/3)

![Newman execution evidence](../../evidence/BUG-03.png)
