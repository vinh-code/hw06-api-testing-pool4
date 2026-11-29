# Require the admin role to create coupons

**Requirement** FR-12 and SEC-03. Coupon creation is an admin-only state change.

**Original EShop source review** The pinned create route authenticates the caller and omits the admin role gate. Enforce that gate before input processing and the database write.

**Reference evidence** C-H01 exercised the corrected handler with a synthetic regular-account context. The check confirmed HTTP 403 before input processing or a database write. This run used the patched reference build in-process.

[GitHub Actions evidence](https://github.com/vinh-code/hw06-api-testing-pool4/actions/runs/46235249332)

![Verified CI reference control](../../evidence/SEC-03-reference.png)

[Published GitHub Issue](https://github.com/vinh-code/hw06-api-testing-pool4/issues/8)
