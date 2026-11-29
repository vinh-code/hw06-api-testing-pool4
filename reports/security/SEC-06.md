# Protect account roles during profile updates

**Requirement** SEC-06. A routine profile update may write only the approved profile fields.

**Original EShop source review** The profile persistence path in the pinned revision lacks a separate boundary between profile data and account role. Restrict profile writes to the documented fields for the authenticated account.

**Reference evidence** A-H01 exercised the corrected persistence handler with synthetic dependencies. The test confirmed that the write is limited to the three profile fields and the authenticated account ID. This run used the patched reference build in-process.

[GitHub Actions evidence](https://github.com/vinh-code/hw06-api-testing-pool4/actions/runs/46235249332)

![Verified CI reference control](../../evidence/SEC-06-reference.png)

[Published GitHub Issue](https://github.com/vinh-code/hw06-api-testing-pool4/issues/6)
