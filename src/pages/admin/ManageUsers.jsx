import React, { useState, useEffect } from 'react';
import { Users, Plus, Edit, Trash2, Shield, ShieldOff, RotateCcw, Search, Package, FileText, Eye, X } from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext.jsx';

const ManageUsers = () => {
  const { getUsers, updateUser, deleteUser, addUser } = useAdminAuth();
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showUserDataModal, setShowUserDataModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserData, setSelectedUserData] = useState(null);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'user' });

  // Refresh users data
  const refreshUsers = () => {
    setUsers(getUsers());
  };

  // Get user's uploaded data
  const getUserData = (userEmail) => {
    const userData = localStorage.getItem(`userData_${userEmail}`);
    return userData ? JSON.parse(userData) : null;
  };

  // View user data including uploaded products
  const viewUserData = (user) => {
    const userData = getUserData(user.email);
    setSelectedUser(user);
    setSelectedUserData(userData);
    setShowUserDataModal(true);
  };

  useEffect(() => {
    refreshUsers();
  }, []);

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddUser = () => {
    if (!newUser.name || !newUser.email || !newUser.password) {
      alert('Please fill in all fields');
      return;
    }
    
    try {
      const addedUser = addUser(newUser);
      console.log('User added:', addedUser);
      
      // Force refresh from localStorage
      const updatedUsers = getUsers();
      setUsers(updatedUsers);
      
      setNewUser({ name: '', email: '', password: '', role: 'user' });
      setShowAddModal(false);
      
      alert('User added successfully!');
    } catch (error) {
      alert(error.message);
    }
  };

  const handleUpdateUser = () => {
    try {
      updateUser(selectedUser.id, selectedUser);
      refreshUsers(); // Refresh the users list
      setShowEditModal(false);
      setSelectedUser(null);
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDeleteUser = (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      deleteUser(userId);
      refreshUsers(); // Refresh the users list
    }
  };

  const toggleUserStatus = (user) => {
    const newStatus = user.status === 'active' ? 'blocked' : 'active';
    updateUser(user.id, { status: newStatus });
    refreshUsers(); // Refresh the users list
  };

  const resetPassword = (user) => {
    const newPassword = 'password123';
    updateUser(user.id, { password: newPassword });
    alert(`Password reset to: ${newPassword}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Manage Users</h1>
              <p className="text-gray-600 mt-2">Control user accounts and permissions</p>
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Add User</span>
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="card mb-8">
          <div className="flex items-center space-x-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{user.name}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => viewUserData(user)}
                        className="text-green-600 hover:text-green-900"
                        title="View User Data"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => { setSelectedUser(user); setShowEditModal(true); }}
                        className="text-blue-600 hover:text-blue-900"
                        title="Edit User"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => toggleUserStatus(user)}
                        className={user.status === 'active' ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}
                        title={user.status === 'active' ? 'Block User' : 'Activate User'}
                      >
                        {user.status === 'active' ? <ShieldOff className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => resetPassword(user)}
                        className="text-orange-600 hover:text-orange-900"
                        title="Reset Password"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-red-600 hover:text-red-900"
                        title="Delete User"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add User Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Add New User</h3>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={newUser.name}
                  onChange={(e) => setNewUser({...newUser, name: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({...newUser, password: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex space-x-4 mt-6">
                <button onClick={handleAddUser} className="btn-primary flex-1">Add User</button>
                <button onClick={() => setShowAddModal(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* Edit User Modal */}
        {showEditModal && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Edit User</h3>
              <div className="space-y-4">
                <input
                  type="text"
                  value={selectedUser.name}
                  onChange={(e) => setSelectedUser({...selectedUser, name: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="email"
                  value={selectedUser.email}
                  onChange={(e) => setSelectedUser({...selectedUser, email: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <select
                  value={selectedUser.role}
                  onChange={(e) => setSelectedUser({...selectedUser, role: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex space-x-4 mt-6">
                <button onClick={handleUpdateUser} className="btn-primary flex-1">Update</button>
                <button onClick={() => setShowEditModal(false)} className="btn-secondary flex-1">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* User Data Modal */}
        {showUserDataModal && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-6xl max-h-[90vh] overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{selectedUser.name}'s Data</h3>
                  <p className="text-gray-600">{selectedUser.email}</p>
                </div>
                <button
                  onClick={() => setShowUserDataModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
                {selectedUserData ? (
                  <div className="space-y-6">
                    {/* Data Summary */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-blue-50 p-4 rounded-lg">
                        <p className="text-sm text-blue-600 font-medium">Total Records</p>
                        <p className="text-2xl font-bold text-blue-900">
                          {selectedUserData.generalData?.length.toLocaleString() || 0}
                        </p>
                      </div>
                      <div className="bg-green-50 p-4 rounded-lg">
                        <p className="text-sm text-green-600 font-medium">Products</p>
                        <p className="text-2xl font-bold text-green-900">
                          {selectedUserData.productData?.length.toLocaleString() || 0}
                        </p>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <p className="text-sm text-purple-600 font-medium">Sales Records</p>
                        <p className="text-2xl font-bold text-purple-900">
                          {selectedUserData.salesData?.length.toLocaleString() || 0}
                        </p>
                      </div>
                      <div className="bg-orange-50 p-4 rounded-lg">
                        <p className="text-sm text-orange-600 font-medium">Customers</p>
                        <p className="text-2xl font-bold text-orange-900">
                          {selectedUserData.customerData?.length.toLocaleString() || 0}
                        </p>
                      </div>
                    </div>

                    {/* Uploaded Files */}
                    {selectedUserData.uploadedFiles && selectedUserData.uploadedFiles.length > 0 && (
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                          <FileText className="h-5 w-5 mr-2" />
                          Uploaded Files
                        </h4>
                        <div className="space-y-2">
                          {selectedUserData.uploadedFiles.map((file, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-white rounded border">
                              <div>
                                <p className="font-medium text-gray-900">{file.name}</p>
                                <p className="text-sm text-gray-500">
                                  {file.recordCount?.toLocaleString()} rows • {file.columns} columns
                                  {file.salesRecords > 0 && ` • ${file.salesRecords.toLocaleString()} sales`}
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

                    {/* Products from Uploaded Data */}
                    {selectedUserData.productData && selectedUserData.productData.length > 0 && (
                      <div className="bg-white border rounded-lg">
                        <div className="p-4 border-b">
                          <h4 className="font-medium text-gray-900 flex items-center">
                            <Package className="h-5 w-5 mr-2" />
                            Products from Uploaded Data ({selectedUserData.productData.length})
                          </h4>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Units Sold</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Revenue</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Profit</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {selectedUserData.productData.slice(0, 10).map((product, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                    {product.name || 'Unnamed Product'}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600">
                                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                                      {product.category || 'General'}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-900">
                                    {product.unitsSold?.toLocaleString() || 0}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-900">
                                    ${Math.round(product.revenue || 0).toLocaleString()}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-900">
                                    ${Math.round(product.profit || 0).toLocaleString()}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          {selectedUserData.productData.length > 10 && (
                            <div className="p-3 text-center text-sm text-gray-500 bg-gray-50">
                              Showing 10 of {selectedUserData.productData.length} products
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Customer Data */}
                    {selectedUserData.customerData && selectedUserData.customerData.length > 0 && (
                      <div className="bg-white border rounded-lg">
                        <div className="p-4 border-b">
                          <h4 className="font-medium text-gray-900 flex items-center">
                            <Users className="h-5 w-5 mr-2" />
                            Customer Data ({selectedUserData.customerData.length})
                          </h4>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Orders</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Spent</th>
                                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Region</th>
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {selectedUserData.customerData.slice(0, 10).map((customer, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                                    {customer.name || 'Unknown Customer'}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600">
                                    {customer.email || 'N/A'}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-900">
                                    {customer.orders || 0}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-900">
                                    ${Math.round(customer.totalSpent || 0).toLocaleString()}
                                  </td>
                                  <td className="px-4 py-3 text-sm text-gray-600">
                                    {customer.region || 'Unknown'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                          {selectedUserData.customerData.length > 10 && (
                            <div className="p-3 text-center text-sm text-gray-500 bg-gray-50">
                              Showing 10 of {selectedUserData.customerData.length} customers
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Raw Data Preview */}
                    {selectedUserData.generalData && selectedUserData.generalData.length > 0 && (
                      <div className="bg-white border rounded-lg">
                        <div className="p-4 border-b">
                          <h4 className="font-medium text-gray-900">Raw Data Preview</h4>
                          <p className="text-sm text-gray-600">First 5 records from uploaded file</p>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                              <tr>
                                {selectedUserData.availableColumns?.slice(0, 6).map((col, index) => (
                                  <th key={index} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                                    {col}
                                  </th>
                                ))}
                                {selectedUserData.availableColumns?.length > 6 && (
                                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">...</th>
                                )}
                              </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                              {selectedUserData.generalData.slice(0, 5).map((record, index) => (
                                <tr key={index} className="hover:bg-gray-50">
                                  {selectedUserData.availableColumns?.slice(0, 6).map((col, colIndex) => (
                                    <td key={colIndex} className="px-4 py-3 text-sm text-gray-900">
                                      {String(record[col] || '').substring(0, 30)}
                                      {String(record[col] || '').length > 30 && '...'}
                                    </td>
                                  ))}
                                  {selectedUserData.availableColumns?.length > 6 && (
                                    <td className="px-4 py-3 text-sm text-gray-500">...</td>
                                  )}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Uploaded</h3>
                    <p className="text-gray-600">This user hasn't uploaded any data files yet.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageUsers;