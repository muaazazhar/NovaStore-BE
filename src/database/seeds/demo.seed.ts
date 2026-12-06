import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';
import dataSource from '../data-source';
import { Category } from '../../entities/categories.entity';
import { Order } from '../../entities/order.entity';
import { PaymentSettings } from '../../entities/payment-settings.entity';
import { Product } from '../../entities/product.entity';
import { Users } from '../../entities/users.entity';
import {
  DEMO_CATEGORIES,
  DEMO_CUSTOMER,
  DEMO_PAYMENT_SETTINGS,
  DEMO_PRODUCTS,
  SeedImageRef,
} from './demo-catalog.data';

dotenv.config({ path: '.env' });
dotenv.config({ path: 'src/.env' });

const logger = new Logger('DemoSeed');

async function downloadImage(
  image: SeedImageRef,
  attempts = 3,
): Promise<{ buffer: Buffer; mime: string; filename: string }> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 30000);
      const response = await fetch(image.url, {
        headers: {
          'User-Agent': 'store-backend-demo-seed/1.0',
          Accept: 'image/*',
        },
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} for ${image.url}`);
      }
      const arrayBuffer = await response.arrayBuffer();
      const contentType =
        response.headers.get('content-type') ?? image.mime ?? 'image/jpeg';
      const mime = contentType.split(';')[0].trim() || 'image/jpeg';
      return {
        buffer: Buffer.from(arrayBuffer),
        mime,
        filename: image.filename,
      };
    } catch (error) {
      lastError = error;
      logger.warn(
        `Image download attempt ${attempt}/${attempts} failed for ${image.filename}`,
      );
      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error(`Failed to download ${image.url}`);
}

function unitPrice(price: number, discount: number): number {
  return Number((price * (1 - discount / 100)).toFixed(2));
}

function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
}

async function seedDemoStore() {
  logger.log('Starting demo store seed...');
  await dataSource.initialize();

  const usersRepo = dataSource.getRepository(Users);
  const categoriesRepo = dataSource.getRepository(Category);
  const productsRepo = dataSource.getRepository(Product);
  const ordersRepo = dataSource.getRepository(Order);
  const settingsRepo = dataSource.getRepository(PaymentSettings);

  // Ensure catalog is empty (safe if migration already ran)
  await dataSource.query(`DELETE FROM "order"`);
  await dataSource.query(`DELETE FROM "product"`);
  await dataSource.query(`DELETE FROM "category"`);
  logger.log('Cleared existing orders, products, and categories');

  // Categories with images
  const categoriesByName = new Map<string, Category>();
  for (const def of DEMO_CATEGORIES) {
    logger.log(`Downloading category image: ${def.name}`);
    const file = await downloadImage(def.image);
    const saved = await categoriesRepo.save(
      categoriesRepo.create({
        name: def.name,
        imageBlob: file.buffer,
        imageMime: file.mime,
        imageFilename: file.filename,
      }),
    );
    categoriesByName.set(def.name, saved);
  }
  logger.log(`Seeded ${DEMO_CATEGORIES.length} categories`);

  // Products with images
  const products: Product[] = [];
  for (const def of DEMO_PRODUCTS) {
    const category = categoriesByName.get(def.categoryName);
    if (!category) {
      throw new Error(`Missing category ${def.categoryName}`);
    }
    logger.log(`Downloading product image: ${def.name}`);
    const file = await downloadImage(def.image);
    const saved = await productsRepo.save(
      productsRepo.create({
        name: def.name,
        price: def.price,
        discount: def.discount,
        imageBlob: file.buffer,
        imageMime: file.mime,
        imageFilename: file.filename,
        category,
      }),
    );
    products.push(saved);
  }
  logger.log(`Seeded ${DEMO_PRODUCTS.length} products`);

  // Admin (upsert from env)
  const adminEmail =
    process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? 'admin@store.com';
  const adminUsername =
    process.env.ADMIN_USERNAME?.trim().toLowerCase() ?? 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD?.trim() ?? 'admin123';
  const adminHash = await bcrypt.hash(adminPassword, 10);

  let admin = await usersRepo.findOne({
    where: [{ email: adminEmail }, { username: adminUsername }],
  });
  if (!admin) {
    admin = usersRepo.create({
      email: adminEmail,
      username: adminUsername,
      firstName: 'Store',
      lastName: 'Admin',
      phone: '+923009998877',
      phoneVerified: true,
      password: adminHash,
      role: 'admin',
      isVerified: true,
      isDemo: true,
    });
  } else {
    admin.email = adminEmail;
    admin.username = adminUsername;
    admin.firstName = admin.firstName || 'Store';
    admin.lastName = admin.lastName || 'Admin';
    admin.phone = admin.phone ?? '+923009998877';
    admin.password = adminHash;
    admin.role = 'admin';
    admin.isVerified = true;
    admin.isDemo = true;
  }
  admin = await usersRepo.save(admin);
  logger.log(`Admin ready (${admin.email} / password from ADMIN_PASSWORD)`);

  // Customer
  const customerHash = await bcrypt.hash(DEMO_CUSTOMER.password, 10);
  let customer = await usersRepo.findOne({
    where: [
      { email: DEMO_CUSTOMER.email },
      { username: DEMO_CUSTOMER.username },
      { phone: DEMO_CUSTOMER.phone },
    ],
  });
  if (!customer) {
    customer = usersRepo.create({
      email: DEMO_CUSTOMER.email,
      username: DEMO_CUSTOMER.username,
      firstName: DEMO_CUSTOMER.firstName,
      lastName: DEMO_CUSTOMER.lastName,
      phone: DEMO_CUSTOMER.phone,
      phoneVerified: true,
      password: customerHash,
      role: 'user',
      isVerified: true,
      isDemo: true,
    });
  } else {
    customer.email = DEMO_CUSTOMER.email;
    customer.username = DEMO_CUSTOMER.username;
    customer.firstName = DEMO_CUSTOMER.firstName;
    customer.lastName = DEMO_CUSTOMER.lastName;
    customer.phone = DEMO_CUSTOMER.phone;
    customer.phoneVerified = true;
    customer.password = customerHash;
    customer.role = 'user';
    customer.isVerified = true;
    customer.isDemo = true;
  }
  customer = await usersRepo.save(customer);
  logger.log(
    `Customer ready (${DEMO_CUSTOMER.email} / ${DEMO_CUSTOMER.password})`,
  );

  // Payment / store settings
  let settings = (await settingsRepo.find({ take: 1 }))[0];
  const featuredIds = products
    .filter((p) =>
      [
        'Red Apples 1kg',
        'Organic Honey 500g',
        'Basmati Rice 5kg',
        'Chicken Breast 1kg',
        'Dark Chocolate Bar 100g',
      ].includes(p.name),
    )
    .map((p) => p.id);

  if (!settings) {
    settings = settingsRepo.create({
      ...DEMO_PAYMENT_SETTINGS,
      featuredProductIds: featuredIds,
    });
  } else {
    Object.assign(settings, {
      ...DEMO_PAYMENT_SETTINGS,
      featuredProductIds: featuredIds,
    });
  }
  await settingsRepo.save(settings);
  logger.log('Payment / store settings updated');

  // Helper to build catalog line items
  const byName = (name: string) => {
    const product = products.find((p) => p.name === name);
    if (!product) {
      throw new Error(`Product not found: ${name}`);
    }
    return product;
  };

  const line = (name: string, quantity: number) => {
    const product = byName(name);
    const price = unitPrice(Number(product.price), Number(product.discount));
    return {
      productId: product.id,
      name: product.name,
      unitPrice: price,
      quantity,
      lineTotal: Number((price * quantity).toFixed(2)),
    };
  };

  const deliveryCharge = Number(DEMO_PAYMENT_SETTINGS.deliveryCharge);

  type OrderSeed = {
    status: string;
    paymentMethod: string;
    walletProvider?: string | null;
    paymentReference?: string | null;
    address: string;
    items: ReturnType<typeof line>[];
    daysAgo: number;
    cancellationReason?: string | null;
    orderType?: string;
    customItems?: Array<{
      name: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
      isCustom: true;
    }>;
  };

  const orderSeeds: OrderSeed[] = [
    {
      status: 'fulfilled',
      paymentMethod: 'cash_on_delivery',
      address: 'House 12, Street 4, Gulberg III, Lahore',
      items: [line('Red Apples 1kg', 2), line('Full Cream Milk 1L', 1)],
      daysAgo: 12,
    },
    {
      status: 'fulfilled',
      paymentMethod: 'bank_transfer',
      paymentReference: 'HBL-TXN-98421',
      address: 'House 12, Street 4, Gulberg III, Lahore',
      items: [
        line('Basmati Rice 5kg', 1),
        line('Organic Honey 500g', 1),
        line('Turmeric Powder 200g', 2),
      ],
      daysAgo: 8,
    },
    {
      status: 'processing',
      paymentMethod: 'wallet',
      walletProvider: 'easypaisa',
      paymentReference: 'EP-778812',
      address: 'Flat 3B, Askari 11, Lahore',
      items: [line('Chicken Breast 1kg', 1), line('Tomatoes 1kg', 2)],
      daysAgo: 2,
    },
    {
      status: 'pending',
      paymentMethod: 'cash_on_delivery',
      address: 'House 12, Street 4, Gulberg III, Lahore',
      items: [
        line('Sourdough Bread Loaf', 1),
        line('Farm Eggs Dozen', 1),
        line('Orange Juice 1L', 2),
      ],
      daysAgo: 0,
    },
    {
      status: 'cancelled',
      paymentMethod: 'cash_on_delivery',
      address: 'House 12, Street 4, Gulberg III, Lahore',
      items: [line('Dark Chocolate Bar 100g', 3)],
      daysAgo: 5,
      cancellationReason: 'Customer requested cancellation before packing',
    },
    {
      status: 'pending',
      paymentMethod: 'cash_on_delivery',
      orderType: 'custom',
      address: 'House 12, Street 4, Gulberg III, Lahore',
      items: [],
      customItems: [
        {
          name: 'Organic honey 500g (local brand)',
          quantity: 1,
          unitPrice: 0,
          lineTotal: 0,
          isCustom: true,
        },
        {
          name: 'Fresh coriander bunch',
          quantity: 1,
          unitPrice: 0,
          lineTotal: 0,
          isCustom: true,
        },
      ],
      daysAgo: 1,
    },
  ];

  for (const [index, seed] of orderSeeds.entries()) {
    const isCustom = seed.orderType === 'custom';
    const items = isCustom ? (seed.customItems ?? []) : seed.items;
    const subtotal = isCustom
      ? 0
      : items.reduce((sum, item) => sum + Number(item.lineTotal), 0);
    const charge = isCustom ? 0 : deliveryCharge;
    const total = subtotal + charge;

    const order = ordersRepo.create({
      user: customer,
      orderType: seed.orderType ?? 'catalog',
      address: seed.address,
      items,
      paymentMethod: seed.paymentMethod,
      walletProvider: seed.walletProvider ?? null,
      paymentReference: seed.paymentReference ?? null,
      receiptNumber: `RCP-DEMO-${Date.now()}-${index + 1}`,
      subtotalAmount: subtotal,
      deliveryCharge: charge,
      totalAmount: total,
      status: seed.status,
      cancellationReason: seed.cancellationReason ?? null,
      createdAt: daysAgo(seed.daysAgo),
      updatedAt: daysAgo(seed.daysAgo),
    });
    await ordersRepo.save(order);
  }
  logger.log(`Seeded ${orderSeeds.length} customer orders`);

  await dataSource.destroy();
  logger.log('Demo store seed completed successfully');
  logger.log('--- Login credentials ---');
  logger.log(`Admin:    ${adminEmail} / ${adminPassword}`);
  logger.log(`Customer: ${DEMO_CUSTOMER.email} / ${DEMO_CUSTOMER.password}`);
}

seedDemoStore().catch(async (error: unknown) => {
  logger.error(
    'Demo seed failed',
    error instanceof Error ? error.stack : String(error),
  );
  if (dataSource.isInitialized) {
    await dataSource.destroy();
  }
  process.exit(1);
});
