# Defensive authorization review

The 120-case suite executes normal authenticated actions, missing or invalid authorization checks on protected routes and profile isolation checks. The following requirements were additionally reviewed against the pinned EShop routing code.

| Requirement | Operation | Source review on original EShop | CI reference correction |
|---|---|---|---|
| FR-09 C4, SEC-02 | Apply coupon | The route lacks the standard authenticated-session requirement. | Use the authenticated principal and count coupon usage for that principal. |
| FR-12, SEC-03 | Create admin coupon | The route requires a token, while the role gate required for this admin operation is absent. | Require the caller's authenticated role to be admin before validating or writing. |

This review records the two source-level findings. The 120-case results and five published business issue reports use their own runtime evidence. [Original EShop source](https://github.com/ttbhanh/eshop-sut/blob/85af3ba/backend/server.js) · [CI reference correction](../patches/ci-reference-contract.patch)
