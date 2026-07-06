import React from 'react';
import { BarChart3, Github, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="gradient-bg text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Project Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-6 w-6" />
              <span className="text-lg font-bold">Online Retail Performance Analyser</span>
            </div>
            <p className="text-white/80 text-sm">
              Comprehensive analytics dashboard for retail business insights and performance tracking.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <div className="space-y-2 text-sm">
              <a href="/dashboard" className="block text-white/80 hover:text-white transition-colors">Dashboard</a>
              <a href="/sales" className="block text-white/80 hover:text-white transition-colors">Sales Analysis</a>
              <a href="/products" className="block text-white/80 hover:text-white transition-colors">Product Performance</a>
              <a href="/reports" className="block text-white/80 hover:text-white transition-colors">Reports</a>
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Developer</h3>
            <div className="space-y-2 text-sm">
              <p className="text-white/80">Vignesh</p>
              <div className="flex items-center space-x-4">
                <a href="#" className="flex items-center space-x-1 text-white/80 hover:text-white transition-colors">
                  <Github className="h-4 w-4" />
                  <span>GitHub</span>
                </a>
                <a href="#" className="flex items-center space-x-1 text-white/80 hover:text-white transition-colors">
                  <Mail className="h-4 w-4" />
                  <span>Contact</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/20 mt-8 pt-6 text-center">
          <p className="text-white/80 text-sm">
            © {new Date().getFullYear()} Online Retail Performance Analyser. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;