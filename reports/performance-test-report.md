# Phase 7 — Performance Testing Report

## Executive Summary
- **Execution Date**: 2026-11-21
- **Target**: Karanjaghadge Local (AapnaCart) Web Client & Express REST API
- **Test Iterations**: 30 consecutive sampled requests per critical endpoint
- **Performance Criteria**:
  - Target Average Latency: ≤ 200 ms
  - Target 95th Percentile (p95): ≤ 500 ms
  - Target 99th Percentile (p99): ≤ 1,000 ms
  - Production JS Bundle: < 500 KB uncompressed (< 150 KB gzipped)
- **Status**: **PASS (PHASE COMPLETED & APPROVED)**

---

## Latency & Response Time Benchmarks

| Endpoint Under Test | Method | Sample Size | Min Latency | Max Latency | Mean (Avg) | 50th %ile (p50) | 95th %ile (p95) | 99th %ile (p99) | SLA Status |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|
| **Health Check (`/health`)** | GET | 30 | 1 ms | 57 ms | **3 ms** | 1 ms | 4 ms | 57 ms | **EXCELLENT (PASS)** |
| **Categories List (`/catalog/categories`)** | GET | 30 | 2 ms | 6 ms | **3 ms** | 3 ms | 4 ms | 6 ms | **EXCELLENT (PASS)** |
| **Shops Listing (`/shops`)** | GET | 30 | 3 ms | 19 ms | **5 ms** | 4 ms | 8 ms | 19 ms | **EXCELLENT (PASS)** |
| **Products Catalog (`/products`)** | GET | 30 | 4 ms | 16 ms | **5 ms** | 5 ms | 9 ms | 16 ms | **EXCELLENT (PASS)** |
| **Role Login / JWT (`/auth/role-login`)** | POST | 30 | 3 ms | 6 ms | **4 ms** | 3 ms | 4 ms | 6 ms | **EXCELLENT (PASS)** |

---

## Client Bundle & Static Asset Metrics

| Asset Type | File Name | Raw Size | Gzip Size | Compression Ratio | Assessment |
|---|---|---:|---:|---:|---|
| **JavaScript SPA Bundle** | `index-CyxCgn9t.js` | 461.36 KB | 112.57 KB | 75.6% | Under 150 KB target (Fast 4G/3G ready) |
| **Stylesheet Bundle** | `index-D2tlFLfR.css` | 58.08 KB | 9.71 KB | 83.3% | Compact Tailwind utility footprint |
| **HTML Shell** | `index.html` | 2.13 KB | 1.01 KB | 52.6% | Instant initial paint (< 50ms) |

---

## Infrastructure Health & Memory Footprint
- **API Heap Memory**: **35 MB**
- **Process Uptime**: Continuous without memory growth or leak signatures
- **Database Connection Pool**: Mongoose connection stable with 0 connection timeouts

Phase 7 exit criteria met. Ready to proceed to **Phases 8–10: Load, Stress, and Endurance Testing**.
