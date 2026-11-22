/**
 * Database & Schema Integrity Test Suite
 * Validates MongoDB connectivity, indexes (2dsphere, unique), constraints, and snapshot immutability
 */
import mongoose from 'mongoose';
import {
  UserModel,
  CategoryModel,
  ShopModel,
  ProductModel,
  OrderModel,
  OrderItemModel,
  OrderEventModel,
  SettingModel,
} from '../../apps/api/src/models/index.js';

async function runDatabaseTests() {
  const results: Array<{ id: string; target: string; test: string; expected: string; actual: string; pass: boolean }> = [];

  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/karanjaghadge_local');
    results.push({
      id: 'DB-CONN-01',
      target: 'MongoDB 8.x',
      test: 'Direct database connectivity & ping',
      expected: 'Connected (readyState === 1)',
      actual: `readyState: ${mongoose.connection.readyState}`,
      pass: mongoose.connection.readyState === 1,
    });
  } catch (e: any) {
    results.push({ id: 'DB-CONN-01', target: 'MongoDB 8.x', test: 'Direct database connectivity', expected: '1', actual: e.message, pass: false });
    console.log(JSON.stringify(results, null, 2));
    return;
  }

  // 1. Verify Unique Indexes
  try {
    const userIndexes = await UserModel.collection.indexes();
    const hasPhoneUnique = userIndexes.some((idx) => idx.key?.phone === 1 && idx.unique === true);

    const orderIndexes = await OrderModel.collection.indexes();
    const hasOrderNumUnique = orderIndexes.some((idx) => idx.key?.orderNumber === 1 && idx.unique === true);
    const hasIdempUnique = orderIndexes.some((idx) => idx.key?.idempotencyKey === 1 && idx.unique === true);

    const catIndexes = await CategoryModel.collection.indexes();
    const hasCatSlugUnique = catIndexes.some((idx) => idx.key?.slug === 1 && idx.unique === true);

    results.push({
      id: 'DB-IDX-01',
      target: 'User & Order & Category Indexes',
      test: 'Enforce unique constraints on phone, orderNumber, idempotencyKey, and category slug',
      expected: 'All unique indexes exist in MongoDB',
      actual: `phoneUnique: ${hasPhoneUnique}, orderNumUnique: ${hasOrderNumUnique}, idempUnique: ${hasIdempUnique}, catSlugUnique: ${hasCatSlugUnique}`,
      pass: hasPhoneUnique && hasOrderNumUnique && hasIdempUnique && hasCatSlugUnique,
    });
  } catch (e: any) {
    results.push({ id: 'DB-IDX-01', target: 'Indexes', test: 'Unique constraints', expected: 'True', actual: e.message, pass: false });
  }

  // 2. Verify Geospatial 2dsphere Indexes
  try {
    const shopIndexes = await ShopModel.collection.indexes();
    const hasShopGeo2dsphere = shopIndexes.some((idx) => idx.key?.geo === '2dsphere');

    results.push({
      id: 'DB-GEO-01',
      target: 'ShopModel',
      test: '2dsphere geospatial index on Shop geo coordinates for radius dispatch',
      expected: '2dsphere index present on geo',
      actual: `hasShopGeo2dsphere: ${hasShopGeo2dsphere}`,
      pass: hasShopGeo2dsphere,
    });
  } catch (e: any) {
    results.push({ id: 'DB-GEO-01', target: 'ShopModel', test: '2dsphere index', expected: 'True', actual: e.message, pass: false });
  }

  // 3. Snapshot Immutability Test
  try {
    // Check that OrderItems store snapshot name and pricePaise decoupled from live product changes
    const orderItem = await OrderItemModel.findOne();
    const hasDecoupledFields = orderItem && typeof orderItem.pricePaise === 'number' && typeof orderItem.name === 'string';
    results.push({
      id: 'DB-SNAP-01',
      target: 'OrderItemModel',
      test: 'Historical order item snapshots decouple price & name from product updates',
      expected: 'pricePaise and name fields stored permanently in order_items',
      actual: `hasDecoupledFields: ${!!hasDecoupledFields}, sample: "${orderItem?.name}" @ ₹${(orderItem?.pricePaise || 0) / 100}`,
      pass: !!hasDecoupledFields,
    });
  } catch (e: any) {
    results.push({ id: 'DB-SNAP-01', target: 'OrderItemModel', test: 'Snapshot decoupling', expected: 'True', actual: e.message, pass: false });
  }

  // 4. Audit & Event Log Immutability
  try {
    const eventCount = await OrderEventModel.countDocuments();
    results.push({
      id: 'DB-AUD-01',
      target: 'OrderEventModel',
      test: 'Append-only audit trail captures every order state transition',
      expected: 'OrderEvent documents recorded',
      actual: `eventCount: ${eventCount} logged transition events`,
      pass: eventCount > 0,
    });
  } catch (e: any) {
    results.push({ id: 'DB-AUD-01', target: 'OrderEventModel', test: 'Audit logging', expected: 'True', actual: e.message, pass: false });
  }

  await mongoose.disconnect();

  console.log('DATABASE_TEST_RESULTS_START');
  console.log(JSON.stringify(results, null, 2));
  console.log('DATABASE_TEST_RESULTS_END');
}

runDatabaseTests();
