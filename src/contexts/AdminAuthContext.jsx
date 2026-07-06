import React, { createContext, useContext, useState, useEffect } from 'react';

const AdminAuthContext = createContext();
const API_BASE_URL = 'http://localhost:8000/api';

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
};

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const savedAdmin = localStorage.getItem('currentAdmin');
    if (savedAdmin) {
      setAdmin(JSON.parse(savedAdmin));
    }
    setIsLoading(false);
  }, []);

  const adminLogin = async (email, password) => {
    // Check for original admin credentials first
    if (email === 'admin@retailanalyser.com' && password === 'admin123') {
      const adminUser = {
        id: 'admin-1',
        name: 'System Administrator',
        email: 'admin@retailanalyser.com',
        role: 'super_admin',
        loginTime: new Date().toISOString()
      };
      
      setAdmin(adminUser);
      localStorage.setItem('currentAdmin', JSON.stringify(adminUser));
      return adminUser;
    }
    
    try {
      const response = await fetch(`${API_BASE_URL}/admin/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username: email, password })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }
      
      localStorage.setItem('adminToken', data.token);
      setAdmin(data.admin);
      return data.admin;
    } catch (error) {
      throw new Error('Invalid admin credentials');
    }
  };

  const adminLogout = () => {
    setAdmin(null);
    localStorage.removeItem('adminToken');
  };

  const addUser = async (userData) => {
    // For localStorage fallback, don't require token
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    const newUser = {
      ...userData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      addedBy: admin?.name || 'Admin',
      status: 'active'
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    return { user: newUser };
  };

  const addProduct = async (productData) => {
    // For localStorage fallback, don't require token
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    
    const newProduct = {
      ...productData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      addedBy: admin?.name || 'Admin',
      isActive: true
    };

    products.push(newProduct);
    localStorage.setItem('products', JSON.stringify(products));
    return { product: newProduct };
  };

  const getUsers = async () => {
    // Use localStorage directly
    return JSON.parse(localStorage.getItem('users') || '[]');
  };

  const getProducts = async () => {
    // Use localStorage directly
    return JSON.parse(localStorage.getItem('products') || '[]');
  };

  const getUserData = () => {
    // Get all users and their data from localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const allUserData = [];
    
    users.forEach(user => {
      const userData = localStorage.getItem(`userData_${user.email}`);
      if (userData) {
        const parsedData = JSON.parse(userData);
        allUserData.push({
          user: user,
          data: parsedData
        });
      }
    });
    return allUserData;
  };

  const updateProduct = (productId, updates) => {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const productIndex = products.findIndex(p => p.id === productId || p.sku === productId);
    
    if (productIndex === -1) {
      throw new Error('Product not found');
    }

    products[productIndex] = { ...products[productIndex], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem('products', JSON.stringify(products));
    
    return products[productIndex];
  };

  const deleteProduct = (productId) => {
    const products = JSON.parse(localStorage.getItem('products') || '[]');
    const filteredProducts = products.filter(p => p.id !== productId && p.sku !== productId);
    localStorage.setItem('products', JSON.stringify(filteredProducts));
  };

  const updateUser = (userId, updates) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.id === userId);
    
    if (userIndex === -1) {
      throw new Error('User not found');
    }

    users[userIndex] = { ...users[userIndex], ...updates, updatedAt: new Date().toISOString() };
    localStorage.setItem('users', JSON.stringify(users));
    
    return users[userIndex];
  };

  const deleteUser = (userId) => {
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const filteredUsers = users.filter(u => u.id !== userId);
    localStorage.setItem('users', JSON.stringify(filteredUsers));
  };

  const value = {
    admin,
    isLoading,
    adminLogin,
    adminLogout,
    addUser,
    updateUser,
    deleteUser,
    addProduct,
    getUsers,
    getProducts,
    getUserData,
    updateProduct,
    deleteProduct
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
};