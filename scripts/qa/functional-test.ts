/**
 * Functional Test Suite for Karanjaghadge Local (AapnaCart)
 */
async function runFunctionalTests() {
  const fetch = globalThis.fetch;
  const results: Array<{ id: string; module: string; test: string; expected: string; actual: string; pass: boolean }> = [];

  const BASE_URL = 'http://localhost:5000/api/v1';

  // Helper for authenticated fetch
  async function authFetch(url: string, token: string, options: any = {}) {
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    };
    return fetch(url, { ...options, headers });
  }

  // --- Step 0: Acquire Auth Tokens for All Roles ---
  let customerToken = '';
  let shopkeeperToken = '';
  let deliveryToken = '';
  let adminToken = '';

  try {
    const [cRes, sRes, dRes, aRes] = await Promise.all([
      fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'customer' }) }).then(r => r.json()),
      fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'shopkeeper' }) }).then(r => r.json()),
      fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'delivery_partner' }) }).then(r => r.json()),
      fetch(`${BASE_URL}/auth/role-login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'admin' }) }).then(r => r.json()),
    ]);
    customerToken = (cRes as any).accessToken;
    shopkeeperToken = (sRes as any).accessToken;
    deliveryToken = (dRes as any).accessToken;
    adminToken = (aRes as any).accessToken;
    results.push({
      id: 'FNC-AUTH-01',
      module: 'Authentication',
      test: 'Obtain JWT tokens for 4 distinct test personas',
      expected: 'All 4 tokens acquired',
      actual: `customer: ${!!customerToken}, shopkeeper: ${!!shopkeeperToken}, delivery: ${!!deliveryToken}, admin: ${!!adminToken}`,
      pass: !!customerToken && !!shopkeeperToken && !!deliveryToken && !!adminToken,
    });
  } catch (e: any) {
    results.push({ id: 'FNC-AUTH-01', module: 'Authentication', test: 'Obtain JWT tokens', expected: 'Success', actual: e.message, pass: false });
  }

  // --- Module 1: Catalog & Shop Filtering ---
  let testShopId1 = '';
  let testShopId2 = '';
  let testProduct1: any = null;
  let testProduct2: any = null;

  try {
    const shopsRes: any = await fetch(`${BASE_URL}/shops`).then(r => r.json());
    if (shopsRes.shops && shopsRes.shops.length >= 2) {
      testShopId1 = shopsRes.shops[0]._id || shopsRes.shops[0].id;
      testShopId2 = shopsRes.shops[1]._id || shopsRes.shops[1].id;
    }
    results.push({
      id: 'FNC-CAT-01',
      module: 'Catalog',
      test: 'Fetch all shops with geo and hours',
      expected: '>= 2 shops with geo coordinates',
      actual: `count: ${shopsRes.shops?.length}, shop1 has geo: ${!!shopsRes.shops?.[0]?.geo}`,
      pass: (shopsRes.shops?.length || 0) >= 2 && !!shopsRes.shops?.[0]?.geo,
    });
  } catch (e: any) {
    results.push({ id: 'FNC-CAT-01', module: 'Catalog', test: 'Fetch all shops', expected: 'Success', actual: e.message, pass: false });
  }

  // Filter by category slug
  try {
    const filteredRes: any = await fetch(`${BASE_URL}/shops?category=grocery`).then(r => r.json());
    results.push({
      id: 'FNC-CAT-02',
      module: 'Catalog',
      test: 'Filter shops by category slug (grocery)',
      expected: 'Shops matching category returned',
      actual: `count: ${filteredRes.shops?.length}`,
      pass: Array.isArray(filteredRes.shops) && filteredRes.shops.length > 0,
    });
  } catch (e: any) {
    results.push({ id: 'FNC-CAT-02', module: 'Catalog', test: 'Filter shops by category', expected: 'Success', actual: e.message, pass: false });
  }

  // Product Search
  try {
    const prodsRes: any = await fetch(`${BASE_URL}/products?search=Atta`).then(r => r.json());
    const hasAtta = prodsRes.products?.some((p: any) => p.name.toLowerCase().includes('atta'));
    results.push({
      id: 'FNC-CAT-03',
      module: 'Catalog',
      test: 'Search products by keyword ("Atta")',
      expected: 'Products matching keyword returned',
      actual: `count: ${prodsRes.products?.length}, matchFound: ${hasAtta}`,
      pass: hasAtta,
    });
  } catch (e: any) {
    results.push({ id: 'FNC-CAT-03', module: 'Catalog', test: 'Search products by keyword', expected: 'Success', actual: e.message, pass: false });
  }

  // Fetch items for specific shops
  try {
    const shop1Prods: any = await fetch(`${BASE_URL}/products?shopId=${testShopId1}`).then(r => r.json());
    const shop2Prods: any = await fetch(`${BASE_URL}/products?shopId=${testShopId2}`).then(r => r.json());
    testProduct1 = shop1Prods.products?.[0];
    testProduct2 = shop2Prods.products?.[0];
    const p1Id = testProduct1?._id || testProduct1?.id;
    const p2Id = testProduct2?._id || testProduct2?.id;
    results.push({
      id: 'FNC-CAT-04',
      module: 'Catalog',
      test: 'Fetch items scoped to distinct shops for multi-shop test',
      expected: 'Distinct products for Shop 1 and Shop 2',
      actual: `P1: ${testProduct1?.name} (${p1Id}), P2: ${testProduct2?.name} (${p2Id})`,
      pass: !!testProduct1 && !!testProduct2 && p1Id !== p2Id,
    });
  } catch (e: any) {
    results.push({ id: 'FNC-CAT-04', module: 'Catalog', test: 'Fetch items scoped to shops', expected: 'Success', actual: e.message, pass: false });
  }

  // --- Module 2: Cart Operations & Single-Shop Constraint ---
  // Clear cart first
  try {
    await authFetch(`${BASE_URL}/cart`, customerToken, { method: 'DELETE' });
    const emptyRes: any = await authFetch(`${BASE_URL}/cart`, customerToken).then(r => r.json());
    results.push({
      id: 'FNC-CART-01',
      module: 'Cart',
      test: 'Clear and verify empty cart',
      expected: 'Cart items empty',
      actual: `items: ${emptyRes.cart?.items?.length || 0}`,
      pass: (emptyRes.cart?.items?.length || 0) === 0,
    });
  } catch (e: any) {
    results.push({ id: 'FNC-CART-01', module: 'Cart', test: 'Clear cart', expected: 'Success', actual: e.message, pass: false });
  }

  // Add Item 1 from Shop 1
  try {
    const p1Id = testProduct1?._id || testProduct1?.id;
    const addRes = await authFetch(`${BASE_URL}/cart`, customerToken, {
      method: 'PUT',
      body: JSON.stringify({ productId: p1Id, qty: 2 }),
    });
    const addData: any = await addRes.json();
    results.push({
      id: 'FNC-CART-02',
      module: 'Cart',
      test: 'Add product with quantity 2 to cart',
      expected: 'Item added, quantity 2, subtotal calculated',
      actual: `items: ${addData.cart?.items?.length}, qty: ${addData.cart?.items?.[0]?.qty}, subtotal: ${addData.cart?.items?.[0]?.subtotalPaise}`,
      pass: addData.cart?.items?.[0]?.qty === 2 && addData.cart?.items?.[0]?.subtotalPaise > 0,
    });
  } catch (e: any) {
    results.push({ id: 'FNC-CART-02', module: 'Cart', test: 'Add product to cart', expected: 'Success', actual: e.message, pass: false });
  }

  // Attempt to add Item 2 from Shop 2 (Expected 409 Multi-Shop Conflict)
  try {
    const p2Id = testProduct2?._id || testProduct2?.id;
    const conflictRes = await authFetch(`${BASE_URL}/cart`, customerToken, {
      method: 'PUT',
      body: JSON.stringify({ productId: p2Id, qty: 1 }),
    });
    const conflictData: any = await conflictRes.json();
    results.push({
      id: 'FNC-CART-03',
      module: 'Cart',
      test: 'Enforce Single-Shop Cart Restriction (409 Conflict)',
      expected: '409 Conflict with code MULTI_SHOP_RESTRICTION',
      actual: `status: ${conflictRes.status}, code: ${conflictData.code}`,
      pass: conflictRes.status === 409 && conflictData.code === 'MULTI_SHOP_RESTRICTION',
    });
  } catch (e: any) {
    results.push({ id: 'FNC-CART-03', module: 'Cart', test: 'Multi-shop restriction', expected: '409', actual: e.message, pass: false });
  }

  // Update Item 1 quantity to 3
  try {
    const p1Id = testProduct1?._id || testProduct1?.id;
    const updateRes = await authFetch(`${BASE_URL}/cart`, customerToken, {
      method: 'PUT',
      body: JSON.stringify({ productId: p1Id, qty: 3 }),
    });
    const updateData: any = await updateRes.json();
    results.push({
      id: 'FNC-CART-04',
      module: 'Cart',
      test: 'Update item quantity in cart',
      expected: 'Quantity updated to 3',
      actual: `qty: ${updateData.cart?.items?.[0]?.qty}`,
      pass: updateData.cart?.items?.[0]?.qty === 3,
    });
  } catch (e: any) {
    results.push({ id: 'FNC-CART-04', module: 'Cart', test: 'Update quantity', expected: 'Success', actual: e.message, pass: false });
  }

  // --- Module 3: Order Creation & Idempotency ---
  let createdOrderId = '';
  let createdOrderNumber = '';
  const testIdempotencyKey = `qa-test-key-${Date.now()}`;

  try {
    const orderRes = await authFetch(`${BASE_URL}/orders`, customerToken, {
      method: 'POST',
      body: JSON.stringify({
        fulfilmentType: 'delivery',
        paymentMethod: 'upi',
        deliveryAddress: {
          line: 'Flat 302, Green Enclave, Civil Lines',
          landmark: 'Near Town Hall',
          pincode: '442203',
          coordinates: [78.5484, 21.1714],
        },
        notes: 'Doorstep delivery QA test',
        idempotencyKey: testIdempotencyKey,
      }),
    });
    const orderData: any = await orderRes.json();
    createdOrderId = orderData.order?.id;
    createdOrderNumber = orderData.order?.orderNumber;
    results.push({
      id: 'FNC-ORD-01',
      module: 'Orders',
      test: 'Create Home Delivery Order via UPI Payment',
      expected: '201 Created with order ID, number, status placed',
      actual: `status: ${orderRes.status}, id: ${createdOrderId}, num: ${createdOrderNumber}, orderStatus: ${orderData.order?.status}`,
      pass: orderRes.status === 201 && !!createdOrderId && orderData.order?.status === 'placed',
    });
  } catch (e: any) {
    results.push({ id: 'FNC-ORD-01', module: 'Orders', test: 'Create Order', expected: 'Success', actual: e.message, pass: false });
  }

  // Idempotency: Submit same payload with same idempotencyKey
  try {
    const dupRes = await authFetch(`${BASE_URL}/orders`, customerToken, {
      method: 'POST',
      body: JSON.stringify({
        fulfilmentType: 'delivery',
        paymentMethod: 'upi',
        deliveryAddress: {
          line: 'Flat 302, Green Enclave, Civil Lines',
          pincode: '442203',
        },
        idempotencyKey: testIdempotencyKey,
      }),
    });
    const dupData: any = await dupRes.json();
    results.push({
      id: 'FNC-ORD-02',
      module: 'Orders',
      test: 'Idempotency Protection on Duplicate Order Submission',
      expected: '200 OK returning existing order, no duplicate created',
      actual: `status: ${dupRes.status}, sameId: ${dupData.order?.id === createdOrderId}`,
      pass: dupRes.status === 200 && dupData.order?.id === createdOrderId,
    });
  } catch (e: any) {
    results.push({ id: 'FNC-ORD-02', module: 'Orders', test: 'Idempotency protection', expected: 'Success', actual: e.message, pass: false });
  }

  // --- Module 4: Order Lifecycle & State Machine Transitions ---
  // Shopkeeper accepts order
  try {
    const acceptRes = await authFetch(`${BASE_URL}/orders/shop/orders/${createdOrderId}/transition`, shopkeeperToken, {
      method: 'POST',
      body: JSON.stringify({ targetState: 'shop_accepted' }),
    });
    const acceptData: any = await acceptRes.json();
    results.push({
      id: 'FNC-TRANS-01',
      module: 'Order Lifecycle',
      test: 'Shopkeeper transition: placed -> shop_accepted',
      expected: 'Status updated to shop_accepted',
      actual: `status: ${acceptRes.status}, orderStatus: ${acceptData.orderStatus}`,
      pass: acceptRes.status === 200 && acceptData.orderStatus === 'shop_accepted',
    });
  } catch (e: any) {
    results.push({ id: 'FNC-TRANS-01', module: 'Order Lifecycle', test: 'Transition shop_accepted', expected: 'Success', actual: e.message, pass: false });
  }

  // Shopkeeper moves to preparing
  try {
    const prepRes = await authFetch(`${BASE_URL}/orders/shop/orders/${createdOrderId}/transition`, shopkeeperToken, {
      method: 'POST',
      body: JSON.stringify({ targetState: 'preparing' }),
    });
    const prepData: any = await prepRes.json();
    results.push({
      id: 'FNC-TRANS-02',
      module: 'Order Lifecycle',
      test: 'Shopkeeper transition: shop_accepted -> preparing',
      expected: 'Status updated to preparing',
      actual: `status: ${prepRes.status}, orderStatus: ${prepData.orderStatus}`,
      pass: prepRes.status === 200 && prepData.orderStatus === 'preparing',
    });
  } catch (e: any) {
    results.push({ id: 'FNC-TRANS-02', module: 'Order Lifecycle', test: 'Transition preparing', expected: 'Success', actual: e.message, pass: false });
  }

  // Shopkeeper marks ready for pickup
  try {
    const readyRes = await authFetch(`${BASE_URL}/orders/shop/orders/${createdOrderId}/transition`, shopkeeperToken, {
      method: 'POST',
      body: JSON.stringify({ targetState: 'ready_for_pickup' }),
    });
    const readyData: any = await readyRes.json();
    results.push({
      id: 'FNC-TRANS-03',
      module: 'Order Lifecycle',
      test: 'Shopkeeper transition: preparing -> ready_for_pickup',
      expected: 'Status updated to ready_for_pickup',
      actual: `status: ${readyRes.status}, orderStatus: ${readyData.orderStatus}`,
      pass: readyRes.status === 200 && readyData.orderStatus === 'ready_for_pickup',
    });
  } catch (e: any) {
    results.push({ id: 'FNC-TRANS-03', module: 'Order Lifecycle', test: 'Transition ready_for_pickup', expected: 'Success', actual: e.message, pass: false });
  }

  // Delivery partner picks up items
  try {
    const pickupRes = await authFetch(`${BASE_URL}/delivery/tasks/${createdOrderId}/transition`, deliveryToken, {
      method: 'POST',
      body: JSON.stringify({ targetState: 'picked_up' }),
    });
    const pickupData: any = await pickupRes.json();
    results.push({
      id: 'FNC-TRANS-04',
      module: 'Delivery',
      test: 'Delivery partner transition: ready_for_pickup -> picked_up',
      expected: 'Status updated to picked_up',
      actual: `status: ${pickupRes.status}, orderStatus: ${pickupData.orderStatus}`,
      pass: pickupRes.status === 200 && pickupData.orderStatus === 'picked_up',
    });
  } catch (e: any) {
    results.push({ id: 'FNC-TRANS-04', module: 'Delivery', test: 'Transition picked_up', expected: 'Success', actual: e.message, pass: false });
  }

  // Delivery partner departs: out_for_delivery
  try {
    const outRes = await authFetch(`${BASE_URL}/delivery/tasks/${createdOrderId}/transition`, deliveryToken, {
      method: 'POST',
      body: JSON.stringify({ targetState: 'out_for_delivery' }),
    });
    const outData: any = await outRes.json();
    results.push({
      id: 'FNC-TRANS-05',
      module: 'Delivery',
      test: 'Delivery partner transition: picked_up -> out_for_delivery',
      expected: 'Status updated to out_for_delivery',
      actual: `status: ${outRes.status}, orderStatus: ${outData.orderStatus}`,
      pass: outRes.status === 200 && outData.orderStatus === 'out_for_delivery',
    });
  } catch (e: any) {
    results.push({ id: 'FNC-TRANS-05', module: 'Delivery', test: 'Transition out_for_delivery', expected: 'Success', actual: e.message, pass: false });
  }

  // Fetch Order as Customer to obtain Delivery OTP
  let deliveryOtp = '';
  try {
    const custOrderRes: any = await authFetch(`${BASE_URL}/orders/${createdOrderId}`, customerToken).then(r => r.json());
    deliveryOtp = custOrderRes.order?.deliveryOtp || '';
    results.push({
      id: 'FNC-DELV-01',
      module: 'Delivery Handover',
      test: 'Customer receives 4-digit Delivery Handover OTP',
      expected: '4-digit OTP code present in customer view',
      actual: `otpLength: ${deliveryOtp.length}, otp: ${deliveryOtp}`,
      pass: deliveryOtp.length === 4,
    });
  } catch (e: any) {
    results.push({ id: 'FNC-DELV-01', module: 'Delivery Handover', test: 'Customer OTP fetch', expected: 'Success', actual: e.message, pass: false });
  }

  // Delivery Partner: Submit Invalid OTP
  try {
    const badOtpRes = await authFetch(`${BASE_URL}/delivery/tasks/${createdOrderId}/verify-otp`, deliveryToken, {
      method: 'POST',
      body: JSON.stringify({ otp: '0000' }),
    });
    const badOtpData: any = await badOtpRes.json();
    results.push({
      id: 'FNC-DELV-02',
      module: 'Delivery Handover',
      test: 'Reject incorrect doorstep Handover OTP',
      expected: '400 Bad Request (Invalid OTP)',
      actual: `status: ${badOtpRes.status}, error: ${badOtpData.error}`,
      pass: badOtpRes.status === 400 && badOtpData.success === false,
    });
  } catch (e: any) {
    results.push({ id: 'FNC-DELV-02', module: 'Delivery Handover', test: 'Reject bad OTP', expected: '400', actual: e.message, pass: false });
  }

  // Delivery Partner: Submit Valid OTP
  try {
    const goodOtpRes = await authFetch(`${BASE_URL}/delivery/tasks/${createdOrderId}/verify-otp`, deliveryToken, {
      method: 'POST',
      body: JSON.stringify({ otp: deliveryOtp }),
    });
    const goodOtpData: any = await goodOtpRes.json();
    results.push({
      id: 'FNC-DELV-03',
      module: 'Delivery Handover',
      test: 'Verify correct doorstep OTP -> mark order delivered/completed',
      expected: 'Order marked delivered, success true',
      actual: `status: ${goodOtpRes.status}, orderStatus: ${goodOtpData.orderStatus}`,
      pass: goodOtpRes.status === 200 && goodOtpData.success === true,
    });
  } catch (e: any) {
    results.push({ id: 'FNC-DELV-03', module: 'Delivery Handover', test: 'Verify correct OTP', expected: 'Success', actual: e.message, pass: false });
  }

  // --- Module 5: Customer Profile Update ---
  try {
    const profRes = await authFetch(`${BASE_URL}/auth/profile`, customerToken, {
      method: 'PATCH',
      body: JSON.stringify({
        name: 'Sunil Deshmukh (Verified)',
        email: 'sunil.deshmukh@karanjacart.in',
        address: 'Ward No. 3, Shivaji Chowk, Karanja',
      }),
    });
    const profData: any = await profRes.json();
    results.push({
      id: 'FNC-PROF-01',
      module: 'Profile',
      test: 'Customer updates profile details (name, email, address)',
      expected: 'Profile updated successfully, 200 OK',
      actual: `status: ${profRes.status}, name: ${profData.user?.name}, email: ${profData.user?.email}`,
      pass: profRes.status === 200 && profData.user?.name === 'Sunil Deshmukh (Verified)',
    });
  } catch (e: any) {
    results.push({ id: 'FNC-PROF-01', module: 'Profile', test: 'Update Profile', expected: 'Success', actual: e.message, pass: false });
  }

  // --- Module 6: Admin Operations & Platform Controls ---
  try {
    const kpiRes = await authFetch(`${BASE_URL}/admin/overview`, adminToken);
    const kpiData: any = await kpiRes.json();
    results.push({
      id: 'FNC-ADM-01',
      module: 'Admin',
      test: 'Admin retrieves platform operations KPIs & metrics',
      expected: '200 OK with GMV, orders, active shops',
      actual: `status: ${kpiRes.status}, hasKPIs: ${!!kpiData}`,
      pass: kpiRes.status === 200,
    });
  } catch (e: any) {
    results.push({ id: 'FNC-ADM-01', module: 'Admin', test: 'Admin KPIs', expected: 'Success', actual: e.message, pass: false });
  }

  console.log('FUNCTIONAL_TEST_RESULTS_START');
  console.log(JSON.stringify(results, null, 2));
  console.log('FUNCTIONAL_TEST_RESULTS_END');
}

runFunctionalTests();
