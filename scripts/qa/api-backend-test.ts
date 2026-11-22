/**
 * Comprehensive API & Backend Testing Suite
 * Tests HTTP Methods, Status Codes, Schemas, RBAC & Boundary Validations
 */
async function runApiBackendTests() {
  const fetch = globalThis.fetch;
  const results: Array<{ id: string; endpoint: string; method: string; expectedStatus: number; actualStatus: number; pass: boolean; details?: string }> = [];

  const BASE_URL = 'http://localhost:5000/api/v1';

  // Helper
  async function testReq(
    id: string,
    endpoint: string,
    method: string,
    expectedStatus: number,
    token?: string,
    body?: any
  ) {
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      const res = await fetch(`${BASE_URL}${endpoint}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      const pass = res.status === expectedStatus;
      let details = '';
      try {
        const data = await res.json();
        details = JSON.stringify(data).slice(0, 100);
      } catch {
        details = res.statusText;
      }
      results.push({ id, endpoint, method, expectedStatus, actualStatus: res.status, pass, details });
    } catch (e: any) {
      results.push({ id, endpoint, method, expectedStatus, actualStatus: 0, pass: false, details: e.message });
    }
  }

  // 1. Get Tokens
  let customerToken = '';
  let shopkeeperToken = '';
  let deliveryToken = '';
  let adminToken = '';

  try {
    const [c, s, d, a] = await Promise.all([
      fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'customer' }) }).then(r => r.json()),
      fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'shopkeeper' }) }).then(r => r.json()),
      fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'delivery_partner' }) }).then(r => r.json()),
      fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'admin' }) }).then(r => r.json()),
    ]);
    customerToken = (c as any).accessToken;
    shopkeeperToken = (s as any).accessToken;
    deliveryToken = (d as any).accessToken;
    adminToken = (a as any).accessToken;
  } catch (err: any) {
    console.error('Failed to acquire tokens:', err);
  }

  // 2. Health & Public Catalog
  await testReq('API-PUB-01', '/catalog/categories', 'GET', 200);
  await testReq('API-PUB-02', '/shops', 'GET', 200);
  await testReq('API-PUB-03', '/products', 'GET', 200);
  await testReq('API-PUB-04', '/products/invalid-id-format', 'GET', 400);
  await testReq('API-PUB-05', '/products/600000000000000000000000', 'GET', 404);

  // 3. Auth & Session Security
  await testReq('API-AUTH-01', '/auth/otp/request', 'POST', 200, undefined, { phone: '9876543210' });
  await testReq('API-AUTH-02', '/auth/otp/request', 'POST', 400, undefined, { phone: '123' }); // Invalid phone
  await testReq('API-AUTH-03', '/auth/otp/verify', 'POST', 400, undefined, { phone: '9876543210', otp: '0000' }); // Invalid OTP format or wrong code
  await testReq('API-AUTH-04', '/auth/me', 'GET', 401); // No token
  await testReq('API-AUTH-05', '/auth/me', 'GET', 200, customerToken); // Valid customer token

  // 4. Cart API
  await testReq('API-CART-01', '/cart', 'GET', 200, customerToken);
  await testReq('API-CART-02', '/cart', 'PUT', 400, customerToken, { qty: 2 }); // Missing productId
  await testReq('API-CART-03', '/cart', 'DELETE', 200, customerToken);

  // 5. Orders API
  await testReq('API-ORD-01', '/orders', 'POST', 400, customerToken, { fulfilmentType: 'delivery' }); // Empty cart
  await testReq('API-ORD-02', '/orders', 'GET', 200, customerToken);
  await testReq('API-ORD-03', '/orders/invalid-mongo-id', 'GET', 400, customerToken);
  await testReq('API-ORD-04', '/orders/600000000000000000000000', 'GET', 404, customerToken);

  // 6. Delivery Partner Endpoints & RBAC Guards
  await testReq('API-DELV-01', '/delivery/tasks', 'GET', 403, customerToken); // Forbidden for customer
  await testReq('API-DELV-02', '/delivery/tasks', 'GET', 200, deliveryToken); // Allowed for delivery partner
  await testReq('API-DELV-03', '/delivery/tasks', 'GET', 200, adminToken); // Allowed for admin

  // 7. Shopkeeper Endpoints & RBAC Guards
  await testReq('API-SHOP-01', '/shops/my-shops', 'GET', 403, customerToken); // Forbidden for customer
  await testReq('API-SHOP-02', '/shops/my-shops', 'GET', 200, shopkeeperToken); // Allowed for shopkeeper

  // 8. Admin Endpoints & RBAC Guards
  await testReq('API-ADM-01', '/admin/overview', 'GET', 403, customerToken); // Forbidden for customer
  await testReq('API-ADM-02', '/admin/overview', 'GET', 403, deliveryToken); // Forbidden for delivery partner
  await testReq('API-ADM-03', '/admin/overview', 'GET', 200, adminToken); // Allowed for admin
  await testReq('API-ADM-04', '/settings/admin', 'GET', 403, shopkeeperToken); // Forbidden for shopkeeper
  await testReq('API-ADM-05', '/settings/admin', 'GET', 200, adminToken); // Allowed for admin
  await testReq('API-ADM-06', '/settings', 'GET', 200); // Public settings read
  await testReq('API-ADM-07', '/settings', 'PUT', 403, customerToken, { key: 'TEST_KEY', value: 123 }); // Forbidden for customer

  console.log('API_TEST_RESULTS_START');
  console.log(JSON.stringify(results, null, 2));
  console.log('API_TEST_RESULTS_END');
}

runApiBackendTests();
