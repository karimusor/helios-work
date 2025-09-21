import 'dotenv/config';
import mongoose from 'mongoose';
const uri = process.env.MONGODB_URI;
try {
  await mongoose.connect(uri);
  console.log('✅ Mongo OK');
} catch (e) {
  console.error('❌ Mongo FAIL');
  console.error(e);
} finally {
  await mongoose.disconnect();
}
