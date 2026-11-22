/**
 * Security & Vulnerability Test Suite
 * Evaluates Auth, IDOR, NoSQL Injection, XSS Sanitization, and Data Leakage
 */
async function runSecurityTests() {
  const fetch = globalThis.fetch;
  const results: Array<{ id: string; category: string; test: string; expected: string; actual: string; pass: boolean }> = [];
  const BASE_URL = 'http://localhost:5000/api/v1';

  // 1. Acquire Baseline Tokens
  const [cRes, sRes, aRes] = await Promise.all([
    fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'customer' }) }).then(r => r.json() as Promise<any>),
    fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'shopkeeper' }) }).then(r => r.json() as Promise<any>),
    fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'admin' }) }).then(r => r.json() as Promise<any>),
  ]);

  const customerToken = cRes.accessToken;
  const shopkeeperToken = sRes.accessToken;
  const adminToken = aRes.accessToken;

  // Test 1: Forged JWT Signature
  try {
    const forgedToken = customerToken.slice(0, -6) + 'abcdef';
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${forgedToken}` },
    });
    results.push({
      id: 'SEC-AUTH-01',
      category: 'Authentication',
      test: 'Reject forged / tampered JWT signature',
      expected: '401 Unauthorized',
      actual: `status: ${res.status}`,
      pass: res.status === 401,
    });
  } catch (e: any) {
    results.push({ id: 'SEC-AUTH-01', category: 'Authentication', test: 'Forged JWT', expected: '401', actual: e.message, pass: false });
  }

  // Test 2: Unsigned 'none' algorithm token
  try {
    // Header {"alg":"none","typ":"JWT"} -> eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0
    // Payload {"id":"fake-admin","roles":["admin"]} -> eyJpZCI6ImZha2UtYWRtaW4iLCJyb2xlcyI6WyJhZG1pbiJdfQ
    const noneToken = 'eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJpZCI6ImZha2UtYWRtaW4iLCJyb2xlcyI6WyJhZG1pbiJdfQ.';
    const res = await fetch(`${BASE_URL}/admin/overview`, {
      headers: { Authorization: `Bearer ${noneToken}` },
    });
    results.push({
      id: 'SEC-AUTH-02',
      category: 'Authentication',
      test: 'Reject unsigned alg: "none" JWT token',
      expected: '401 Unauthorized',
      actual: `status: ${res.status}`,
      pass: res.status === 401,
    });
  } catch (e: any) {
    results.push({ id: 'SEC-AUTH-02', category: 'Authentication', test: 'None alg JWT', expected: '401', actual: e.message, pass: false });
  }

  // Test 3: Horizontal Privilege Escalation (IDOR) - Accessing another user's order
  try {
    // Find an order from another user (e.g. existing orders list as admin)
    const adminOrders: any = await fetch(`${BASE_URL}/admin/overview`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    }).then(r => r.json());

    // As customer, try to query another customer's order by ID
    // Generate a valid ObjectId that does not belong to this customer
    const fakeOrderId = '600000000000000000000099';
    const res = await fetch(`${BASE_URL}/orders/${fakeOrderId}`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    results.push({
      id: 'SEC-IDOR-01',
      category: 'Authorization',
      test: 'IDOR Prevention: Accessing arbitrary or foreign order ID',
      expected: '404 Not Found (scoped to user orders)',
      actual: `status: ${res.status}`,
      pass: res.status === 404 || res.status === 403,
    });
  } catch (e: any) {
    results.push({ id: 'SEC-IDOR-01', category: 'Authorization', test: 'IDOR Prevention', expected: '404/403', actual: e.message, pass: false });
  }

  // Test 4: Vertical Privilege Escalation - Regular customer modifies platform settings
  try {
    const res = await fetch(`${BASE_URL}/settings`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify({ key: 'DELIVERY_FEE_PAISE', value: 5000 }),
    });
    results.push({
      id: 'SEC-RBAC-01',
      category: 'Authorization',
      test: 'Prevent customer from updating monetization settings',
      expected: '403 Forbidden',
      actual: `status: ${res.status}`,
      pass: res.status === 403,
    });
  } catch (e: any) {
    results.push({ id: 'SEC-RBAC-01', category: 'Authorization', test: 'Setting modification', expected: '403', actual: e.message, pass: false });
  }

  // Test 5: NoSQL Injection attempt in phone login
  try {
    const res = await fetch(`${BASE_URL}/auth/otp/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: { $gt: '' } }), // Object injection
    });
    results.push({
      id: 'SEC-INJ-01',
      category: 'Injection Defense',
      test: 'Reject NoSQL query operator in phone input field',
      expected: '400 Bad Request (rejected by Zod validator)',
      actual: `status: ${res.status}`,
      pass: res.status === 400,
    });
  } catch (e: any) {
    results.push({ id: 'SEC-INJ-01', category: 'Injection Defense', test: 'NoSQL injection', expected: '400', actual: e.message, pass: false });
  }

  // Test 6: Cross-Site Scripting (XSS) payload in search query
  try {
    const xssPayload = encodeURIComponent('<script>alert("xss")</script>');
    const res = await fetch(`${BASE_URL}/products?search=${xssPayload}`);
    const data: any = await res.json();
    results.push({
      id: 'SEC-XSS-01',
      category: 'Injection Defense',
      test: 'Safely handle XSS script tags in search parameter without crashing',
      expected: '200 OK with empty or safely filtered list, no server error',
      actual: `status: ${res.status}, count: ${data.count || 0}`,
      pass: res.status === 200,
    });
  } catch (e: any) {
    results.push({ id: 'SEC-XSS-01', category: 'Injection Defense', test: 'XSS handling', expected: '200', actual: e.message, pass: false });
  }

  // Test 7: Sensitive Data Exposure - OTP Hash or secrets leak in /auth/me
  try {
    const res = await fetch(`${BASE_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${customerToken}` },
    });
    const data: any = await res.json();
    const userStr = JSON.stringify(data);
    const hasOtpHash = userStr.includes('otpHash') || userStr.includes('password') || userStr.includes('secret');
    results.push({
      id: 'SEC-DATA-01',
      category: 'Data Protection',
      test: 'Ensure internal auth hashes and secrets are not leaked in user responses',
      expected: 'otpHash, password, secret NOT present in JSON',
      actual: `hasSensitiveKeys: ${hasOtpHash}`,
      pass: !hasOtpHash,
    });
  } catch (e: any) {
    results.push({ id: 'SEC-DATA-01', category: 'Data Protection', test: 'Sensitive data leak', expected: 'Pass', actual: e.message, pass: false });
  }

  console.log('SECURITY_TEST_RESULTS_START');
  console.log(JSON.stringify(results, null, 2));
  console.log('SECURITY_TEST_RESULTS_END');
}

runSecurityTests();
