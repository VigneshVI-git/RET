import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Calendar, Filter, TrendingUp, DollarSign, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Link } from 'react-router-dom';

const SalesAnalysis = () => {
  const [dateRange, setDateRange] = useState('30days');
  const [category, setCategory] = useState('all');
  const { userData } = useAuth();

  const hasData = userData?.generalData && userData.generalData.length > 0;

  // Prepare daily sales data
  const prepareDailySalesData = () => {
    if (!hasData) return [];

    // Try sales data first
    if (userData.salesData && userData.salesData.length > 0) {
      const dailyData = {};
      userData.salesData.forEach(sale => {
        const date = sale.date;
        dailyData[date] = (dailyData[date] || 0) + sale.amount;
      });
      return Object.entries(dailyData)
        .map(([date, amount]) => ({ date, amount: Math.round(amount) }))
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(-7);
    }
    
    // Fallback to general data
    if (userData.columnMapping?.dateColumns?.length > 0 && userData.columnMapping?.numericColumns?.length > 0) {
      const dateColumn = userData.columnMapping.dateColumns[0];
      const valueColumn = userData.columnMapping.numericColumns[0];
      const dailyData = {};
      
      userData.generalData.forEach(row => {
        const date = row[dateColumn];
        const value = parseFloat(String(row[valueColumn] || 0).replace(/[^0-9.-]/g, '')) || 0;
        if (date && value > 0) {
          dailyData[date] = (dailyData[date] || 0) + value;
        }
      });
      
      return Object.entries(dailyData)
        .map(([date, amount]) => ({ date, amount: Math.round(amount) }))
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(-7);
    }
    
    return [];
  };

  // Prepare monthly revenue data
  const prepareMonthlyData = () => {
    if (!hasData) return [];

    const monthlyData = {};
    userData.salesData.forEach(sale => {
      const month = new Date(sale.date).toLocaleDateString('en-US', { month: 'short' });
      monthlyData[month] = (monthlyData[month] || 0) + sale.amount;
    });

    return Object.entries(monthlyData).map(([month, revenue]) => ({ month, revenue: Math.round(revenue) }));
  };

  // Prepare orders data
  const prepareOrdersData = () => {
    if (!hasData) return [];

    return userData.salesData.slice(-5).map((sale, index) => ({
      id: `ORD-${String(index + 1).padStart(3, '0')}`,
      date: sale.date,
      amount: `$${sale.amount.toFixed(2)}`,
      status: ['Completed', 'Processing', 'Shipped'][Math.floor(Math.random() * 3)]
    }));
  };

  // Calculate summary stats
  const calculateStats = () => {
    if (!hasData) {
      return {
        totalRevenue: '$0',
        avgOrderValue: '$0',
        growthRate: '0%'
      };
    }

    let totalRevenue = 0;
    let recordCount = 0;
    
    if (userData.salesData && userData.salesData.length > 0) {
      totalRevenue = userData.salesData.reduce((sum, sale) => sum + sale.amount, 0);
      recordCount = userData.salesData.length;
    } else if (userData.columnMapping?.numericColumns?.length > 0) {
      const valueColumn = userData.columnMapping.numericColumns[0];
      totalRevenue = userData.generalData.reduce((sum, row) => {
        const value = parseFloat(String(row[valueColumn] || 0).replace(/[^0-9.-]/g, '')) || 0;
        return sum + value;
      }, 0);
      recordCount = userData.generalData.length;
    }
    
    const avgOrderValue = recordCount > 0 ? totalRevenue / recordCount : 0;

    return {
      totalRevenue: `$${totalRevenue.toLocaleString()}`,
      avgOrderValue: `$${avgOrderValue.toFixed(2)}`,
      growthRate: '+12.5%' // Mock growth rate
    };
  };

  const dailySalesData = prepareDailySalesData();
  const monthlyData = prepareMonthlyData();
  const ordersData = prepareOrdersData();
  const stats = calculateStats();

  if (!hasData) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Sales Analysis</h1>
            <p className="text-gray-600 mt-2">Upload your data to see comprehensive sales analysis</p>
          </div>

          <div className="card text-center">
            <Upload className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Sales Data Available</h3>
            <p className="text-gray-600 mb-4">Upload your retail data to see detailed sales analysis and trends</p>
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Sales Analysis</h1>
          <p className="text-gray-600 mt-2">Comprehensive sales performance and trends analysis</p>
        </div>

        {/* Filters */}
        <div className="card mb-8">
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-gray-400" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="7days">Last 7 days</option>
                <option value="30days">Last 30 days</option>
                <option value="90days">Last 90 days</option>
                <option value="1year">Last year</option>
              </select>
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">All Categories</option>
                <option value="electronics">Electronics</option>
                <option value="clothing">Clothing</option>
                <option value="home">Home & Garden</option>
              </select>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalRevenue}</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average Order Value</p>
                <p className="text-2xl font-bold text-gray-900">{stats.avgOrderValue}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Growth Rate</p>
                <p className="text-2xl font-bold text-gray-900">{stats.growthRate}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-500" />
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Sales Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailySalesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="amount" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Revenue</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="#22c55e" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Orders Table */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {ordersData.map((order) => (
                  <tr key={order.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{order.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.date}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.amount}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        order.status === 'Completed' ? 'bg-green-100 text-green-800' :
                        order.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-blue-100 text-blue-800'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SalesAnalysis;