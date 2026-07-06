const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const addSampleUser = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas');

    // Create sample user
    const sampleUser = new User({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'password123',
      phone: '+1234567890',
      address: {
        street: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'USA'
      }
    });

    await sampleUser.save();
    console.log('✅ Sample user added to users collection');

    // Verify data
    const userCount = await User.countDocuments();
    console.log(`📊 Total users in collection: ${userCount}`);

    const user = await User.findOne({}, '-password');
    console.log('👤 Sample User Data:', user);

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    mongoose.disconnect();
  }
};

addSampleUser();