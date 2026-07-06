const express = require('express');
const Data = require('../models/Data');
const auth = require('../middleware/auth');

const router = express.Router();

// Upload data
router.post('/upload', auth, async (req, res) => {
  try {
    const { fileName, rawData, generalData, salesData, productData, customerData, columnMapping } = req.body;

    const data = new Data({
      userId: req.user._id,
      fileName,
      rawData,
      generalData,
      salesData,
      productData,
      customerData,
      columnMapping
    });

    await data.save();

    res.status(201).json({
      message: 'Data uploaded successfully',
      dataId: data._id
    });
  } catch (error) {
    res.status(500).json({ message: 'Upload failed', error: error.message });
  }
});

// Get user data
router.get('/user-data', auth, async (req, res) => {
  try {
    const data = await Data.findOne({ userId: req.user._id }).sort({ createdAt: -1 });
    
    if (!data) {
      return res.json({ userData: null });
    }

    // Process the data to match frontend expectations
    const userData = {
      generalData: data.generalData || [],
      salesData: data.salesData || [],
      productData: data.productData || [],
      customerData: data.customerData || [],
      columnMapping: data.columnMapping || {},
      rawData: data.rawData || [],
      fileName: data.fileName,
      uploadedAt: data.createdAt,
      // Add computed properties for frontend compatibility
      availableColumns: data.columnMapping ? Object.values(data.columnMapping).flat() : [],
      isLargeDataset: (data.rawData && data.rawData.length > 10000),
      originalRowCount: data.rawData ? data.rawData.length : 0,
      processedRowCount: data.salesData ? data.salesData.length : 0,
      hasSalesData: data.salesData && data.salesData.length > 0,
      hasProductData: data.productData && data.productData.length > 0,
      hasCustomerData: data.customerData && data.customerData.length > 0,
      uploadedFiles: data.fileName ? [{
        name: data.fileName,
        uploadDate: data.createdAt,
        recordCount: data.rawData ? data.rawData.length : 0,
        salesRecords: data.salesData ? data.salesData.length : 0,
        columns: data.columnMapping ? Object.values(data.columnMapping).flat().length : 0
      }] : []
    };

    res.json({ userData });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch data', error: error.message });
  }
});

// Delete user data
router.delete('/user-data', auth, async (req, res) => {
  try {
    await Data.deleteMany({ userId: req.user._id });
    res.json({ message: 'All data deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete data', error: error.message });
  }
});

module.exports = router;