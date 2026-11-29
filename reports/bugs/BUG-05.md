# Duplicate coupon code is handled as a server error

**Requirement** FR-17 requires unique codes. The test treats duplicate input as a client error. The exact status is open in the API specification.

**Test conditions** Use the seeded admin and attempt to create a coupon with the already seeded BIGBUY code.

**Expected** Reject the duplicate with a 4xx response and keep the existing record unchanged.

**Observed** HTTP 500. The follow-up list check confirmed that the existing record stayed unchanged.

**Cases** C-07

[Published GitHub Issue](https://github.com/vinh-code/hw06-api-testing-pool4/issues/5)

![Newman execution evidence](../../evidence/BUG-05.png)
