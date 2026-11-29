# Enforce authenticated sessions for coupon application

**Requirement** FR-09 C4 and SEC-02. Coupon application requires verified authentication.

**Original EShop source review** The pinned coupon route omits the authentication guard. Attach the standard authentication middleware to the route and derive the account from the verified session.

**Reference evidence** B-H01 and B-H02 exercised the registered guard with synthetic dependencies. The checks confirmed that a missing authenticated context and a rejected credential stop at the guard. This run used the patched reference build in-process.

[GitHub Actions evidence](https://github.com/vinh-code/hw06-api-testing-pool4/actions/runs/46235249332)

![Verified CI reference controls](../../evidence/SEC-02-reference.png)

[Published GitHub Issue](https://github.com/vinh-code/hw06-api-testing-pool4/issues/7)
