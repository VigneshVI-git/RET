import React, { useState, useEffect } from 'react';
import { Users, Package, ShoppingCart, TrendingUp, Shield, Settings, FileText, Upload } from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext.jsx';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const { admin, getUsers, getProducts, getUserData } = useAdminAuth();
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [userData, setUserData] = useState([]);
  
  useEffect(() => {
    const loadData = async () => {
      try {
        const usersData = await getUsers();
        setUsers(Array.isArray(usersData) ? usersData : []);
      } catch (error) {
        console.error('Error loading users:', error);
        setUsers([]);
      }
      
      try {
        const productsData = await getProducts();
        setProducts(Array.isArray(productsData) ? productsData : []);
      } catch (error) {
        console.error('Error loading products:', error);
        setProducts([]);
      }
      
      try {
        const userDataResult = getUserData();
        setUserData(Array.isArray(userDataResult) ? userDataResult : []);
      } catch (error) {
        console.error('Error loading user data:', error);
        setUserData([]);
      }
    };
    
    loadData();
  }, []);
  
  const activeUsers = users.filter(u => u.isActive !== false).length;
  const totalUploads = userData.reduce((sum, { data }) => sum + (data?.uploadedFiles?.length || 0), 0);

  const stats = [
    { title: 'Total Users', value: users.length, icon: Users, color: 'from-blue-500 to-blue-600' },
    { title: 'Active Users', value: activeUsers, icon: TrendingUp, color: 'from-green-500 to-green-600' },
    { title: 'Products', value: products.length, icon: Package, color: 'from-purple-500 to-purple-600' },
    { title: 'File Uploads', value: totalUploads, icon: Upload, color: 'from-orange-500 to-orange-600' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-600 mt-2">Welcome back, {admin?.name}!</p>
            </div>
            <div className="flex items-center space-x-2 bg-gradient-to-r from-red-500 to-orange-500 text-white px-4 py-2 rounded-lg">
              <Shield className="h-5 w-5" />
              <span className="font-medium">{admin?.role === 'super_admin' ? 'Super Admin' : 'Admin'}</span>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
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

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Link to="/admin/users" className="card hover:shadow-xl transition-shadow">
            <div className="text-center">
              <Users className="h-12 w-12 text-blue-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Manage Users</h3>
              <p className="text-gray-600">Add, edit, and manage user accounts</p>
            </div>
          </Link>

          <Link to="/admin/products" className="card hover:shadow-xl transition-shadow">
            <div className="text-center">
              <Package className="h-12 w-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Manage Products</h3>
              <p className="text-gray-600">Control product catalog and inventory</p>
            </div>
          </Link>

          <Link to="/admin/settings" className="card hover:shadow-xl transition-shadow">
            <div className="text-center">
              <Settings className="h-12 w-12 text-purple-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">System Settings</h3>
              <p className="text-gray-600">Configure system preferences</p>
            </div>
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent File Uploads */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent File Uploads</h3>
            <div className="space-y-3">
              {userData.slice(-5).map(({ user, data }, index) => (
                data.uploadedFiles && data.uploadedFiles.length > 0 && (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{user.name}</p>
                        <p className="text-sm text-gray-500">{data.uploadedFiles.length} files uploaded</p>
                      </div>
                      <FileText className="h-5 w-5 text-blue-500" />
                    </div>
                  </div>
                )
              ))}
              {userData.filter(({ data }) => data.uploadedFiles?.length > 0).length === 0 && (
                <p className="text-gray-500 text-center py-4">No file uploads yet</p>
              )}
            </div>
          </div>

          {/* Products from User Files */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Products from User Files</h3>
            <div className="space-y-3">
              {products.slice(-5).map((product, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{product.name || product.Description || 'Product'}</p>
                    <p className="text-sm text-gray-500">Uploaded by: {product.userName}</p>
                  </div>
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    From File
                  </span>
                </div>
              ))}
              {products.length === 0 && (
                <p className="text-gray-500 text-center py-4">No products from files yet</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;