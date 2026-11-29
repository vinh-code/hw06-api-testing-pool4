# Admin can create coupons with invalid required business values

**Requirement** FR-17 requires a code, a supported discount type, a positive discount, a minimum order amount at least zero, a date and a per-user limit of at least one.

**Test conditions** Use the seeded admin and a unique coupon code for each independent case. Vary a single field while keeping the other values valid.

**Expected** Reject invalid coupon definitions with a client error.

**Observed** The endpoint returned HTTP 200 for unsupported discount type, zero or negative discount, negative minimum, invalid usage limit and missing required values.

**Cases** C-08, C-13, C-16, C-17, C-21, C-25, C-26, C-29, C-38, C-39

[Published GitHub Issue](https://github.com/vinh-code/hw06-api-testing-pool4/issues/4)

![Newman execution evidence](../../evidence/BUG-04.png)
