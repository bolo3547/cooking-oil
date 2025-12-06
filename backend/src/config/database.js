const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'oil_monitor',
  process.env.DB_USER || 'denuel',
  process.env.DB_PASSWORD || 'emmanuel123',
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'mysql',
    logging: false,
    dialectOptions: {
      // Handle MySQL strict mode and invalid dates
      dateStrings: true,
      typeCast: true,
      flags: '+ALLOW_INVALID_DATES',
    },
    define: {
      timestamps: true,
      createdAt: 'createdAt',
      updatedAt: 'updatedAt',
    },
  }
);

async function initializeDatabase() {
  try {
    await sequelize.authenticate();
    console.log('Database connected');
    // By default do a non-destructive sync to preserve user accounts and data.
    // For development you can set DB_FORCE_SYNC=true in your .env to force drop+recreate.
    if (process.env.DB_FORCE_SYNC === 'true') {
      console.log('DB_FORCE_SYNC=true -> dropping existing tables and recreating (development mode)');
      await sequelize.drop();
      await sequelize.sync({ force: true });
      console.log('Database dropped and recreated (force sync)');
    } else {
      await sequelize.sync();
      console.log('Database synchronized (safe mode)');
    }

    // Optional: seed a default admin account for local development if none exists.
    // Controlled by DB_SEED_ADMIN=true and uses env vars for credentials.
    try {
      if (process.env.DB_SEED_ADMIN === 'true') {
        const User = require('../models/User');
        const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
        const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'admin123';
        const existing = await User.findOne({ where: { email: adminEmail } });
        if (!existing) {
          await User.create({ name: 'Admin', email: adminEmail, password: adminPassword, role: 'admin' });
          console.log(`Seeded admin user: ${adminEmail} / ${adminPassword}`);
        } else {
          console.log('Admin user already exists; skipping seed.');
        }
      }
    } catch (seedErr) {
      console.error('Admin seed error:', seedErr);
    }
  } catch (error) {
    console.error('Database connection failed:', error);
  }
}

module.exports = { sequelize, initializeDatabase };