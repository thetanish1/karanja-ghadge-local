# Smoke Test Report — Karanjaghadge Local (AapnaCart)

**Date**: November 21, 2026  
**Execution Environment**: Local Development / Staging (`http://localhost:5000`, `http://localhost:3000`, MongoDB 8.x)  
**Total Tests**: 16  
**Passed**: 16  
**Failed**: 0  
**Blocked**: 0  
**Status**: **PASS (APPROVED)**

---

## 1. Test Execution Results

| Test Case ID | Test Scenario | Expected Result | Actual Result | Status | Severity | Fix Applied | Retest Result |
|---|---|---|---|---|---|---|---|
| SMK-01 | API Health Check (`GET /health`) | `status: "healthy"`, 200 OK | Status 200, Uptime ~388s, Memory 28MB | **PASS** | - | None required | PASS |
| SMK-02 | Web Server Root (`GET /`) | HTML rendered with AapnaCart title, 200 OK | Status 200, Title present | **PASS** | - | None required | PASS |
| SMK-03 | List Categories (`GET /api/v1/categories`) | 10 active categories in JSON, 200 OK | Status 200, 10 categories returned | **PASS** | High | Added route alias `['/', '/categories']` in `catalog.routes.ts` | **PASS (VERIFIED)** |
| SMK-04 | List Approved Shops (`GET /api/v1/shops`) | 10 approved shops, 200 OK | Status 200, 10 shops returned | **PASS** | - | None required | PASS |
| SMK-05 | List Active Products (`GET /api/v1/products`) | >= 30 products, 200 OK | Status 200, 41 products returned | **PASS** | - | None required | PASS |
| SMK-06 | Valid OTP Request (`POST /api/v1/auth/otp/request`) | OTP generated, 200 OK | Status 200, devOtp generated | **PASS** | - | None required | PASS |
| SMK-07 | Invalid Phone OTP Request (`POST /api/v1/auth/otp/request`) | 400 Bad Request, Zod validation error | Status 400, "Must be a valid 10-digit Indian phone number" | **PASS** | - | None required | PASS |
| SMK-08 | Verify Valid OTP (`POST /api/v1/auth/otp/verify`) | JWT accessToken issued, 200 OK | Status 200, accessToken and refreshToken returned | **PASS** | - | None required | PASS |
| SMK-09 | Verify Wrong OTP Code (`POST /api/v1/auth/otp/verify`) | 400 Bad Request, code invalid/expired | Status 400, rejected cleanly | **PASS** | - | None required | PASS |
| SMK-10 | Access Protected Route With Token (`GET /api/v1/auth/me`) | User profile, 200 OK | Status 200, User returned | **PASS** | - | None required | PASS |
| SMK-11 | Access Protected Route Without Token (`GET /api/v1/auth/me`) | 401 Unauthorized | Status 401, "Authentication required. No token provided." | **PASS** | - | None required | PASS |
| SMK-12-cust | Quick Login Customer (`POST /api/v1/auth/role-login`) | 200 OK with customer token | Status 200, roles: `["customer"]` | **PASS** | Medium | Added `/dev-login` alias alongside `/role-login` | **PASS (VERIFIED)** |
| SMK-12-shop | Quick Login Shopkeeper (`POST /api/v1/auth/role-login`) | 200 OK with shopkeeper token | Status 200, roles: `["shopkeeper", "customer"]` | **PASS** | Medium | Route alias added | **PASS (VERIFIED)** |
| SMK-12-delv | Quick Login Delivery (`POST /api/v1/auth/role-login`) | 200 OK with delivery token | Status 200, roles: `["delivery_partner", "customer"]` | **PASS** | Medium | Route alias added | **PASS (VERIFIED)** |
| SMK-12-admin| Quick Login Admin (`POST /api/v1/auth/role-login`) | 200 OK with admin token | Status 200, roles: `["admin", "customer"]` | **PASS** | Medium | Route alias added | **PASS (VERIFIED)** |
| SMK-13 | User Logout (`POST /api/v1/auth/logout`) | 200 OK, refresh token cleared | Status 200, "Logged out successfully" | **PASS** | - | None required | PASS |

---

## 2. Defects Discovered & Resolved
1. **BUG-002**: `GET /api/v1/categories` returned 404 HTML because `catalog.routes.ts` mounted only `/categories` within a router mounted on `/categories`.
   - *Fix*: Added `router.get(['/', '/categories'])` in `apps/api/src/modules/catalog/catalog.routes.ts`.
   - *Retest*: Passed. 10 categories correctly returned.
2. **BUG-003**: Inconsistent endpoint naming between `/auth/dev-login` and `/auth/role-login`.
   - *Fix*: Enabled both routes in `apps/api/src/modules/auth/auth.routes.ts`.
   - *Retest*: Passed for all 4 roles.

## 3. Exit Criteria Evaluation
- All 16 critical smoke tests passed.
- All discovered issues were fixed and verified.
- **Phase 1 Smoke Testing is APPROVED.** Ready to advance to Phase 2.
