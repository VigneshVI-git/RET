const mongoose = require('mongoose');
const User = require('./models/User');
const Admin = require('./models/Admin');
const Product = require('./models/Product');
require('dotenv').config();

const testDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');

    // Check collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('\n📁 Available collections:');
    collections.forEach(col => console.log(`  - ${col.name}`));

    // Count documents
    const userCount = await User.countDocuments();
    const adminCount = await Admin.countDocuments();
    const productCount = await Product.countDocuments();

    console.log('\n📊 Document counts:');
    console.log(`  - Users: ${userCount}`);
    console.log(`  - Admins: ${adminCount}`);
    console.log(`  - Products: ${productCount}`);

    // Show sample data
    if (adminCount > 0) {
      const admin = await Admin.findOne({}, '-password');
      console.log('\n👤 Sample Admin:', admin);
    }

    if (userCount > 0) {
      const user = await User.findOne({}, '-password');
      console.log('\n👤 Sample User:', user);
    }

    if (productCount > 0) {
      const product = await Product.findOne({});
      console.log('\n📦 Sample Product:', product);
    }

  } catch (error) {
    console.error('❌ Database test failed:', error);
  } finally {
    mongoose.disconnect();
  }
};

testDatabase();