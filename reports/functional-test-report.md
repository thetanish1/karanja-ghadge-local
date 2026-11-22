# Phase 2 — Functional Testing Report

## Executive Summary
- **Execution Date**: 2026-11-21
- **Target**: Karanjaghadge Local (AapnaCart) Full Web Application & REST APIs
- **Environment**: Node.js v24.15.0, Express 4.x, MongoDB 8.3, Vite 5.4 + React 18
- **Total Test Cases Executed**: 21
- **Passed**: 21 (100%)
- **Failed**: 0 (0%)
- **Blocked**: 0 (0%)
- **Bugs Identified & Fixed**: 3 (BUG-004, BUG-005, BUG-006)
- **Status**: **PASS (PHASE COMPLETED & APPROVED)**

---

## Functional Test Case Matrix

| Test ID | Module | Scenario & Precondition | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| **FNC-AUTH-01** | Authentication | Obtain JWT Bearer tokens for all 4 roles (`customer`, `shopkeeper`, `delivery_partner`, `admin`) | Valid access tokens generated with appropriate role claims | All 4 tokens acquired and verified | **PASS** |
| **FNC-CAT-01** | Catalog | Query `GET /api/v1/shops` with geo, hours, and status filters | Returns approved shops with Point coordinates and operating hours | 10 town shops returned, geo coordinates present | **PASS** |
| **FNC-CAT-02** | Catalog | Filter shops by category slug (`category=grocery`) | Returns shops matching category aliases (`groceries-kirana`) | 1 matching grocery store returned | **PASS** |
| **FNC-CAT-03** | Catalog | Product search by keyword (`search=Atta`) | Products with matching names/descriptions returned | 1 product found with title containing "Atta" | **PASS** |
| **FNC-CAT-04** | Catalog | Retrieve distinct products from two distinct shops | Scoped products for Shop 1 and Shop 2 returned for cart tests | Distinct products retrieved from Shop 1 and Shop 2 | **PASS** |
| **FNC-CART-01** | Cart | `DELETE /api/v1/cart` to initialize clean cart | Cart empty with 0 items and unset `shopId` | Cart items count = 0 | **PASS** |
| **FNC-CART-02** | Cart | `PUT /api/v1/cart` add 2 units of Shop 1 product | Item added, quantity 2, subtotal calculated in integer paise | 1 item, quantity 2, subtotal ₹360 (36000 paise) | **PASS** |
| **FNC-CART-03** | Cart | `PUT /api/v1/cart` add item from Shop 2 into Shop 1 cart | Strict 409 Conflict with code `MULTI_SHOP_RESTRICTION` | HTTP 409 returned with code `MULTI_SHOP_RESTRICTION` | **PASS** |
| **FNC-CART-04** | Cart | `PUT /api/v1/cart` update Item 1 quantity to 3 | Quantity updated to 3, recalculates subtotal in integer paise | Quantity updated to 3, subtotal accurately scaled | **PASS** |
| **FNC-ORD-01** | Orders | `POST /api/v1/orders` create Home Delivery Order with UPI payment | HTTP 201 Created, unique friendly order number (`KGL-YYYYMMDD-XXXX`), status `placed`, delivery OTP generated | HTTP 201, Order #`KGL-20261121-1679`, status `placed` | **PASS** |
| **FNC-ORD-02** | Orders | Submit duplicate order payload with same `idempotencyKey` | HTTP 200 OK returning existing order document, no duplicate created | HTTP 200, identical order ID returned, no duplicate created | **PASS** |
| **FNC-TRANS-01** | Lifecycle | Shopkeeper accepts order: `placed` -> `shop_accepted` | State machine allows transition, creates append-only `OrderEvent` | HTTP 200, status `shop_accepted` | **PASS** |
| **FNC-TRANS-02** | Lifecycle | Shopkeeper starts preparation: `shop_accepted` -> `preparing` | State machine allows transition, freezes customer cancellation | HTTP 200, status `preparing` | **PASS** |
| **FNC-TRANS-03** | Lifecycle | Shopkeeper completes packing: `preparing` -> `ready_for_pickup` | Status becomes `ready_for_pickup`, task surfaces in delivery queue | HTTP 200, status `ready_for_pickup` | **PASS** |
| **FNC-TRANS-04** | Delivery | Delivery partner claims & collects order: `ready_for_pickup` -> `picked_up` | Delivery partner transitions status, assigns `deliveryPartnerId` | HTTP 200, status `picked_up` | **PASS** |
| **FNC-TRANS-05** | Delivery | Delivery partner departs: `picked_up` -> `out_for_delivery` | Status updated, WhatsApp out-for-delivery notification dispatched | HTTP 200, status `out_for_delivery` | **PASS** |
| **FNC-DELV-01** | Handover | Customer fetches order details via `GET /api/v1/orders/:id` | 4-digit verification PIN visible to customer to share at doorstep | 4-digit OTP code present (`3994`) | **PASS** |
| **FNC-DELV-02** | Handover | Delivery partner submits incorrect PIN (`0000`) | HTTP 400 Bad Request, rejection error message, order remains in transit | HTTP 400, "Incorrect delivery OTP provided by customer" | **PASS** |
| **FNC-DELV-03** | Handover | Delivery partner submits valid 4-digit customer PIN | Status moves to `delivered`, payment marked paid, delivery event logged | HTTP 200, order status `delivered` | **PASS** |
| **FNC-PROF-01** | Profile | Customer updates profile details (name, email, address) | HTTP 200 OK, user profile fields persist in MongoDB | HTTP 200, profile updated to "Sunil Deshmukh (Verified)" | **PASS** |
| **FNC-ADM-01** | Admin | Admin requests operational analytics `GET /api/v1/admin/overview` | HTTP 200 OK with GMV, orders count, active shops, and fleet status | HTTP 200, platform overview KPIs returned | **PASS** |

