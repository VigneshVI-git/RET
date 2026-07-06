const mongoose = require('mongoose');
const Product = require('./models/Product');
const Admin = require('./models/Admin');
require('dotenv').config();

const addSampleProduct = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');

    // Get admin ID
    const admin = await Admin.findOne();
    if (!admin) {
      console.log('❌ No admin found. Run seed-admin first.');
      return;
    }

    // Create sample product
    const sampleProduct = new Product({
      name: 'Wireless Headphones',
      description: 'High-quality wireless headphones with noise cancellation',
      category: 'Electronics',
      price: 199.99,
      cost: 120.00,
      stock: 50,
      sku: 'WH-001',
      addedBy: admin._id
    });

    await sampleProduct.save();
    console.log('✅ Sample product added to products collection');

    // Verify data
    const productCount = await Product.countDocuments();
    console.log(`📊 Total products in collection: ${productCount}`);

    const product = await Product.findOne().populate('addedBy', 'username');
    console.log('📦 Sample Product Data:', product);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.disconnect();
  }
};

addSampleProduct();