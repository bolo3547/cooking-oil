const { initializeDatabase } = require('../config/database');
const User = require('../models/User');

async function seed() {
  await initializeDatabase();
  const adminEmail = process.env.DEV_ADMIN_EMAIL || 'admin@example.com';
  const adminPassword = process.env.DEV_ADMIN_PASSWORD || 'admin123';
  const existing = await User.findOne({ where: { email: adminEmail } });
  if (existing) {
    console.log('Admin user already exists:', adminEmail);
    process.exit(0);
  }

  const user = await User.create({ name: 'Admin User', email: adminEmail, password: adminPassword, role: 'admin' });
  console.log('Created admin user:', adminEmail, 'password:', adminPassword);
  process.exit(0);
}

seed().catch(err => {
  console.error('Error seeding admin:', err);
  process.exit(1);
});
