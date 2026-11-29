# Percentage coupon returns an incorrect discount

**Requirement** FR-09 calculates a percent discount as total × discount value / 100.

**Test conditions** Use the seeded SAVE10 coupon and an eligible order total of 500,000 VND.

**Expected** HTTP success with discount_amount = 50,000 and final_amount = 450,000.

**Observed** HTTP 200 with discount_amount = -4,500,000 and final_amount = 5,000,000.

**Cases** B-01, B-08, B-39, C-37

[Published GitHub Issue](https://github.com/vinh-code/hw06-api-testing-pool4/issues/2)

![Newman execution evidence](../../evidence/BUG-02.png)
