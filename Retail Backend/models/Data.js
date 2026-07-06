const mongoose = require('mongoose');

const dataSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  fileName: {
    type: String,
    required: true
  },
  rawData: [{
    type: mongoose.Schema.Types.Mixed
  }],
  generalData: [{
    type: mongoose.Schema.Types.Mixed
  }],
  salesData: [{
    date: String,
    amount: Number,
    customer: String,
    product: String
  }],
  productData: [{
    name: String,
    category: String,
    revenue: Number,
    unitsSold: Number,
    profit: Number
  }],
  customerData: [{
    name: String,
    totalSpent: Number,
    orders: Number,
    region: String
  }],
  columnMapping: {
    dateColumns: [String],
    numericColumns: [String],
    productColumns: [String],
    customerColumns: [String]
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Data', dataSchema);