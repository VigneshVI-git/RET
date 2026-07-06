import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Shield, Menu, X, Home, Users, Package, Settings, LogOut } from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext.jsx';

const AdminNavbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { admin, adminLogout } = useAdminAuth();

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    adminLogout();
    navigate('/');
  };

  return (
    <nav className="bg-gradient-to-r from-red-500 via-orange-500 to-yellow-500 shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/admin/dashboard" className="flex items-center space-x-2">
              <Shield className="h-8 w-8 text-white" />
              <span className="text-white text-xl font-bold">Admin Panel</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/admin/dashboard"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/admin/dashboard') ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/admin/users"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/admin/users') ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              Users
            </Link>
            <Link
              to="/admin/products"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/admin/products') ? 'bg-white/20 text-white' : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              Products
            </Link>
            <Link
              to="/"
              className="px-3 py-2 rounded-md text-sm font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              Main Site
            </Link>
            
            <div className="flex items-center space-x-4">
              <span className="text-white/80 text-sm">Welcome, {admin?.name}</span>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-1 bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-white hover:text-gray-200 focus:outline-none"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white/10 backdrop-blur-sm">
          <div className="px-2 pt-2 pb-3 space-y-1">
            <Link to="/admin/dashboard" className="block px-3 py-2 text-white hover:bg-white/20 rounded-md">Dashboard</Link>
            <Link to="/admin/users" className="block px-3 py-2 text-white hover:bg-white/20 rounded-md">Users</Link>
            <Link to="/admin/products" className="block px-3 py-2 text-white hover:bg-white/20 rounded-md">Products</Link>
            <Link to="/" className="block px-3 py-2 text-white hover:bg-white/20 rounded-md">Main Site</Link>
            <button onClick={handleLogout} className="block w-full text-left px-3 py-2 text-white hover:bg-white/20 rounded-md">Logout</button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default AdminNavbar;