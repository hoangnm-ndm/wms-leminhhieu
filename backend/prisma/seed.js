import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Define Permissions
  const permissionsList = [
    // Users permissions
    { name: 'Read Users', code: 'users:read', description: 'View user list and details' },
    { name: 'Write Users', code: 'users:write', description: 'Create, update, toggle status of users' },
    
    // Roles permissions
    { name: 'Read Roles', code: 'roles:read', description: 'View roles and their permissions' },
    { name: 'Write Roles', code: 'roles:write', description: 'Modify role assignments and permissions' },

    // Warehouses permissions
    { name: 'Read Warehouses', code: 'warehouses:read', description: 'View warehouses' },
    { name: 'Write Warehouses', code: 'warehouses:write', description: 'Create, update, delete warehouses' },

    // Products permissions
    { name: 'Read Products', code: 'products:read', description: 'View products and categories' },
    { name: 'Write Products', code: 'products:write', description: 'Create, update, delete products/categories' },

    // Suppliers permissions
    { name: 'Read Suppliers', code: 'suppliers:read', description: 'View suppliers' },
    { name: 'Write Suppliers', code: 'suppliers:write', description: 'Create, update, delete suppliers' },

    // Customers permissions
    { name: 'Read Customers', code: 'customers:read', description: 'View customers' },
    { name: 'Write Customers', code: 'customers:write', description: 'Create, update, delete customers' },
  ];

  const dbPermissions = [];
  for (const perm of permissionsList) {
    const upserted = await prisma.permission.upsert({
      where: { code: perm.code },
      update: { name: perm.name, description: perm.description },
      create: perm,
    });
    dbPermissions.push(upserted);
  }
  console.log(`Upserted ${dbPermissions.length} permissions.`);

  // 2. Define Roles
  const rolesList = [
    { name: 'Administrator', code: 'ADMIN', description: 'Full access to all system features' },
    { name: 'Warehouse Manager', code: 'WAREHOUSE_MANAGER', description: 'Manage inventory, products, and documents' },
    { name: 'Warehouse Staff', code: 'STAFF', description: 'Execute receipt and issue operations' },
  ];

  const dbRoles = {};
  for (const role of rolesList) {
    const upserted = await prisma.role.upsert({
      where: { code: role.code },
      update: { name: role.name, description: role.description },
      create: role,
    });
    dbRoles[role.code] = upserted;
  }
  console.log('Upserted roles.');

  // 3. Assign Permissions to Roles
  // ADMIN role gets all permissions
  await prisma.rolePermission.deleteMany({
    where: { roleId: dbRoles['ADMIN'].id }
  });
  await prisma.rolePermission.createMany({
    data: dbPermissions.map(p => ({
      roleId: dbRoles['ADMIN'].id,
      permissionId: p.id,
    })),
  });

  // WAREHOUSE_MANAGER gets most except users and roles write
  const managerPermissions = dbPermissions.filter(p => 
    !p.code.startsWith('users:write') && 
    !p.code.startsWith('roles:write')
  );
  await prisma.rolePermission.deleteMany({
    where: { roleId: dbRoles['WAREHOUSE_MANAGER'].id }
  });
  await prisma.rolePermission.createMany({
    data: managerPermissions.map(p => ({
      roleId: dbRoles['WAREHOUSE_MANAGER'].id,
      permissionId: p.id,
    })),
  });

  // STAFF gets read-only and warehouse/product write if needed (adjust as per standard ops)
  // Let's give staff read for all and write for warehouses/products/suppliers/customers:read
  const staffPermissions = dbPermissions.filter(p => 
    p.code.endsWith(':read')
  );
  await prisma.rolePermission.deleteMany({
    where: { roleId: dbRoles['STAFF'].id }
  });
  await prisma.rolePermission.createMany({
    data: staffPermissions.map(p => ({
      roleId: dbRoles['STAFF'].id,
      permissionId: p.id,
    })),
  });
  console.log('Assigned permissions to roles.');

  // 4. Create Default Admin User
  const adminEmail = 'admin@wms.com';
  const adminUser = await prisma.user.findUnique({
    where: { email: adminEmail }
  });

  if (!adminUser) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('Admin123456', salt);
    await prisma.user.create({
      data: {
        username: 'Admin',
        email: adminEmail,
        passwordHash,
        status: 'ACTIVE',
        roleId: dbRoles['ADMIN'].id,
      },
    });
    console.log('Default admin user created: admin@wms.com / Admin123456');
  } else {
    console.log('Admin user already exists.');
  }

  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
