/**
 * Final End-to-End User Journey & Release Gate Verification
 */
async function runFinalUserJourney() {
  const fetch = globalThis.fetch;
  const BASE_URL = 'http://localhost:5000/api/v1';

  async function authFetch(url: string, token: string, options: any = {}) {
    return fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });
  }

  console.log('--- Step 1: Authentication ---');
  const [cRes, sRes, dRes, aRes] = await Promise.all([
    fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'customer' }) }).then(r => r.json() as Promise<any>),
    fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'shopkeeper' }) }).then(r => r.json() as Promise<any>),
    fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'delivery_partner' }) }).then(r => r.json() as Promise<any>),
    fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'admin' }) }).then(r => r.json() as Promise<any>),
  ]);

  const customerToken = cRes.accessToken;
  const shopkeeperToken = sRes.accessToken;
  const deliveryToken = dRes.accessToken;
  const adminToken = aRes.accessToken;

  console.log('--- Step 2: Browse & Select Shop ---');
  const shopsRes: any = await fetch(`${BASE_URL}/shops`).then(r => r.json());
  const selectedShop = shopsRes.shops[0];
  const shopId = selectedShop._id || selectedShop.id;

  console.log('--- Step 3: Select Product & Add to Cart ---');
  const prodsRes: any = await fetch(`${BASE_URL}/products?shopId=${shopId}`).then(r => r.json());
  const selectedProduct = prodsRes.products[0];
  const productId = selectedProduct._id || selectedProduct.id;

  await authFetch(`${BASE_URL}/cart`, customerToken, { method: 'DELETE' });
  const cartRes = await authFetch(`${BASE_URL}/cart`, customerToken, {
    method: 'PUT',
    body: JSON.stringify({ productId, qty: 2 }),
  }).then(r => r.json() as Promise<any>);

  console.log('--- Step 4: Checkout & Order Creation ---');
  const orderRes = await authFetch(`${BASE_URL}/orders`, customerToken, {
    method: 'POST',
    body: JSON.stringify({
      fulfilmentType: 'delivery',
      paymentMethod: 'upi',
      deliveryAddress: {
        line: 'Flat 302, Green Enclave, Ward 3',
        landmark: 'Opposite Central Park',
        pincode: '442203',
        coordinates: [78.5484, 21.1714],
      },
      notes: 'Final release test delivery',
      idempotencyKey: `release-gate-${Date.now()}`,
    }),
  }).then(r => r.json() as Promise<any>);

  const orderId = orderRes.order.id;
  const orderNumber = orderRes.order.orderNumber;
  const deliveryOtp = orderRes.order.deliveryOtp;

  console.log('--- Step 5: Shopkeeper Accept & Packing ---');
  await authFetch(`${BASE_URL}/orders/shop/orders/${orderId}/transition`, shopkeeperToken, {
    method: 'POST',
    body: JSON.stringify({ targetState: 'shop_accepted' }),
  });
  await authFetch(`${BASE_URL}/orders/shop/orders/${orderId}/transition`, shopkeeperToken, {
    method: 'POST',
    body: JSON.stringify({ targetState: 'preparing' }),
  });
  await authFetch(`${BASE_URL}/orders/shop/orders/${orderId}/transition`, shopkeeperToken, {
    method: 'POST',
    body: JSON.stringify({ targetState: 'ready_for_pickup' }),
  });

  console.log('--- Step 6: Delivery Partner Direct Pickup & Transit ---');
  await authFetch(`${BASE_URL}/delivery/tasks/${orderId}/transition`, deliveryToken, {
    method: 'POST',
    body: JSON.stringify({ targetState: 'picked_up' }),
  });
  await authFetch(`${BASE_URL}/delivery/tasks/${orderId}/transition`, deliveryToken, {
    method: 'POST',
    body: JSON.stringify({ targetState: 'out_for_delivery' }),
  });

  console.log('--- Step 7: Doorstep OTP Verification & Handover ---');
  const handoverRes = await authFetch(`${BASE_URL}/delivery/tasks/${orderId}/verify-otp`, deliveryToken, {
    method: 'POST',
    body: JSON.stringify({ otp: deliveryOtp }),
  }).then(r => r.json() as Promise<any>);

  console.log('--- Step 8: Platform KPI Verification ---');
  const kpiRes: any = await authFetch(`${BASE_URL}/admin/overview`, adminToken).then(r => r.json());

  const journeySuccess = handoverRes.success === true && kpiRes.success === true;

  console.log('FINAL_JOURNEY_RESULT_START');
  console.log(JSON.stringify({
    orderNumber,
    orderId,
    deliveryOtp,
    finalStatus: handoverRes.orderStatus,
    activeTownShops: kpiRes.stats?.totalShops,
    journeySuccess,
  }, null, 2));
  console.log('FINAL_JOURNEY_RESULT_END');
}

runFinalUserJourney();
