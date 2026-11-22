# Master QA Test Plan — Karanjaghadge Local (AapnaCart)

## 1. System Overview & Architecture
- **Application Name**: Karanjaghadge Local (AapnaCart)
- **Target Geography**: Karanja (Ghadge), Wardha District, Maharashtra, India
- **Architecture**: Monorepo with npm workspaces
  - `packages/shared`: Pure domain logic, paise pricing engine, Zod validation schemas, TypeScript DTOs.
  - `apps/api`: Node.js Express REST API, MongoDB via Mongoose, JWT auth, RBAC (customer, shopkeeper, delivery_partner, admin).
  - `apps/web`: React 18 SPA (Vite, TypeScript, Tailwind CSS), responsive mobile-first PWA and Capacitor-ready.
- **Port Mapping**:
  - MongoDB: `mongodb://127.0.0.1:27017/karanjaghadge_local` (and `_test_suite` for tests)
  - Backend API: `http://localhost:5000` (Health: `/health`, Prefix: `/api/v1`)
  - Frontend SPA: `http://localhost:3000` and LAN access `http://192.168.48.175:3000`

## 2. Test Scope & Master Schedule
The QA assessment is executed across 14 rigorous, strictly sequential phases:

| Phase | Description | Scope |
|---|---|---|
| **Phase 0** | Discovery & Preparation | Architecture analysis, environment setup, baseline check |
| **Phase 1** | Smoke Testing | App boot, critical paths, login/logout, core UI rendering |
| **Phase 2** | Functional Testing | Cart, Checkout, Shopkeeper queue, Delivery steps, Admin ops |
| **Phase 3** | Regression Testing | Existing suites, pricing engine, order lifecycle consistency |
| **Phase 4** | Cross-Browser & Responsive | 320px–1920px viewports, touch targets, mobile viewport safety |
| **Phase 5** | API & Backend Testing | All REST endpoints, status codes, payload validations, error handling |
| **Phase 6** | Security Testing | Auth bypass, IDOR, Injection, Rate limiting, CORS, Secret leakage |
| **Phase 7** | Performance Testing | Bundle size, API latencies, query response times, FCP/LCP |
| **Phase 8** | Load Testing | Concurrent users (1 to 25 virtual users) under safe local staging |
| **Phase 9** | Stress Testing | System threshold, failure modes, recovery after load spike |
| **Phase 10**| Endurance Testing | Sustained load stability, memory leaks, connection pool health |
| **Phase 11**| Accessibility Testing | Keyboard navigation, contrast, ARIA, screen-reader semantics |
| **Phase 12**| Database Integrity | Transactions, referential consistency, schema validation |
| **Phase 13**| Final Full Regression | Complete end-to-end user journeys re-verification |

## 3. Test Environments & Test Accounts
- **Test Database**: `karanjaghadge_test_suite` & local development DB `karanjaghadge_local`
- **Standard Pre-seeded Accounts**:
  - Customer: `+91 9876543210` (Name: "Sunil Deshmukh", OTP: `123456`)
  - Shopkeeper: `+91 9876543211` (Name: "Ramesh Gupta", OTP: `123456`)
  - Delivery Partner: `+91 9876543212` (Name: "Suresh Kumar", OTP: `123456`)
  - Admin: `+91 9876543213` (Name: "AapnaCart Operations", OTP: `123456`)
