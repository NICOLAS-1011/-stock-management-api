import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data (in reverse order of dependencies)
  await prisma.movement.deleteMany({});
  await prisma.productLocation.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.supplier.deleteMany({});
  await prisma.location.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.user.deleteMany({});

  // 1. Create Admin User
  const hashedPassword = bcrypt.hashSync('Admin123!', 10);
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@inventory.com',
      password: hashedPassword,
      name: 'Admin',
      role: 'ADMIN',
    },
  });
  console.log('✅ Created admin user:', adminUser.email);

  // 2. Create Categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Electrónicos',
        description: 'Equipos y dispositivos electrónicos',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Mobiliario',
        description: 'Muebles y equipamiento de oficina',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Insumos',
        description: 'Materiales y suministros consumibles',
      },
    }),
  ]);
  console.log('✅ Created 3 categories');

  // 3. Create Locations
  const locations = await Promise.all([
    prisma.location.create({
      data: {
        name: 'Almacén Principal',
        address: 'Calle Principal 123, Piso 1',
      },
    }),
    prisma.location.create({
      data: {
        name: 'Almacén Secundario',
        address: 'Avenida Secundaria 456, Piso 2',
      },
    }),
  ]);
  console.log('✅ Created 2 locations');

  // 4. Create Suppliers
  const suppliers = await Promise.all([
    prisma.supplier.create({
      data: {
        name: 'TechSupply Inc.',
        contactName: 'Juan García',
        phone: '+34 912 345 678',
        email: 'contact@techsupply.com',
      },
    }),
    prisma.supplier.create({
      data: {
        name: 'Office Solutions Ltd.',
        contactName: 'María López',
        phone: '+34 913 456 789',
        email: 'sales@officesolutions.com',
      },
    }),
  ]);
  console.log('✅ Created 2 suppliers');

  // 5. Create Products (one per category)
  const products = await Promise.all([
    prisma.product.create({
      data: {
        sku: 'ELEC-001',
        name: 'Monitor Dell 24"',
        description: 'Monitor LED Full HD 1920x1080',
        price: '199.99',
        categoryId: categories[0].id,
        supplierId: suppliers[0].id,
      },
    }),
    prisma.product.create({
      data: {
        sku: 'MOBL-001',
        name: 'Escritorio Ejecutivo',
        description: 'Escritorio de madera con 3 cajones',
        price: '450.00',
        categoryId: categories[1].id,
        supplierId: suppliers[1].id,
      },
    }),
    prisma.product.create({
      data: {
        sku: 'INSU-001',
        name: 'Papel A4 (Resma)',
        description: 'Papel blanco 80g/m² - 500 hojas',
        price: '5.50',
        categoryId: categories[2].id,
        supplierId: suppliers[1].id,
      },
    }),
  ]);
  console.log('✅ Created 3 products');

  // 6. Create ProductLocations (each product in both locations with different stock)
  await Promise.all([
    // Monitor in both locations
    prisma.productLocation.create({
      data: {
        productId: products[0].id,
        locationId: locations[0].id,
        currentStock: 15,
        minimumStock: 5,
      },
    }),
    prisma.productLocation.create({
      data: {
        productId: products[0].id,
        locationId: locations[1].id,
        currentStock: 8,
        minimumStock: 3,
      },
    }),
    // Escritorio in both locations
    prisma.productLocation.create({
      data: {
        productId: products[1].id,
        locationId: locations[0].id,
        currentStock: 12,
        minimumStock: 2,
      },
    }),
    prisma.productLocation.create({
      data: {
        productId: products[1].id,
        locationId: locations[1].id,
        currentStock: 6,
        minimumStock: 1,
      },
    }),
    // Papel in both locations
    prisma.productLocation.create({
      data: {
        productId: products[2].id,
        locationId: locations[0].id,
        currentStock: 100,
        minimumStock: 20,
      },
    }),
    prisma.productLocation.create({
      data: {
        productId: products[2].id,
        locationId: locations[1].id,
        currentStock: 50,
        minimumStock: 10,
      },
    }),
  ]);
  console.log('✅ Created 6 product locations');

  console.log('\n📊 Seed Summary:');
  console.log(`   - 1 Admin User`);
  console.log(`   - 3 Categories`);
  console.log(`   - 2 Locations`);
  console.log(`   - 2 Suppliers`);
  console.log(`   - 3 Products`);
  console.log(`   - 6 ProductLocations`);
  console.log('\n✨ Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
