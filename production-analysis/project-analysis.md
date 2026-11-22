# Project Analysis & Architecture Audit
**Application**: Karanjaghadge Local (AapnaCart)  
**Monorepo Structure**: `apps/web` (Frontend + Capacitor), `apps/api` (REST Backend), `packages/shared` (Domain Engine)  
**Target Deployments**: Google Play Store (Android), Apple App Store (iOS), Production Web Platform  
**Analysis Date**: November 2026

---

## 1. Frontend Architecture (`apps/web`)

### Technology Stack
- **Framework & Version**: React 18.3.1 with TypeScript 5.6.3, built using Vite 5.4.11.
- **UI & Styling**: Tailwind CSS 3.4.15 with Autoprefixer and PostCSS. Icons powered by Lucide-React 0.460.0.
- **Mobile Container**: Capacitor 6.1.2 (`@capacitor/core`, `@capacitor/cli`, `@capacitor/android`, `@capacitor/ios`).
  - App ID: `in.karanjaghadge.local`
  - App Name: `Karanjaghadge Local`
  - Web Directory: `dist`
  - Android Scheme: `https`
- **Routing**: Tab and view state management inside `App.tsx` supplemented by React Router DOM 6.28.0.
- **State Management**: React Context (`AuthContext.tsx`, `CartContext.tsx`) with localStorage persistence for access tokens and user profile state.
- **Asset Bundles**:
  - Production JavaScript: `471.50 KB` (raw) / `112.67 KB` (gzip)
  - Production Stylesheet: `58.08 KB` (raw) / `9.71 KB` (gzip)
  - HTML Shell: `2.13 KB` (raw) / `1.01 KB` (gzip)

### Application Views & Personas
1. **Customer App**:
   - Welcome/Figma Onboarding screen with OTP login and quick-role shortcuts.
   - Home page with horizontal category pills, promotional banners, nearby verified stores, and popular product cards.
   - Shop detail page with category tabs, store open/close indicators, item search, and Add/Stepper quantity controls.
   - Cart & Checkout with single-shop constraint protection (`MULTI_SHOP_RESTRICTION` modal), address selection, notes, and payment selection (UPI, COD, Pay Direct).
   - Order Success animation with tracking link.
   - Live Order Tracking with multi-step status stepper and customer doorstep 4-digit handover PIN.
   - Account & Profile management with name, email, delivery address, and legal policy pages.
2. **Shopkeeper Portal**:
   - 4-tab dashboard: Orders queue (Accept, Prep, Ready for Pickup), Catalog & Stock management (live price/unit edits, out-of-stock toggles), Earnings & sales ledger, and Store profile/hours toggle.
   - Merchant self-onboarding & verification application flow (`ShopkeeperApplyFlow.tsx`).
3. **Delivery Partner App**:
   - Task list with store pickup cards, interactive Store Map intent, and customer details.
   - Item verification checklist and optional doorstep camera photo capture.
   - Interactive 4-digit customer PIN numpad to confirm delivery handover.
   - Earnings & weekly shift milestone breakdown.
4. **Cluster Admin Console**:
   - Operational overview (GMV, active orders, open stores, fleet on duty).
   - Real-time interventions (dispatch nudges, merchant onboarding review).
   - Town shopkeeper broadcast transmission.
   - Monetization and platform settings controls.

---

## 2. Backend Architecture (`apps/api`)

### Technology Stack
- **Runtime**: Node.js v20+ / v24 (ES Modules enabled).
- **Web Framework**: Express 4.21.1.
- **Database ODM**: Mongoose 8.8.2.
- **Validation**: Zod 3.23.8 for request body and query parameter validation.
- **Security & Headers**: Helmet 8.0.0, Morgan 1.10.0 (HTTP logging), Cookie-Parser 1.4.7, Express-Rate-Limit 7.4.1 (100 req/15 min on auth routes).
- **Authentication**: JWT (`jsonwebtoken` 9.0.2) with Bearer token header verification and role-based access control (`requireRoles`).

### Integration Adapters Status (Codebase Reality)
- **SMS & OTP**: `apps/api/src/adapters/sms/mock-sms.adapter.ts`
  - *Current Status*: Mock implementation logging OTP to server stdout.
  - *Production Need*: Telecom DLT registered carrier gateway (e.g. MSG91, Fast2SMS, Twilio).
- **WhatsApp Notifications**: `apps/api/src/adapters/whatsapp/mock-whatsapp.adapter.ts`
  - *Current Status*: Mock logging to console and storing in MongoDB `NotificationModel`.
  - *Production Need*: Official Meta WhatsApp Cloud API or BSP (Gupshup / AiSensy).
- **Email Dispatch**: `apps/api/src/adapters/email/mock-email.adapter.ts`
  - *Current Status*: In-memory logging with rich HTML/text preview generation for shopkeeper application receipts.
  - *Production Need*: Amazon SES, Brevo, or Resend with custom domain SPF/DKIM/DMARC.
- **Payment Processing**: `apps/api/src/adapters/payment/payment.adapter.ts`
  - *Current Status*: Internal database recording for COD and manual UPI. Signature verification stub present.
  - *Production Need*: Payment gateway integration (Razorpay, Cashfree, or PhonePe PG).
- **Storage & Uploads**:
  - *Current Status*: URLs point to Unsplash CDN images; photo inputs accept camera files on client.
  - *Production Need*: S3-compatible object storage (Cloudflare R2 or AWS S3) with ImageKit/Cloudinary CDN.

---

## 3. Database Architecture (`MongoDB`)

### Collections & Schemas
- `users`: User profiles, 10-digit Indian phones, hashed OTPs, roles (`customer`, `shopkeeper`, `delivery_partner`, `admin`).
- `shops`: Vendor details, operational hours, coordinates `geo` (`Point`), verification status (`pending`, `approved`, `rejected`), categories.
- `products`: Product master catalog, units, prices in integer paise, MRP, stock status (`in_stock`, `out_of_stock`).
- `categories`: Town trade categories, slugs, sorting orders, Lucide icon keys.
- `orders`: Immutable order records, unique friendly `orderNumber` (`KGL-YYYYMMDD-XXXX`), 4-digit `deliveryOtp`, `idempotencyKey`, pricing snapshots.
- `order_items`: Historical item line snapshots with locked purchase price in integer paise.
- `order_events`: Append-only audit trail logging all lifecycle state transitions with actor IDs and roles.
- `carts`: Ephemeral customer shopping carts with single-shop binding.
- `deliveries`: Delivery task telemetry, assigned partner IDs, cash collection tracking.
- `payments`: Transaction records (COD, UPI, manual) linked to order IDs.
- `settings`: Key-value platform configurations (fees, commissions, thresholds).
- `audit_logs`: Administrative action records.

### Database Indexing Verified
- Unique B-Tree indexes: `users.phone`, `orders.orderNumber`, `orders.idempotencyKey`, `categories.slug`, `settings.key`.
- Geospatial 2dsphere index: `shops.geo`.

---

## 4. Deployment & Infrastructure Baseline

- **Current State**: Local development running on Windows host (Vite on 3000, Express on 5000, MongoDB on 27017).
- **Containerization**: Dockerfile not yet defined.
- **CI/CD**: Local Vitest and TypeScript build checks; GitHub Actions workflow needed.
- **Mobile Packaging**: Capacitor Android project ready for Gradle sync; iOS project ready for Xcode archive on macOS.
