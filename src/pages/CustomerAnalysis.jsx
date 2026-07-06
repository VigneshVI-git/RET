import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, UserPlus, Repeat, MapPin, Upload } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext.jsx';
import { Link } from 'react-router-dom';

const CustomerAnalysis = () => {
  const { userData } = useAuth();

  const hasData = userData?.customerData && userData.customerData.length > 0;

  // Calculate customer stats
  const calculateCustomerStats = () => {
    if (!hasData) {
      return [
        { title: 'Total Customers', value: '0', icon: Users, color: 'from-blue-500 to-blue-600' },
        { title: 'New Customers', value: '0', icon: UserPlus, color: 'from-green-500 to-green-600' },
        { title: 'Returning Customers', value: '0', icon: Repeat, color: 'from-purple-500 to-purple-600' },
        { title: 'Avg. Purchase Frequency', value: '0', icon: Repeat, color: 'from-orange-500 to-orange-600' }
      ];
    }

    const totalCustomers = userData.customerData.length;
    const newCustomers = Math.floor(totalCustomers * 0.3); // Assume 30% are new
    const returningCustomers = totalCustomers - newCustomers;
    const avgFrequency = userData.customerData.reduce((sum, customer) => sum + customer.orders, 0) / totalCustomers;

    return [
      { title: 'Total Customers', value: totalCustomers.toString(), icon: Users, color: 'from-blue-500 to-blue-600' },
      { title: 'New Customers', value: newCustomers.toString(), icon: UserPlus, color: 'from-green-500 to-green-600' },
      { title: 'Returning Customers', value: returningCustomers.toString(), icon: Repeat, color: 'from-purple-500 to-purple-600' },
      { title: 'Avg. Purchase Frequency', value: avgFrequency.toFixed(1), icon: Repeat, color: 'from-orange-500 to-orange-600' }
    ];
  };

  // Prepare customer type data
  const prepareCustomerTypeData = () => {
    if (!hasData) {
      return [
        { name: 'No Data', value: 100, color: '#9ca3af' }
      ];
    }

    const totalCustomers = userData.customerData.length;
    const newCustomers = Math.floor(totalCustomers * 0.3);
    const returningCustomers = totalCustomers - newCustomers;

    return [
      { name: 'New Customers', value: Math.round((newCustomers / totalCustomers) * 100), color: '#22c55e' },
      { name: 'Returning Customers', value: Math.round((returningCustomers / totalCustomers) * 100), color: '#3b82f6' }
    ];
  };

  // Prepare regional data
  const prepareRegionalData = () => {
    if (!hasData) return [];

    const regionData = {};
    userData.customerData.forEach(customer => {
      const region = customer.region || 'Unknown';
      regionData[region] = (regionData[region] || 0) + 1;
    });

    return Object.entries(regionData).map(([region, customers]) => ({ region, customers }));
  };

  // Prepare frequency data
  const prepareFrequencyData = () => {
    if (!hasData) return [];

    const frequencyRanges = {
      '1 time': 0,
      '2-3 times': 0,
      '4-5 times': 0,
      '6+ times': 0
    };

    userData.customerData.forEach(customer => {
      const orders = customer.orders;
      if (orders === 1) frequencyRanges['1 time']++;
      else if (orders <= 3) frequencyRanges['2-3 times']++;
      else if (orders <= 5) frequencyRanges['4-5 times']++;
      else frequencyRanges['6+ times']++;
    });

    return Object.entries(frequencyRanges).map(([frequency, customers]) => ({ frequency, customers }));
  };

  const customerStats = calculateCustomerStats();
  const customerTypeData = prepareCustomerTypeData();
  const regionData = prepareRegionalData();
  const frequencyData = prepareFrequencyData();

  if (!hasData) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Customer Analysis</h1>
            <p className="text-gray-600 mt-2">Upload your data to understand customer behavior and demographics</p>
          </div>

          <div className="card text-center">
            <Upload className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Customer Data Available</h3>
            <p className="text-gray-600 mb-4">Upload your retail data to see detailed customer analysis and insights</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Customer Analysis</h1>
          <p className="text-gray-600 mt-2">Understand your customer behavior and demographics</p>
        </div>

        {/* Customer Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {customerStats.map((stat, index) => (
            <div key={index} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`bg-gradient-to-r ${stat.color} p-3 rounded-lg`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Customer Type Distribution */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">New vs Returning Customers</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={customerTypeData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {customerTypeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Purchase Frequency */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Purchase Frequency</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={frequencyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="frequency" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="customers" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regional Distribution */}
        {regionData.length > 0 && (
          <div className="card mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <MapPin className="h-5 w-5 text-blue-500 mr-2" />
              Regional Customer Distribution
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={regionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="region" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="customers" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Customer Details Table */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Customer Details</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Orders</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Spent</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Region</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {userData.customerData.slice(0, 10).map((customer, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{customer.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{customer.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{customer.email}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{customer.orders}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 font-semibold">${Math.round(customer.totalSpent).toLocaleString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        customer.region === 'North America' ? 'bg-blue-100 text-blue-800' :
                        customer.region === 'Europe' ? 'bg-green-100 text-green-800' :
                        customer.region === 'Asia' ? 'bg-purple-100 text-purple-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {customer.region}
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

export default CustomerAnalysis;