---

## Defects Discovered & Root Cause Analysis

### BUG-004: Inconsistent ID property naming between `id` and `_id`
- **Severity**: Medium (P2)
- **Root Cause**: `products.routes.ts` mapped database documents to `{ id: p._id.toString() }` omitting `_id`, whereas several API consumers and tests expected `_id`.
- **Fix**: Updated `apps/api/src/modules/products/products.routes.ts` and `apps/api/src/modules/shops/shops.routes.ts` to expose both `id` and `_id`.
- **Verification**: Retested `FNC-CAT-04`, `FNC-CART-02`, and `FNC-CART-04`. All passed.

### BUG-005: Strict category slug search missed plural/singular aliases
- **Severity**: Medium (P2)
- **Root Cause**: Querying `/shops?category=grocery` failed to match the seeded category `groceries-kirana` because string regex did not equate "grocery" with "groceries".
- **Fix**: Added category slug alias dictionary in `apps/api/src/modules/shops/shops.routes.ts` and `apps/api/src/modules/products/products.routes.ts`.
- **Verification**: Retested `FNC-CAT-02` with `?category=grocery`. 1 matching shop returned.

### BUG-006: State machine lacked direct pickup transitions for delivery partners
- **Severity**: High (P1)
- **Root Cause**: `ORDER_TRANSITIONS` only permitted `ready_for_pickup -> delivery_assigned` -> `picked_up`. Direct transition from `ready_for_pickup` to `picked_up` and `out_for_delivery` was blocked for delivery partners, causing rider UI action to fail with HTTP 400.
- **Fix**: Added transition rules in `packages/shared/src/state-machine.ts` allowing `delivery_partner` to transition from `ready_for_pickup` directly to `picked_up` and `out_for_delivery`.
- **Verification**: Retested `FNC-TRANS-04`, `FNC-TRANS-05`, and `FNC-DELV-03`. All passed.

---

## Exit Criteria Verification
- [x] All 21 functional tests executed and verified against live services.
- [x] Root causes investigated and permanent code fixes applied.
- [x] Zero regressions introduced in pricing arithmetic or fee policies (all fees ₹0).
- [x] Phase 2 exit criteria met. Ready to proceed to **Phase 3 (Regression Testing)**.
