# Profile update persists phone numbers outside FR-04

**Requirement** FR-04 requires a phone number starting with 0 and containing 10–11 digits.

**Test conditions** Use an authenticated fixture account and an otherwise valid profile. Change the phone to a nine-digit number or a ten-digit number starting with 1. Check the stored profile after the update.

**Expected** Reject the invalid phone with a client error and preserve the previous profile fields.

**Observed** The update returned HTTP 200 and a follow-up read showed that the invalid phone was stored.

**Cases** A-04, A-05, A-06, A-07, A-08, A-38, A-39

[Published GitHub Issue](https://github.com/vinh-code/hw06-api-testing-pool4/issues/1)

![Newman execution evidence](../../evidence/BUG-01.png)
