/**
 * Regression Test Suite for Karanjaghadge Local (AapnaCart)
 */
import {
  calculateOrderTotals,
  formatPaiseToRupees,
  parseRupeesToPaise,
  validateOrderTransition,
  OrderStatus,
} from '@karanjaghadge/shared';

async function runRegressionTests() {
  const fetch = globalThis.fetch;
  const results: Array<{ id: string; suite: string; test: string; expected: string; actual: string; pass: boolean }> = [];

  // --- Suite 1: Pricing & Integer Paise Arithmetic (Shared Engine) ---
  try {
    const items = [
      { pricePaise: 24500, qty: 2 }, // ₹245.00 x 2 = ₹490.00
      { pricePaise: 2800, qty: 1 },  // ₹28.00 x 1 = ₹28.00
    ];
    // Delivery fee 0, Platform fee 0
    const totals = calculateOrderTotals(items, 0, 0);

    const isItemsTotalCorrect = totals.itemsTotalPaise === 51800; // ₹518.00
    const isDeliveryZero = totals.deliveryFeePaise === 0;
    const isPlatformZero = totals.platformFeePaise === 0;
    const isGrandTotalCorrect = totals.totalPaise === 51800;

    results.push({
      id: 'REG-PRICE-01',
      suite: 'Pricing Engine',
      test: 'Zero Fee Pilot Policy & Integer Paise Arithmetic',
      expected: 'Items: 51800, Delv: 0, Plat: 0, Total: 51800',
      actual: `Items: ${totals.itemsTotalPaise}, Delv: ${totals.deliveryFeePaise}, Plat: ${totals.platformFeePaise}, Total: ${totals.totalPaise}`,
      pass: isItemsTotalCorrect && isDeliveryZero && isPlatformZero && isGrandTotalCorrect,
    });
  } catch (e: any) {
    results.push({ id: 'REG-PRICE-01', suite: 'Pricing Engine', test: 'Zero Fee Pilot Policy', expected: 'Success', actual: e.message, pass: false });
  }

  // Currency string formatting
  try {
    const formatted = formatPaiseToRupees(51800);
    const backToPaise = parseRupeesToPaise(518);
    results.push({
      id: 'REG-PRICE-02',
      suite: 'Pricing Engine',
      test: 'Paise string conversion and precision roundtrip',
      expected: '₹518 and 51800 paise',
      actual: `formatted: ${formatted}, paise: ${backToPaise}`,
      pass: formatted === '₹518' && backToPaise === 51800,
    });
  } catch (e: any) {
    results.push({ id: 'REG-PRICE-02', suite: 'Pricing Engine', test: 'Paise conversion', expected: 'Success', actual: e.message, pass: false });
  }

  // --- Suite 2: State Machine Boundaries ---
  try {
    // Customer cannot cancel after preparation has started
    const cancelCheck = validateOrderTransition('preparing', 'customer_cancel_requested', 'customer', 'delivery');
    results.push({
      id: 'REG-STATE-01',
      suite: 'State Machine',
      test: 'Block customer cancellation once order enters "preparing"',
      expected: 'allowed: false with cancellation disallowed reason',
      actual: `allowed: ${cancelCheck.allowed}, reason: ${cancelCheck.reason}`,
      pass: !cancelCheck.allowed && !!cancelCheck.reason,
    });
  } catch (e: any) {
    results.push({ id: 'REG-STATE-01', suite: 'State Machine', test: 'Block cancellation', expected: 'Blocked', actual: e.message, pass: false });
  }

  try {
    // Delivery partner can transition from ready_for_pickup directly to picked_up (Fix BUG-006 regression check)
    const pickupCheck = validateOrderTransition('ready_for_pickup', 'picked_up', 'delivery_partner', 'delivery');
    results.push({
      id: 'REG-STATE-02',
      suite: 'State Machine',
      test: 'Allow delivery partner to collect ready order (BUG-006 regression check)',
      expected: 'allowed: true',
      actual: `allowed: ${pickupCheck.allowed}`,
      pass: pickupCheck.allowed === true,
    });
  } catch (e: any) {
    results.push({ id: 'REG-STATE-02', suite: 'State Machine', test: 'Pickup check', expected: 'Allowed', actual: e.message, pass: false });
  }

  try {
    // Customer cannot unilaterally mark order delivered
    const fraudCheck = validateOrderTransition('out_for_delivery', 'delivered', 'customer', 'delivery');
    results.push({
      id: 'REG-STATE-03',
      suite: 'State Machine',
      test: 'Block customer from marking order as delivered',
      expected: 'allowed: false',
      actual: `allowed: ${fraudCheck.allowed}`,
      pass: fraudCheck.allowed === false,
    });
  } catch (e: any) {
    results.push({ id: 'REG-STATE-03', suite: 'State Machine', test: 'Fraud check', expected: 'Blocked', actual: e.message, pass: false });
  }

  // --- Suite 3: Catalog & Search Regressions ---
  const BASE_URL = 'http://localhost:5000/api/v1';
  try {
    const catRes: any = await fetch(`${BASE_URL}/categories`).then(r => r.json());
    const has10Categories = Array.isArray(catRes.categories) && catRes.categories.length === 10;
    results.push({
      id: 'REG-CAT-01',
      suite: 'Catalog API',
      test: 'Categories endpoint returns all 10 required town categories (BUG-002 regression)',
      expected: '10 categories present',
      actual: `count: ${catRes.categories?.length}`,
      pass: has10Categories,
    });
  } catch (e: any) {
    results.push({ id: 'REG-CAT-01', suite: 'Catalog API', test: 'Categories endpoint', expected: 'Success', actual: e.message, pass: false });
  }

  try {
    // Test alias searches: grocery, electronic, fireworks
    const [gRes, eRes, fRes] = await Promise.all([
      fetch(`${BASE_URL}/shops?category=grocery`).then(r => r.json() as Promise<any>),
      fetch(`${BASE_URL}/shops?category=electronics`).then(r => r.json() as Promise<any>),
      fetch(`${BASE_URL}/shops?category=crackers`).then(r => r.json() as Promise<any>),
    ]);

    const allMatched = gRes.shops?.length > 0 && eRes.shops?.length > 0 && fRes.shops?.length > 0;
    results.push({
      id: 'REG-CAT-02',
      suite: 'Catalog API',
      test: 'Category alias expansion for grocery, electronics, crackers (BUG-005 regression)',
      expected: 'All 3 queries return matching shops',
      actual: `grocery: ${gRes.shops?.length}, electronics: ${eRes.shops?.length}, crackers: ${fRes.shops?.length}`,
      pass: allMatched,
    });
  } catch (e: any) {
    results.push({ id: 'REG-CAT-02', suite: 'Catalog API', test: 'Category aliases', expected: 'Success', actual: e.message, pass: false });
  }

  // --- Suite 4: Security & RBAC Regression ---
  try {
    // Attempt to access admin overview with customer token
    const custRes: any = await fetch(`${BASE_URL}/auth/role-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role: 'customer' }),
    }).then(r => r.json());

    const forbiddenRes = await fetch(`${BASE_URL}/admin/overview`, {
      headers: { Authorization: `Bearer ${custRes.accessToken}` },
    });

    results.push({
      id: 'REG-RBAC-01',
      suite: 'RBAC Security',
      test: 'Customer token strictly rejected from admin endpoints (HTTP 403)',
      expected: '403 Forbidden',
      actual: `status: ${forbiddenRes.status}`,
      pass: forbiddenRes.status === 403,
    });
  } catch (e: any) {
    results.push({ id: 'REG-RBAC-01', suite: 'RBAC Security', test: 'RBAC enforcement', expected: '403', actual: e.message, pass: false });
  }

  console.log('REGRESSION_TEST_RESULTS_START');
  console.log(JSON.stringify(results, null, 2));
  console.log('REGRESSION_TEST_RESULTS_END');
}

runRegressionTests();
