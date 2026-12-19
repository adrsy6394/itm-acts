import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';

dotenv.config();

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'admin@itm.edu').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const name = process.env.ADMIN_NAME || 'ITM Admin';
  const mobile = process.env.ADMIN_MOBILE || '9999999999';

  await connectDB();

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`Admin already exists: ${email}`);
    process.exit(0);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  await User.create({
    name,
    email,
    password: hashedPassword,
    role: 'admin',
    mobile,
    status: 'active',
    mustChangePassword: false,
  });

  console.log(`Initial Admin created: ${email}`);
  process.exit(0);
}

seedAdmin().catch((err) => {
  console.error('Admin seed failed:', err);
  process.exit(1);
});
