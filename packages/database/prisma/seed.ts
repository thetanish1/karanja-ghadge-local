import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Karanjaghadge Local (AapnaCart) database...');

  // 1. System Settings (Guide Page 11 - Pilot values)
  const settings = [
    { key: 'COMMISSION_PERCENT', value: { percent: 0 } },
    { key: 'DELIVERY_FEE_PAISE', value: { amountPaise: 0 } },
    { key: 'PLATFORM_FEE_PAISE', value: { amountPaise: 0 } },
    { key: 'RIDER_BASE_PAY_PAISE', value: { amountPaise: 4500 } }, // Rs 45
    { key: 'SHOP_ACCEPT_TIMER_SECONDS', value: { seconds: 35 } },
    { key: 'ORDER_EXPIRY_SECONDS', value: { seconds: 90 } },
    { key: 'RIDER_OFFER_TIMER_SECONDS', value: { seconds: 30 } },
    { key: 'DELIVERY_RADIUS_METERS', value: { radiusM: 7000 } },
  ];

  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  // 2. Categories
  const categoriesData = [
    { name: 'Grocery & Kirana', sortOrder: 1 },
    { name: 'Vegetables & Fruits', sortOrder: 2 },
    { name: 'Dairy & Milk', sortOrder: 3 },
    { name: 'Bakery & Snacks', sortOrder: 4 },
    { name: 'Electrical & Electronics', sortOrder: 5 },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoriesData) {
    const created = await prisma.category.create({
      data: cat,
    });
    categoryMap[cat.name] = created.id;
  }

  // 3. Admin User
  const adminUser = await prisma.user.create({
    data: {
      phone: '+919999999999',
      name: 'System Admin',
      email: 'admin@karanjacart.in',
      roles: {
        create: { role: 'admin', status: 'active' },
      },
    },
  });

  // 4. Three Customers
  const customer1 = await prisma.user.create({
    data: {
      phone: '+919823456781',
      name: 'Akash Kumar',
      email: 'akash@karanja.in',
      roles: { create: { role: 'customer', status: 'active' } },
      consents: {
        create: [
          { document: 'terms', version: '1.0' },
          { document: 'privacy', version: '1.0' },
          { document: 'location', version: '1.0' },
        ],
      },
    },
  });

  await prisma.user.create({
    data: {
      phone: '+919823456782',
      name: 'Priya Sharma',
      roles: { create: { role: 'customer', status: 'active' } },
    },
  });

  await prisma.user.create({
    data: {
      phone: '+919823456783',
      name: 'Rahul Deshmukh',
      roles: { create: { role: 'customer', status: 'active' } },
    },
  });

  // 5. Three Riders
  const ridersData = [
    { name: 'Suresh Kumar', phone: '+919823456784', vehicleNo: 'MH-32-AB-1234' },
    { name: 'Raju Ghadge', phone: '+919823456785', vehicleNo: 'MH-32-CD-5678' },
    { name: 'Amit Shinde', phone: '+919823456786', vehicleNo: 'MH-32-EF-9012' },
  ];

  for (const r of ridersData) {
    const user = await prisma.user.create({
      data: {
        phone: r.phone,
        name: r.name,
        roles: { create: { role: 'rider', status: 'active' } },
        rider: {
          create: {
            vehicleType: 'ev_two_wheeler',
            vehicleNo: r.vehicleNo,
            kycStatus: 'approved',
            isOnline: true,
            currentLat: 21.1714,
            currentLng: 78.5484,
            batteryPct: 88,
          },
        },
      },
    });
  }

  // 6. Five Verified Shops across categories with 30 products each
  const shopsConfig = [
    {
      name: 'Shree Ganesh Kirana & General Stores',
      categoryName: 'Grocery & Kirana',
      phone: '+919423188901',
      ownerName: 'Ganesh Gupta',
      prefix: 'Kirana Item',
    },
    {
      name: 'Karanja Fresh Sabzi Mandi',
      categoryName: 'Vegetables & Fruits',
      phone: '+919423188902',
      ownerName: 'Vikas Patil',
      prefix: 'Farm Fresh',
    },
    {
      name: 'MahaLaxmi Dairy & Milk Parlour',
      categoryName: 'Dairy & Milk',
      phone: '+919423188903',
      ownerName: 'Sunil Gaikwad',
      prefix: 'Pure Dairy',
    },
    {
      name: 'Karan Bakery & Confectionery',
      categoryName: 'Bakery & Snacks',
      phone: '+919423188904',
      ownerName: 'Karan Wankhede',
      prefix: 'Oven Fresh',
    },
    {
      name: 'Patil Electronics & Home Needs',
      categoryName: 'Electrical & Electronics',
      phone: '+919423188905',
      ownerName: 'Prakash Patil',
      prefix: 'Appliances',
    },
  ];

  for (const s of shopsConfig) {
    const merchantUser = await prisma.user.create({
      data: {
        phone: s.phone,
        name: s.ownerName,
        roles: { create: { role: 'shopkeeper', status: 'active' } },
      },
    });

    const categoryId = categoryMap[s.categoryName];
    const shop = await prisma.shop.create({
      data: {
        ownerUserId: merchantUser.id,
        name: s.name,
        categoryId: categoryId,
        address: 'Main Market, Civil Lines, Karanja (Ghadge), 442203',
        lat: 21.1714,
        lng: 78.5484,
        deliveryRadiusM: 7000,
        status: 'approved',
        isOpen: true,
        fssaiNo: '21523000001234',
        gstin: '27AABCK1234F1Z5',
      },
    });

    // 30 Products for each shop (150 total)
    const productRows = [];
    for (let i = 1; i <= 30; i++) {
      const pricePaise = BigInt((40 + (i * 15)) * 100);
      const mrpPaise = BigInt((50 + (i * 15)) * 100);
      productRows.push({
        shopId: shop.id,
        categoryId: categoryId,
        name: `${s.prefix} Pack #${i}`,
        unitLabel: i % 2 === 0 ? '1 kg' : '500 g',
        mrpPaise,
        pricePaise,
        inStock: true,
        rackLocation: `Rack-${String.fromCharCode(65 + (i % 4))}-${(i % 5) + 1}`,
      });
    }

    await prisma.product.createMany({
      data: productRows,
    });
  }

  console.log('✅ Seeding complete: 1 Admin, 3 Customers, 3 Riders, 5 Shops, 150 Products.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
