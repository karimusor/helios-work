import 'dotenv/config';
import mongoose from 'mongoose';
import AdminUser from '../models/AdminUser.js';

await mongoose.connect(process.env.MONGODB_URI);
const email = process.env.ADMIN_EMAIL || 'rh@helioswork.ch';
const pass = process.env.ADMIN_PASSWORD || 'Helios123!';
let u = await AdminUser.findOne({ email });
if (!u) {
  u = await AdminUser.create({ email, password: pass });
  console.log('Seeded admin:', email);
} else {
  console.log('Admin already exists:', email);
}
await mongoose.disconnect();
