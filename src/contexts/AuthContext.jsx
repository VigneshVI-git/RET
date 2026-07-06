import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();
const API_BASE_URL = 'http://localhost:8000/api';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('currentUser');
    
    if (token) {
      fetchCurrentUser(token);
    } else if (savedUser) {
      // Fallback to localStorage user
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      loadUserDataLocal(parsedUser.email);
      setIsLoading(false);
    } else {
      setIsLoading(false);
    }
  }, []);

  const fetchCurrentUser = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/me`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        await loadUserData(token);
      } else {
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Error fetching user:', error);
      localStorage.removeItem('token');
    } finally {
      setIsLoading(false);
    }
  };

  const loadUserData = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/data/user-data`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUserData(data.userData);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const register = async (userData) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(userData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }
      
      localStorage.setItem('token', data.token);
      setUser(data.user);
      return data.user;
    } catch (error) {
      // Fallback to localStorage if backend is not available
      console.warn('Backend not available, using localStorage fallback');
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const existingUser = users.find(u => u.email === userData.email);
      
      if (existingUser) {
        throw new Error('User already exists');
      }

      const newUser = {
        ...userData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      localStorage.setItem('users', JSON.stringify(users));
      localStorage.setItem('currentUser', JSON.stringify(newUser));
      setUser(newUser);
      return newUser;
    }
  };

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email, password })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }
      
      localStorage.setItem('token', data.token);
      setUser(data.user);
      await loadUserData(data.token);
      return data.user;
    } catch (error) {
      // Fallback to localStorage if backend is not available
      console.warn('Backend not available, using localStorage fallback');
      const users = JSON.parse(localStorage.getItem('users') || '[]');
      const user = users.find(u => u.email === email && u.password === password);
      
      if (!user) {
        throw new Error('Invalid credentials');
      }

      localStorage.setItem('currentUser', JSON.stringify(user));
      setUser(user);
      loadUserDataLocal(email);
      return user;
    }
  };

  const logout = () => {
    setUser(null);
    setUserData(null);
    localStorage.removeItem('token');
  };

  const loadUserDataLocal = (email) => {
    const savedData = localStorage.getItem(`userData_${email}`);
    if (savedData) {
      const parsedData = JSON.parse(savedData);
      setUserData(parsedData);
    } else {
      const emptyData = {
        rawData: [],
        salesData: [],
        productData: [],
        customerData: [],
        generalData: [],
        uploadedFiles: []
      };
      setUserData(emptyData);
    }
  };

  const updateUserData = async (newData) => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const response = await fetch(`${API_BASE_URL}/data/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify(newData)
        });
        
        if (response.ok) {
          await loadUserData(token);
          return;
        }
      } catch (error) {
        console.warn('Backend not available, using localStorage fallback');
      }
    }
    
    // Fallback to localStorage
    if (user) {
      const updatedData = {
        ...newData,
        availableColumns: newData.columnMapping ? Object.values(newData.columnMapping).flat() : [],
        isLargeDataset: newData.rawData && newData.rawData.length > 10000,
        originalRowCount: newData.rawData ? newData.rawData.length : 0,
        hasSalesData: newData.salesData && newData.salesData.length > 0,
        hasProductData: newData.productData && newData.productData.length > 0,
        hasCustomerData: newData.customerData && newData.customerData.length > 0,
        uploadedFiles: newData.fileName ? [{
          name: newData.fileName,
          uploadDate: new Date().toISOString(),
          recordCount: newData.rawData ? newData.rawData.length : 0,
          salesRecords: newData.salesData ? newData.salesData.length : 0,
          columns: newData.columnMapping ? Object.values(newData.columnMapping).flat().length : 0
        }] : [],
        lastUpdated: new Date().toISOString()
      };
      
      setUserData(updatedData);
      localStorage.setItem(`userData_${user.email}`, JSON.stringify(updatedData));
    }
  };

  const refreshUserData = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      await loadUserData(token);
    }
  };

  const value = {
    user,
    userData,
    isLoading,
    register,
    login,
    logout,
    updateUserData,
    refreshUserData
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};