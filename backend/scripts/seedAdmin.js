require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { connectDatabase } = require('../config/database');

async function seedAdmin() {
  await connectDatabase();
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  if (!email || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_NAME) {
    throw new Error('ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD are required');
  }

  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = 'admin';
    existing.name = process.env.ADMIN_NAME;
    existing.password = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12);
    await existing.save();
  } else {
    await User.create({
      name: process.env.ADMIN_NAME,
      email,
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12),
      role: 'admin'
    });
  }

  console.log(`Administrator account ready: ${email}`);
  process.exit(0);
}

seedAdmin().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
