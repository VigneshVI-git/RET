import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext.jsx';
import { AdminAuthProvider } from './contexts/AdminAuthContext.jsx';
import Navbar from './components/Navbar.jsx';
import AdminNavbar from './components/admin/AdminNavbar.jsx';
import Footer from './components/Footer.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import SalesAnalysis from './pages/SalesAnalysis.jsx';
import ProductAnalysis from './pages/ProductAnalysis.jsx';
import CustomerAnalysis from './pages/CustomerAnalysis.jsx';
import Reports from './pages/Reports.jsx';
import Settings from './pages/Settings.jsx';
import DataUpload from './pages/DataUpload.jsx';
import CustomGraphs from './pages/CustomGraphs.jsx';
import AdminLogin from './pages/admin/AdminLogin.jsx';
import AdminRegister from './pages/admin/AdminRegister.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import ManageUsers from './pages/admin/ManageUsers.jsx';
import ManageProducts from './pages/admin/ManageProducts.jsx';

function App() {
  const isAdminRoute = window.location.pathname.startsWith('/admin');
  
  return (
    <AuthProvider>
      <AdminAuthProvider>
        <Router>
          <div className="min-h-screen flex flex-col">
            {isAdminRoute ? <AdminNavbar /> : <Navbar />}
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/sales" element={<SalesAnalysis />} />
                <Route path="/products" element={<ProductAnalysis />} />
                <Route path="/customers" element={<CustomerAnalysis />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/upload" element={<DataUpload />} />
                <Route path="/graphs" element={<CustomGraphs />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/users" element={<ManageUsers />} />
                <Route path="/admin/products" element={<ManageProducts />} />
              </Routes>
            </main>
            {!isAdminRoute && <Footer />}
          </div>
        </Router>
      </AdminAuthProvider>
    </AuthProvider>
  );
}

export default App;