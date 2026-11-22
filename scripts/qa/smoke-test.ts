/**
 * Smoke Test Runner for Karanjaghadge Local (AapnaCart)
 */
async function runSmoke() {
  const fetch = globalThis.fetch;
  const results: Array<{ id: string; scenario: string; expected: string; actual: string; pass: boolean }> = [];

  // 1. Health check
  try {
    const res = await fetch('http://localhost:5000/health');
    const data: any = await res.json();
    results.push({
      id: 'SMK-01',
      scenario: 'API Health Check',
      expected: 'status: healthy, 200 OK',
      actual: `${JSON.stringify(data)} (${res.status})`,
      pass: res.status === 200 && data.status === 'healthy',
    });
  } catch (e: any) {
    results.push({ id: 'SMK-01', scenario: 'API Health Check', expected: '200 OK', actual: e.message, pass: false });
  }

  // 2. Web server index.html
  try {
    const res = await fetch('http://localhost:3000');
    const text = await res.text();
    results.push({
      id: 'SMK-02',
      scenario: 'Web Server Root',
      expected: 'HTML with AapnaCart title, 200 OK',
      actual: `status: ${res.status}, hasTitle: ${text.includes('AapnaCart')}`,
      pass: res.status === 200 && text.includes('AapnaCart'),
    });
  } catch (e: any) {
    results.push({ id: 'SMK-02', scenario: 'Web Server Root', expected: '200 OK', actual: e.message, pass: false });
  }

  // 3. Categories API
  try {
    const res = await fetch('http://localhost:5000/api/v1/categories');
    const data: any = await res.json();
    results.push({
      id: 'SMK-03',
      scenario: 'List Categories',
      expected: '10 categories, 200 OK',
      actual: `count: ${data.categories?.length || 0}`,
      pass: res.status === 200 && (data.categories?.length || 0) >= 10,
    });
  } catch (e: any) {
    results.push({ id: 'SMK-03', scenario: 'List Categories', expected: '200 OK', actual: e.message, pass: false });
  }

  // 4. Shops API
  try {
    const res = await fetch('http://localhost:5000/api/v1/shops');
    const data: any = await res.json();
    results.push({
      id: 'SMK-04',
      scenario: 'List Approved Shops',
      expected: '10 approved shops, 200 OK',
      actual: `count: ${data.shops?.length || 0}`,
      pass: res.status === 200 && (data.shops?.length || 0) >= 10,
    });
  } catch (e: any) {
    results.push({ id: 'SMK-04', scenario: 'List Approved Shops', expected: '200 OK', actual: e.message, pass: false });
  }

  // 5. Products API
  try {
    const res = await fetch('http://localhost:5000/api/v1/products');
    const data: any = await res.json();
    results.push({
      id: 'SMK-05',
      scenario: 'List Active Products',
      expected: '>= 30 products, 200 OK',
      actual: `count: ${data.products?.length || 0}`,
      pass: res.status === 200 && (data.products?.length || 0) >= 30,
    });
  } catch (e: any) {
    results.push({ id: 'SMK-05', scenario: 'List Active Products', expected: '200 OK', actual: e.message, pass: false });
  }

  // 6. Valid OTP Request
  let devOtp: string | null = null;
  try {
    const res = await fetch('http://localhost:5000/api/v1/auth/otp/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9876543210' }),
    });
    const data: any = await res.json();
    devOtp = data.devOtp;
    results.push({
      id: 'SMK-06',
      scenario: 'Valid OTP Request',
      expected: 'success: true, 200 OK',
      actual: JSON.stringify(data),
      pass: res.status === 200 && data.success === true,
    });
  } catch (e: any) {
    results.push({ id: 'SMK-06', scenario: 'Valid OTP Request', expected: '200 OK', actual: e.message, pass: false });
  }

  // 7. Invalid Phone OTP Request
  try {
    const res = await fetch('http://localhost:5000/api/v1/auth/otp/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '12345' }),
    });
    const data: any = await res.json();
    results.push({
      id: 'SMK-07',
      scenario: 'Invalid Phone OTP Request (<10 digits)',
      expected: '400 Bad Request',
      actual: `${res.status} ${JSON.stringify(data)}`,
      pass: res.status === 400,
    });
  } catch (e: any) {
    results.push({ id: 'SMK-07', scenario: 'Invalid Phone OTP Request', expected: '400', actual: e.message, pass: false });
  }

  // 8. Verify Valid OTP
  let userToken: string | null = null;
  try {
    const res = await fetch('http://localhost:5000/api/v1/auth/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9876543210', otp: devOtp || '123456' }),
    });
    const data: any = await res.json();
    userToken = data.accessToken;
    results.push({
      id: 'SMK-08',
      scenario: 'Verify Valid OTP',
      expected: 'accessToken issued, 200 OK',
      actual: `status: ${res.status}, hasToken: ${!!userToken}`,
      pass: res.status === 200 && !!userToken,
    });
  } catch (e: any) {
    results.push({ id: 'SMK-08', scenario: 'Verify Valid OTP', expected: '200 OK', actual: e.message, pass: false });
  }

  // 9. Verify Invalid OTP
  try {
    const res = await fetch('http://localhost:5000/api/v1/auth/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: '9876543210', otp: '000000' }),
    });
    const data: any = await res.json();
    results.push({
      id: 'SMK-09',
      scenario: 'Verify Wrong OTP Code',
      expected: '400 Bad Request, invalid code',
      actual: `${res.status} ${JSON.stringify(data)}`,
      pass: res.status === 400,
    });
  } catch (e: any) {
    results.push({ id: 'SMK-09', scenario: 'Verify Wrong OTP Code', expected: '400', actual: e.message, pass: false });
  }

  // 10. Protected Endpoint Access with Valid Token
  try {
    const res = await fetch('http://localhost:5000/api/v1/auth/me', {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    const data: any = await res.json();
    results.push({
      id: 'SMK-10',
      scenario: 'Access Protected Route With Token',
      expected: 'user profile, 200 OK',
      actual: `status: ${res.status}, name: ${data.user?.name}`,
      pass: res.status === 200 && !!data.user,
    });
  } catch (e: any) {
    results.push({ id: 'SMK-10', scenario: 'Access Protected Route With Token', expected: '200 OK', actual: e.message, pass: false });
  }

  // 11. Protected Endpoint Access Without Token
  try {
    const res = await fetch('http://localhost:5000/api/v1/auth/me');
    const data: any = await res.json();
    results.push({
      id: 'SMK-11',
      scenario: 'Access Protected Route Without Token',
      expected: '401 Unauthorized',
      actual: `${res.status} ${JSON.stringify(data)}`,
      pass: res.status === 401,
    });
  } catch (e: any) {
    results.push({ id: 'SMK-11', scenario: 'Access Protected Route Without Token', expected: '401', actual: e.message, pass: false });
  }

  // 12. Quick Dev Login for All Roles
  for (const role of ['customer', 'shopkeeper', 'delivery_partner', 'admin']) {
    try {
      const res = await fetch('http://localhost:5000/api/v1/auth/dev-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data: any = await res.json();
      results.push({
        id: `SMK-12-${role}`,
        scenario: `Quick Login Role: ${role}`,
        expected: '200 OK with token',
        actual: `status: ${res.status}, roles: ${JSON.stringify(data.user?.roles)}`,
        pass: res.status === 200 && data.user?.roles?.includes(role),
      });
    } catch (e: any) {
      results.push({ id: `SMK-12-${role}`, scenario: `Quick Login Role: ${role}`, expected: '200 OK', actual: e.message, pass: false });
    }
  }

  // 13. Logout
  try {
    const res = await fetch('http://localhost:5000/api/v1/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
    });
    const data: any = await res.json();
    results.push({
      id: 'SMK-13',
      scenario: 'User Logout',
      expected: 'success: true, 200 OK',
      actual: JSON.stringify(data),
      pass: res.status === 200 && data.success === true,
    });
  } catch (e: any) {
    results.push({ id: 'SMK-13', scenario: 'User Logout', expected: '200 OK', actual: e.message, pass: false });
  }

  console.log('SMOKE_TEST_RESULTS_START');
  console.log(JSON.stringify(results, null, 2));
  console.log('SMOKE_TEST_RESULTS_END');
}

runSmoke();
