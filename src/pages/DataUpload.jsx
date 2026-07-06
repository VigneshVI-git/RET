import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Download } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';

const DataUpload = () => {
  const [uploadStatus, setUploadStatus] = useState('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  
  const { updateUserData, userData } = useAuth();

  const parseCSV = async (text) => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) throw new Error('File must have at least a header and one data row');
    
    console.log(`Processing ${lines.length} lines from CSV`);
    
    const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/"/g, ''));
    const data = [];
    
    // For large files, process in chunks and show progress
    const chunkSize = 1000;
    const totalChunks = Math.ceil((lines.length - 1) / chunkSize);
    
    for (let chunk = 0; chunk < totalChunks; chunk++) {
      const startIdx = chunk * chunkSize + 1; // +1 to skip header
      const endIdx = Math.min(startIdx + chunkSize, lines.length);
      
      console.log(`Processing chunk ${chunk + 1}/${totalChunks} (rows ${startIdx} to ${endIdx - 1})`);
      
      for (let i = startIdx; i < endIdx; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
        if (values.length >= headers.length) {
          const row = {};
          headers.forEach((header, index) => {
            row[header] = values[index] || '';
          });
          data.push(row);
        }
      }
      
      // Allow UI to update during processing for large files
      if (chunk % 10 === 0 && totalChunks > 10) {
        await new Promise(resolve => setTimeout(resolve, 1));
      }
    }
    
    console.log(`Successfully parsed ${data.length} rows`);
    return data;
  };

  const processUploadedData = (data) => {
    console.log(`Processing ${data.length} rows of data`);
    
    if (!data || data.length === 0) {
      throw new Error('No data to process');
    }

    // Get all available columns from the first row
    const availableColumns = Object.keys(data[0]);
    console.log('Available columns:', availableColumns);
    
    // Try to identify column types automatically
    const columnMapping = identifyColumns(data, availableColumns);
    console.log('Column mapping:', columnMapping);

    const salesData = [];
    const productData = {};
    const customerData = {};
    const generalData = [];
    const isLargeDataset = data.length > 10000;
    
    console.log(`Dataset size: ${data.length} rows - ${isLargeDataset ? 'LARGE' : 'NORMAL'} processing mode`);

    // Process data based on available columns
    data.forEach((row, index) => {
      // Create a general data entry for all rows
      const generalEntry = { ...row, _rowIndex: index + 1 };
      generalData.push(generalEntry);
      
      // Try to extract sales-related data if possible
      const dateValue = getColumnValue(row, columnMapping.dateColumns);
      const amountValue = getColumnValue(row, columnMapping.numericColumns);
      const productValue = getColumnValue(row, columnMapping.productColumns);
      const customerValue = getColumnValue(row, columnMapping.customerColumns);
      const categoryValue = getColumnValue(row, columnMapping.categoryColumns) || 'General';
      const regionValue = getColumnValue(row, columnMapping.regionColumns) || 'Unknown';
      
      // Convert amount to number if possible
      let amount = 0;
      if (amountValue) {
        const cleanAmount = String(amountValue).replace(/[^0-9.-]/g, '');
        amount = parseFloat(cleanAmount) || 0;
      }
      
      // If we have enough data for sales analysis, add it
      if (dateValue && amount > 0) {
        const salesEntry = {
          date: dateValue,
          amount: amount,
          product: productValue || 'Unknown Product',
          customer: customerValue || 'Unknown Customer',
          category: categoryValue,
          region: regionValue
        };
        salesData.push(salesEntry);

        // Process product data
        const productKey = productValue || 'Unknown Product';
        if (!productData[productKey]) {
          productData[productKey] = {
            name: productKey,
            unitsSold: 0,
            revenue: 0,
            profit: 0,
            category: categoryValue
          };
        }
        productData[productKey].unitsSold += 1;
        productData[productKey].revenue += amount;
        productData[productKey].profit += amount * 0.25;

        // Process customer data
        const customerKey = customerValue || 'Unknown Customer';
        if (!customerData[customerKey]) {
          customerData[customerKey] = {
            id: `CUST-${String(Object.keys(customerData).length + 1).padStart(3, '0')}`,
            name: customerKey,
            email: `${customerKey.toLowerCase().replace(/[^a-z0-9]/g, '.')}@example.com`,
            orders: 0,
            totalSpent: 0,
            region: regionValue
          };
        }
        customerData[customerKey].orders += 1;
        customerData[customerKey].totalSpent += amount;
      }
    });

    // For large datasets, optimize the data
    let finalSalesData = salesData;
    let finalProductData = Object.values(productData);
    let finalCustomerData = Object.values(customerData);
    let finalGeneralData = generalData;
    
    if (isLargeDataset) {
      console.log('Optimizing large dataset for performance...');
      
      // Limit general data to first 1000 rows for preview
      finalGeneralData = generalData.slice(0, 1000);
      
      if (finalProductData.length > 0) {
        finalProductData = finalProductData
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 1000);
      }
        
      if (finalCustomerData.length > 0) {
        finalCustomerData = finalCustomerData
          .sort((a, b) => b.totalSpent - a.totalSpent)
          .slice(0, 1000);
      }
        
      if (finalSalesData.length > 5000) {
        const sortedSales = salesData.sort((a, b) => new Date(b.date) - new Date(a.date));
        const recentSales = sortedSales.slice(0, 5000);
        const olderSales = sortedSales.slice(5000);
        const sampledOlderSales = olderSales.filter((_, index) => index % 10 === 0);
        finalSalesData = [...recentSales, ...sampledOlderSales];
      }
    }

    const processedData = {
      salesData: finalSalesData,
      productData: finalProductData,
      customerData: finalCustomerData,
      generalData: finalGeneralData,
      columnMapping,
      availableColumns,
      isLargeDataset,
      originalRowCount: data.length,
      processedRowCount: finalSalesData.length,
      hasSalesData: finalSalesData.length > 0,
      hasProductData: finalProductData.length > 0,
      hasCustomerData: finalCustomerData.length > 0
    };
    
    console.log('Final processed data summary:', {
      originalRows: data.length,
      generalData: finalGeneralData.length,
      salesData: finalSalesData.length,
      products: finalProductData.length,
      customers: finalCustomerData.length,
      columns: availableColumns.length,
      isLarge: isLargeDataset
    });
    
    return processedData;
  };
  
  // Helper function to identify column types
  const identifyColumns = (data, columns) => {
    const dateColumns = [];
    const numericColumns = [];
    const productColumns = [];
    const customerColumns = [];
    const categoryColumns = [];
    const regionColumns = [];
    
    columns.forEach(col => {
      const lowerCol = col.toLowerCase();
      const sampleValues = data.slice(0, 10).map(row => row[col]).filter(val => val && val.toString().trim());
      
      // Check for date columns
      if (lowerCol.includes('date') || lowerCol.includes('time') || lowerCol.includes('created') || lowerCol.includes('updated')) {
        dateColumns.push(col);
      }
      // Check for numeric columns (amount, price, cost, etc.)
      else if (lowerCol.includes('amount') || lowerCol.includes('price') || lowerCol.includes('cost') || 
               lowerCol.includes('total') || lowerCol.includes('revenue') || lowerCol.includes('sales') ||
               lowerCol.includes('value') || lowerCol.includes('fee')) {
        // Verify it's actually numeric
        const numericCount = sampleValues.filter(val => !isNaN(parseFloat(String(val).replace(/[^0-9.-]/g, '')))).length;
        if (numericCount > sampleValues.length * 0.5) {
          numericColumns.push(col);
        }
      }
      // Check for product columns
      else if (lowerCol.includes('product') || lowerCol.includes('item') || lowerCol.includes('service') ||
               lowerCol.includes('name') || lowerCol.includes('title') || lowerCol.includes('description')) {
        productColumns.push(col);
      }
      // Check for customer columns
      else if (lowerCol.includes('customer') || lowerCol.includes('client') || lowerCol.includes('user') ||
               lowerCol.includes('buyer') || lowerCol.includes('contact')) {
        customerColumns.push(col);
      }
      // Check for category columns
      else if (lowerCol.includes('category') || lowerCol.includes('type') || lowerCol.includes('class') ||
               lowerCol.includes('group') || lowerCol.includes('department')) {
        categoryColumns.push(col);
      }
      // Check for region/location columns
      else if (lowerCol.includes('region') || lowerCol.includes('location') || lowerCol.includes('country') ||
               lowerCol.includes('state') || lowerCol.includes('city') || lowerCol.includes('address')) {
        regionColumns.push(col);
      }
      // Check if column has mostly numeric values
      else {
        const numericCount = sampleValues.filter(val => !isNaN(parseFloat(String(val).replace(/[^0-9.-]/g, '')))).length;
        if (numericCount > sampleValues.length * 0.7) {
          numericColumns.push(col);
        }
      }
    });
    
    return {
      dateColumns,
      numericColumns,
      productColumns,
      customerColumns,
      categoryColumns,
      regionColumns
    };
  };
  
  // Helper function to get value from multiple possible columns
  const getColumnValue = (row, columnArray) => {
    for (const col of columnArray) {
      if (row[col] && row[col].toString().trim()) {
        return row[col].toString().trim();
      }
    }
    return null;
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setFileName(file.name);
    setError('');
    setUploadStatus('uploading');

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target.result;
        const fileSizeMB = (text.length / 1024 / 1024).toFixed(2);
        console.log(`File size: ${fileSizeMB}MB`);
        console.log('File content preview:', text.substring(0, 500));
        
        setUploadStatus('uploading');
        setUploadProgress(10);
        
        const rawData = await parseCSV(text);
        console.log(`Parsed ${rawData.length} rows from CSV`);
        setUploadProgress(40);
        
        if (rawData.length === 0) {
          throw new Error('No data found in the file');
        }
        
        const processedData = processUploadedData(rawData);
        setUploadProgress(80);

        // Update user data with complete replacement
        const newUserData = {
          fileName: file.name,
          rawData: processedData.isLargeDataset ? rawData.slice(0, 1000) : rawData,
          generalData: processedData.generalData,
          salesData: processedData.salesData,
          productData: processedData.productData,
          customerData: processedData.customerData,
          columnMapping: processedData.columnMapping
        };
        
        console.log('Sending data to backend:', {
          fileName: newUserData.fileName,
          rawDataCount: newUserData.rawData.length,
          generalDataCount: newUserData.generalData.length,
          salesDataCount: newUserData.salesData.length,
          productDataCount: newUserData.productData.length,
          customerDataCount: newUserData.customerData.length
        });
        
        await updateUserData(newUserData);
        
        // Add products to admin's product management system
        if (processedData.productData && processedData.productData.length > 0) {
          const adminProducts = JSON.parse(localStorage.getItem('products') || '[]');
          const currentUser = JSON.parse(localStorage.getItem('currentUser'));
          
          processedData.productData.forEach(product => {
            const existingProduct = adminProducts.find(p => p.name === product.name);
            if (!existingProduct) {
              const newAdminProduct = {
                id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                name: product.name,
                description: `Product from ${currentUser?.name || 'User'} upload`,
                category: product.category || 'General',
                price: Math.round(product.revenue / product.unitsSold) || 0,
                cost: Math.round((product.revenue / product.unitsSold) * 0.7) || 0,
                stock: product.unitsSold || 0,
                sku: `USR-${product.name.substring(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`,
                createdAt: new Date().toISOString(),
                addedBy: currentUser?.name || 'User',
                addedByEmail: currentUser?.email || '',
                source: 'user_upload',
                unitsSold: product.unitsSold,
                revenue: product.revenue,
                profit: product.profit
              };
              adminProducts.push(newAdminProduct);
            }
          });
          
          localStorage.setItem('products', JSON.stringify(adminProducts));
          console.log(`Added ${processedData.productData.length} products to admin system`);
        }
        setUploadProgress(100);
        setUploadStatus('success');
        
        // Show success message with details
        setTimeout(() => {
          const message = `File uploaded successfully!\n\nFile: ${file.name}\nSize: ${fileSizeMB}MB\nTotal rows: ${rawData.length.toLocaleString()}\nColumns: ${processedData.availableColumns.length}\n\nData Analysis:\n- General data: ${processedData.generalData.length.toLocaleString()} records\n- Sales data: ${processedData.salesData.length.toLocaleString()} records\n- Products: ${processedData.productData.length.toLocaleString()}\n- Customers: ${processedData.customerData.length.toLocaleString()}\n\n${processedData.isLargeDataset ? 'Note: Large dataset optimized for performance.' : ''}`;
          
          alert(message);
        }, 500);
      } catch (err) {
        console.error('Processing error:', err);
        setError(err.message || 'Error processing file. Please check the format.');
        setUploadStatus('error');
        setUploadProgress(0);
      }
    };

    reader.onerror = () => {
      setError('Error reading file');
      setUploadStatus('error');
    };

    reader.readAsText(file);
  };

  const downloadSample = () => {
    const sampleData = `date,product,amount,customer,category,region
2024-01-01,iPhone 14,999.00,John Smith,Electronics,North America
2024-01-02,Nike Shoes,120.50,Sarah Johnson,Clothing,Europe
2024-01-03,Coffee Maker,89.99,Mike Chen,Home,Asia
2024-01-04,Samsung TV,799.00,Emma Wilson,Electronics,North America
2024-01-05,Laptop Stand,45.00,David Brown,Electronics,Europe
2024-01-06,Running Shoes,85.00,Lisa Davis,Clothing,North America
2024-01-07,Blender,65.99,Tom Wilson,Home,Asia
2024-01-08,Wireless Mouse,25.99,Anna Garcia,Electronics,Europe
2024-01-09,T-Shirt,19.99,Mark Johnson,Clothing,North America
2024-01-10,Kitchen Scale,35.50,Sophie Chen,Home,Asia`;

    const blob = new Blob([sampleData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_retail_data.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Data Upload</h1>
          <p className="text-gray-600 mt-2">Upload your retail data files for personalized analysis</p>
        </div>

        {/* Upload Area */}
        <div className="card mb-8">
          <div className="text-center">
            <Upload className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload Your Data File</h3>
            <p className="text-gray-600 mb-6">Upload your CSV file to generate personalized analytics</p>
            
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="btn-primary cursor-pointer inline-flex items-center space-x-2"
            >
              <Upload className="h-4 w-4" />
              <span>Choose CSV File</span>
            </label>
          </div>

          {/* Upload Progress */}
          {uploadStatus === 'uploading' && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">Processing {fileName}...</span>
                <span className="text-sm text-gray-600">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          {/* Success Message */}
          {uploadStatus === 'success' && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center">
                <CheckCircle className="h-5 w-5 text-green-500 mr-2" />
                <span className="text-green-800">File uploaded and processed successfully! Your analytics are now available.</span>
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
                <span className="text-red-800">{error}</span>
              </div>
            </div>
          )}
        </div>

        {/* File Requirements */}
        <div className="card mb-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">File Requirements & Capabilities</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Supported Formats</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center">
                  <AlertCircle className="h-4 w-4 text-green-500 mr-2" />
                  <span>CSV files (.csv) with any structure</span>
                </div>
                <div className="flex items-center">
                  <AlertCircle className="h-4 w-4 text-green-500 mr-2" />
                  <span>Maximum file size: 100MB</span>
                </div>
                <div className="flex items-center">
                  <AlertCircle className="h-4 w-4 text-green-500 mr-2" />
                  <span>Supports millions of rows and any number of columns</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Smart Column Detection</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <div className="flex items-center">
                  <AlertCircle className="h-4 w-4 text-blue-500 mr-2" />
                  <span>Automatically detects <strong>date</strong> columns</span>
                </div>
                <div className="flex items-center">
                  <AlertCircle className="h-4 w-4 text-blue-500 mr-2" />
                  <span>Identifies <strong>numeric</strong> columns (amounts, prices)</span>
                </div>
                <div className="flex items-center">
                  <AlertCircle className="h-4 w-4 text-blue-500 mr-2" />
                  <span>Recognizes <strong>product/item</strong> columns</span>
                </div>
                <div className="flex items-center">
                  <AlertCircle className="h-4 w-4 text-blue-500 mr-2" />
                  <span>Finds <strong>customer/client</strong> columns</span>
                </div>
                <div className="flex items-center">
                  <AlertCircle className="h-4 w-4 text-yellow-500 mr-2" />
                  <span>Adapts analysis to your data structure</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-green-50 rounded-lg">
            <p className="text-sm text-green-800">
              <strong>Universal Compatibility:</strong> Upload any CSV file! The system automatically analyzes your column structure and provides relevant insights based on the data available.
            </p>
          </div>
        </div>

        {/* Sample File Download */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sample File</h3>
          <p className="text-gray-600 mb-4">Download a sample file to see the expected format</p>
          <button 
            onClick={downloadSample}
            className="btn-secondary flex items-center space-x-2"
          >
            <Download className="h-4 w-4" />
            <span>Download Sample CSV</span>
          </button>
        </div>

        {/* Upload History */}
        {userData?.uploadedFiles && userData.uploadedFiles.length > 0 && (
          <div className="card mt-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload History</h3>
            <div className="space-y-2">
              {userData.uploadedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{file.name}</p>
                    <p className="text-sm text-gray-500">
                      {file.recordCount?.toLocaleString()} total rows • {file.columns} columns
                      {file.salesRecords > 0 && ` • ${file.salesRecords.toLocaleString()} sales records`}
                      {file.fileSizeMB && ` • ${file.fileSizeMB}MB`}
                      {file.isLargeDataset && (
                        <span className="ml-2 inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800">
                          Large Dataset - Optimized
                        </span>
                      )}
                    </p>
                  </div>
                  <p className="text-sm text-gray-500">
                    {new Date(file.uploadDate).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {/* Data Preview */}
        {userData?.generalData && userData.generalData.length > 0 && (
          <div className="card mt-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Analysis Summary</h3>
            
            {/* Column Detection Results */}
            {userData.columnMapping && (
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Smart Column Detection Results</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                  {userData.columnMapping.dateColumns.length > 0 && (
                    <div>
                      <span className="font-medium text-blue-800">Date Columns:</span>
                      <p className="text-blue-700">{userData.columnMapping.dateColumns.join(', ')}</p>
                    </div>
                  )}
                  {userData.columnMapping.numericColumns.length > 0 && (
                    <div>
                      <span className="font-medium text-green-800">Numeric Columns:</span>
                      <p className="text-green-700">{userData.columnMapping.numericColumns.join(', ')}</p>
                    </div>
                  )}
                  {userData.columnMapping.productColumns.length > 0 && (
                    <div>
                      <span className="font-medium text-purple-800">Product Columns:</span>
                      <p className="text-purple-700">{userData.columnMapping.productColumns.join(', ')}</p>
                    </div>
                  )}
                  {userData.columnMapping.customerColumns.length > 0 && (
                    <div>
                      <span className="font-medium text-orange-800">Customer Columns:</span>
                      <p className="text-orange-700">{userData.columnMapping.customerColumns.join(', ')}</p>
                    </div>
                  )}
                  {userData.columnMapping.categoryColumns.length > 0 && (
                    <div>
                      <span className="font-medium text-indigo-800">Category Columns:</span>
                      <p className="text-indigo-700">{userData.columnMapping.categoryColumns.join(', ')}</p>
                    </div>
                  )}
                  {userData.columnMapping.regionColumns.length > 0 && (
                    <div>
                      <span className="font-medium text-pink-800">Location Columns:</span>
                      <p className="text-pink-700">{userData.columnMapping.regionColumns.join(', ')}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            {/* Large Dataset Warning */}
            {userData.isLargeDataset && (
              <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-orange-500 mr-2" />
                  <span className="text-orange-800 font-medium">Large Dataset Detected</span>
                </div>
                <p className="text-orange-700 text-sm mt-1">
                  Your dataset has been optimized for performance. Showing key metrics and top performers only.
                </p>
              </div>
            )}
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-600 font-medium">Total Rows</p>
                <p className="text-2xl font-bold text-blue-900">{userData.originalRowCount?.toLocaleString() || userData.generalData.length.toLocaleString()}</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <p className="text-sm text-green-600 font-medium">Columns</p>
                <p className="text-2xl font-bold text-green-900">{userData.availableColumns?.length || 0}</p>
              </div>
              {userData.hasSalesData && (
                <div className="bg-purple-50 p-4 rounded-lg">
                  <p className="text-sm text-purple-600 font-medium">Sales Records</p>
                  <p className="text-2xl font-bold text-purple-900">{userData.salesData?.length.toLocaleString() || 0}</p>
                </div>
              )}
              {userData.hasProductData && (
                <div className="bg-orange-50 p-4 rounded-lg">
                  <p className="text-sm text-orange-600 font-medium">Products</p>
                  <p className="text-2xl font-bold text-orange-900">{userData.productData?.length.toLocaleString() || 0}</p>
                </div>
              )}
            </div>
            
            {/* Analysis Results */}
            <div className="space-y-4">
              {userData.hasSalesData && userData.isLargeDataset ? (
                /* Large Dataset - Show Key Insights */
                <div className="space-y-4">
                  <h4 className="font-medium text-gray-900">Key Business Insights (Optimized View)</h4>
                  
                  {userData.hasProductData && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h5 className="font-medium text-gray-800 mb-2">Top 5 Products by Revenue</h5>
                      <div className="space-y-2">
                        {userData.productData?.slice(0, 5).map((product, index) => (
                          <div key={index} className="flex justify-between items-center">
                            <span className="text-sm text-gray-700">{product.name}</span>
                            <span className="text-sm font-medium text-gray-900">${Math.round(product.revenue).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {userData.hasCustomerData && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h5 className="font-medium text-gray-800 mb-2">Top 5 Customers by Spending</h5>
                      <div className="space-y-2">
                        {userData.customerData?.slice(0, 5).map((customer, index) => (
                          <div key={index} className="flex justify-between items-center">
                            <span className="text-sm text-gray-700">{customer.name}</span>
                            <span className="text-sm font-medium text-gray-900">${Math.round(customer.totalSpent).toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                /* Normal Dataset or General Data - Show Sample */
                <div className="overflow-x-auto">
                  <h4 className="font-medium text-gray-900 mb-2">Data Preview (First 5 Records):</h4>
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {userData.availableColumns?.slice(0, 6).map((col, index) => (
                          <th key={index} className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">
                            {col}
                          </th>
                        ))}
                        {userData.availableColumns?.length > 6 && (
                          <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">...</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {userData.generalData?.slice(0, 5).map((record, index) => (
                        <tr key={index}>
                          {userData.availableColumns?.slice(0, 6).map((col, colIndex) => (
                            <td key={colIndex} className="px-4 py-2 text-sm text-gray-900">
                              {String(record[col] || '').substring(0, 50)}
                              {String(record[col] || '').length > 50 && '...'}
                            </td>
                          ))}
                          {userData.availableColumns?.length > 6 && (
                            <td className="px-4 py-2 text-sm text-gray-500">...</td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            
            {/* Available Analysis Types */}
            <div className="mt-6 p-4 bg-green-50 rounded-lg">
              <h4 className="font-medium text-green-900 mb-2">Available Analysis Types</h4>
              <div className="flex flex-wrap gap-2">
                <span className="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-blue-100 text-blue-800">
                  General Data Analysis
                </span>
                {userData.hasSalesData && (
                  <span className="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-green-100 text-green-800">
                    Sales Analysis
                  </span>
                )}
                {userData.hasProductData && (
                  <span className="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-purple-100 text-purple-800">
                    Product Analysis
                  </span>
                )}
                {userData.hasCustomerData && (
                  <span className="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-orange-100 text-orange-800">
                    Customer Analysis
                  </span>
                )}
                <span className="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-indigo-100 text-indigo-800">
                  Custom Graphs
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DataUpload;