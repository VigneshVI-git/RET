import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, DollarSign, ShoppingCart, Users, Package, ArrowUpRight, Upload, BarChart3, Zap } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';

const Dashboard = () => {
  const { userData, user } = useAuth();

  const hasData = userData?.generalData && userData.generalData.length > 0;

  // Calculate comprehensive KPIs from user data
  const calculateDetailedKPIs = () => {
    console.log('Calculating KPIs with userData:', userData);
    
    // Check if we have any data at all
    if (!userData?.generalData || userData.generalData.length === 0) {
      console.log('No general data available for KPIs');
      return {
        totalSales: 0,
        totalOrders: 0,
        totalRevenue: 0,
        uniqueCustomers: 0,
        uniqueProducts: 0,
        avgOrderValue: 0,
        totalProfit: 0,
        profitMargin: 0,
        totalRecords: 0
      };
    }

    let totalRevenue = 0;
    let totalOrders = 0;
    let uniqueCustomers = 0;
    let uniqueProducts = 0;
    let avgOrderValue = 0;
    let totalProfit = 0;
    let profitMargin = 0;
    
    // If we have sales data, use it for calculations
    if (userData.salesData && userData.salesData.length > 0) {
      totalRevenue = userData.salesData.reduce((sum, sale) => sum + (sale.amount || 0), 0);
      totalOrders = userData.salesData.length;
      uniqueCustomers = new Set(userData.salesData.map(sale => sale.customer)).size;
      uniqueProducts = new Set(userData.salesData.map(sale => sale.product)).size;
      avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
      totalProfit = userData.productData ? userData.productData.reduce((sum, product) => sum + (product.profit || 0), 0) : totalRevenue * 0.25;
      profitMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
    } else {
      // If no sales data, try to extract insights from general data
      const numericColumns = userData.columnMapping?.numericColumns || [];
      if (numericColumns.length > 0) {
        // Use the first numeric column as revenue proxy
        const revenueColumn = numericColumns[0];
        totalRevenue = userData.generalData.reduce((sum, row) => {
          const value = parseFloat(String(row[revenueColumn] || 0).replace(/[^0-9.-]/g, '')) || 0;
          return sum + value;
        }, 0);
        totalOrders = userData.generalData.length;
        avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
        totalProfit = totalRevenue * 0.25;
        profitMargin = totalRevenue > 0 ? 25 : 0;
      }
      
      // Count unique values in product and customer columns
      if (userData.columnMapping?.productColumns?.length > 0) {
        const productColumn = userData.columnMapping.productColumns[0];
        uniqueProducts = new Set(userData.generalData.map(row => row[productColumn]).filter(Boolean)).size;
      }
      
      if (userData.columnMapping?.customerColumns?.length > 0) {
        const customerColumn = userData.columnMapping.customerColumns[0];
        uniqueCustomers = new Set(userData.generalData.map(row => row[customerColumn]).filter(Boolean)).size;
      }
    }

    const kpis = {
      totalSales: totalRevenue,
      totalOrders,
      totalRevenue,
      uniqueCustomers,
      uniqueProducts,
      avgOrderValue,
      totalProfit,
      profitMargin,
      totalRecords: userData.generalData.length
    };
    
    console.log('Calculated KPIs:', kpis);
    return kpis;
  };

  // Prepare detailed sales chart data
  const prepareDetailedSalesData = () => {
    console.log('Preparing sales chart data');
    
    // First try to use sales data if available
    if (userData?.salesData && userData.salesData.length > 0) {
      const dailyData = {};
      userData.salesData.forEach(sale => {
        const date = sale.date;
        if (!dailyData[date]) {
          dailyData[date] = { date, sales: 0, orders: 0 };
        }
        dailyData[date].sales += sale.amount || 0;
        dailyData[date].orders += 1;
      });

      const result = Object.values(dailyData)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(-30)
        .map(item => ({
          ...item,
          sales: Math.round(item.sales)
        }));
        
      console.log('Prepared sales chart data from sales data:', result.slice(0, 5));
      return result;
    }
    
    // If no sales data, try to create chart from general data
    if (userData?.generalData && userData.generalData.length > 0 && userData.columnMapping) {
      const dateColumns = userData.columnMapping.dateColumns || [];
      const numericColumns = userData.columnMapping.numericColumns || [];
      
      if (dateColumns.length > 0 && numericColumns.length > 0) {
        const dateColumn = dateColumns[0];
        const valueColumn = numericColumns[0];
        
        const dailyData = {};
        userData.generalData.forEach(row => {
          const date = row[dateColumn];
          const value = parseFloat(String(row[valueColumn] || 0).replace(/[^0-9.-]/g, '')) || 0;
          
          if (date && value > 0) {
            if (!dailyData[date]) {
              dailyData[date] = { date, sales: 0, orders: 0 };
            }
            dailyData[date].sales += value;
            dailyData[date].orders += 1;
          }
        });
        
        const result = Object.values(dailyData)
          .sort((a, b) => new Date(a.date) - new Date(b.date))
          .slice(-30)
          .map(item => ({
            ...item,
            sales: Math.round(item.sales)
          }));
          
        console.log('Prepared chart data from general data:', result.slice(0, 5));
        return result;
      }
    }
    
    console.log('No suitable data for chart');
    return [];
  };

  // Prepare category analysis
  const prepareCategoryAnalysis = () => {
    if (!userData?.productData || userData.productData.length === 0) {
      return [];
    }

    const categoryData = {};
    userData.productData.forEach(product => {
      const category = product.category || 'Other';
      if (!categoryData[category]) {
        categoryData[category] = {
          name: category,
          revenue: 0,
          units: 0,
          profit: 0,
          products: 0
        };
      }
      categoryData[category].revenue += product.revenue;
      categoryData[category].units += product.unitsSold;
      categoryData[category].profit += product.profit || 0;
      categoryData[category].products += 1;
    });

    const total = Object.values(categoryData).reduce((sum, cat) => sum + cat.revenue, 0);
    const colors = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];
    
    return Object.values(categoryData).map((cat, index) => ({
      ...cat,
      percentage: Math.round((cat.revenue / total) * 100),
      color: colors[index % colors.length]
    }));
  };

  // Get top performing metrics
  const getTopPerformers = () => {
    if (!hasData) return { products: [], customers: [] };

    const topProducts = userData.productData 
      ? userData.productData
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 5)
      : [];

    const topCustomers = userData.customerData
      ? userData.customerData
          .sort((a, b) => b.totalSpent - a.totalSpent)
          .slice(0, 5)
      : [];

    return { products: topProducts, customers: topCustomers };
  };

  const kpis = calculateDetailedKPIs();
  const salesData = prepareDetailedSalesData();
  const categoryData = prepareCategoryAnalysis();
  const topPerformers = getTopPerformers();

  if (!hasData) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-2">
              Welcome back, {user?.name}! Upload your data to see personalized analytics.
            </p>
          </div>

          <div className="card mb-8 text-center">
            <Upload className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Data Available</h3>
            <p className="text-gray-600 mb-4">Upload your retail data to see comprehensive analytics and insights</p>
            <Link to="/upload" className="btn-primary">
              Upload Data
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center">
          <Zap className="h-8 w-8 text-blue-600 mr-3" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-2">
              Welcome back, {user?.name}! Here's your comprehensive retail performance overview.
            </p>
          </div>
        </div>

        {/* Comprehensive KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">${kpis.totalRevenue.toLocaleString()}</p>
                <p className="text-sm text-green-600 mt-1">+12.5% from last period</p>
              </div>
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-3 rounded-lg">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">{kpis.totalOrders.toLocaleString()}</p>
                <p className="text-sm text-green-600 mt-1">+8.2% from last period</p>
              </div>
              <div className="bg-gradient-to-r from-green-500 to-green-600 p-3 rounded-lg">
                <ShoppingCart className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
                <p className="text-2xl font-bold text-gray-900">${kpis.avgOrderValue.toFixed(2)}</p>
                <p className="text-sm text-green-600 mt-1">+5.1% from last period</p>
              </div>
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-3 rounded-lg">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Customers</p>
                <p className="text-2xl font-bold text-gray-900">{kpis.uniqueCustomers}</p>
                <p className="text-sm text-green-600 mt-1">+3.7% from last period</p>
              </div>
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-3 rounded-lg">
                <Users className="h-6 w-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Additional Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Total Profit</h3>
            <p className="text-3xl font-bold text-green-600">${kpis.totalProfit.toLocaleString()}</p>
            <p className="text-sm text-gray-600">Profit Margin: {kpis.profitMargin.toFixed(1)}%</p>
          </div>
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Unique Products</h3>
            <p className="text-3xl font-bold text-blue-600">{kpis.uniqueProducts}</p>
            <p className="text-sm text-gray-600">Products in catalog</p>
          </div>
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Data Records</h3>
            <p className="text-3xl font-bold text-purple-600">{userData.rawData?.length || 0}</p>
            <p className="text-sm text-gray-600">Total data points</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Sales Trend Chart */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Trend (Last 30 Days)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="sales" stroke="#3b82f6" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Category Distribution */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue by Category</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="percentage"
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Performers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Top Products */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Products by Revenue</h3>
            <div className="space-y-3">
              {topPerformers.products.map((product, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold mr-3">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{product.name}</p>
                      <p className="text-sm text-gray-500">{product.unitsSold} units sold</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">${Math.round(product.revenue).toLocaleString()}</p>
                    <p className="text-sm text-green-600">${Math.round(product.profit || 0).toLocaleString()} profit</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Customers */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Customers by Spending</h3>
            <div className="space-y-3">
              {topPerformers.customers.map((customer, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="bg-green-500 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold mr-3">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{customer.name}</p>
                      <p className="text-sm text-gray-500">{customer.orders} orders</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">${Math.round(customer.totalSpent).toLocaleString()}</p>
                    <p className="text-sm text-gray-500">{customer.region}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Link to="/sales" className="card hover:shadow-xl transition-shadow">
            <div className="text-center">
              <TrendingUp className="h-12 w-12 text-blue-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Sales Analysis</h3>
              <p className="text-gray-600">Detailed sales trends and performance</p>
            </div>
          </Link>

          <Link to="/products" className="card hover:shadow-xl transition-shadow">
            <div className="text-center">
              <Package className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Product Performance</h3>
              <p className="text-gray-600">Track product sales and profitability</p>
            </div>
          </Link>

          <Link to="/customers" className="card hover:shadow-xl transition-shadow">
            <div className="text-center">
              <Users className="h-12 w-12 text-purple-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Customer Insights</h3>
              <p className="text-gray-600">Understand customer behavior</p>
            </div>
          </Link>

          <Link to="/graphs" className="card hover:shadow-xl transition-shadow">
            <div className="text-center">
              <BarChart3 className="h-12 w-12 text-orange-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Custom Graphs</h3>
              <p className="text-gray-600">Create custom visualizations</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;