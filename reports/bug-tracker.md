# QA Bug Tracker — Karanjaghadge Local (AapnaCart)

This document tracks all defects, inconsistencies, vulnerabilities, and bottlenecks discovered during the full quality audit, along with their root cause analysis, fixes applied, and retest verification.

| Bug ID | Phase | Severity | Title | Affected Component | Status | Fix Verified |
|---|---|---|---|---|---|---|
| BUG-001 | Phase 0 | Medium | Integration tests skipped due to sandbox socket restriction | `apps/api/tests/api.test.ts` | VERIFIED | Fixed (Run with unsandboxed socket permissions) |
| BUG-002 | Phase 1 | High | `GET /api/v1/categories` 404 due to redundant sub-route prefix | `catalog.routes.ts` | VERIFIED | Fixed (Mounted `['/', '/categories']`) |
| BUG-003 | Phase 1 | Medium | Role login alias `/auth/dev-login` missing | `auth.routes.ts` | VERIFIED | Fixed (Aliased `['/role-login', '/dev-login']`) |
| BUG-004 | Phase 2 | Medium | Inconsistent ID property naming between `id` and `_id` | `products.routes.ts`, `shops.routes.ts` | VERIFIED | Fixed (Return both `id` and `_id` in responses) |
| BUG-005 | Phase 2 | Medium | Category slug search missed singular/plural aliases | `shops.routes.ts`, `products.routes.ts` | VERIFIED | Fixed (Added alias dictionary mapping) |
| BUG-006 | Phase 2 | High | Direct pickup transition from `ready_for_pickup` blocked for delivery partner | `packages/shared/src/state-machine.ts` | VERIFIED | Fixed (Permitted `delivery_partner` transitions `ready_for_pickup` -> `picked_up` / `out_for_delivery`) |

### Bug Severity Definitions
- **Critical (P0)**: Application crash, data loss, security compromise, payment failure, core flow blocker.
- **High (P1)**: Major feature broken with no workaround, incorrect pricing/billing, broken authentication.
- **Medium (P2)**: Feature partially impaired or inconsistent state with acceptable workaround.
- **Low (P3)**: Minor UI misalignment, cosmetic glitch, minor typography discrepancy.
