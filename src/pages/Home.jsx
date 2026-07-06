import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, TrendingUp, Users, Package, DollarSign, Eye, LogIn } from 'lucide-react';

const Home = () => {
  const features = [
    {
      icon: <TrendingUp className="h-8 w-8" />,
      title: "Sales Analysis",
      description: "Track sales trends, revenue patterns, and performance metrics with interactive charts and detailed insights.",
      color: "from-blue-500 to-blue-600"
    },
    {
      icon: <Users className="h-8 w-8" />,
      title: "Customer Insights",
      description: "Understand customer behavior, demographics, and purchase patterns to optimize your marketing strategies.",
      color: "from-green-500 to-green-600"
    },
    {
      icon: <Package className="h-8 w-8" />,
      title: "Product Performance",
      description: "Monitor product sales, inventory levels, and identify top-performing and underperforming items.",
      color: "from-purple-500 to-purple-600"
    },
    {
      icon: <DollarSign className="h-8 w-8" />,
      title: "Revenue Trends",
      description: "Analyze revenue streams, profit margins, and financial performance across different time periods.",
      color: "from-orange-500 to-orange-600"
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="gradient-bg text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center animate-fade-in">
            <div className="flex justify-center mb-6">
              <div className="bg-white/20 p-4 rounded-full">
                <BarChart3 className="h-16 w-16 text-white" />
              </div>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              Online Retail Performance Analyser
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto">
              Transform your retail data into actionable insights with our comprehensive analytics dashboard
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/login"
                className="inline-flex items-center space-x-2 bg-white text-primary-600 hover:bg-gray-100 font-semibold py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                <LogIn className="h-5 w-5" />
                <span>Login</span>
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center space-x-2 bg-white/20 hover:bg-white/30 text-white font-semibold py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                <Eye className="h-5 w-5" />
                <span>View Dashboard</span>
              </Link>
              <Link
                to="/admin/login"
                className="inline-flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-8 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              >
                <LogIn className="h-5 w-5" />
                <span>Admin Login</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Powerful Features for Retail Analytics
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover comprehensive tools to analyze and optimize your retail performance
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card animate-slide-up hover:transform hover:scale-105"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`bg-gradient-to-r ${feature.color} p-3 rounded-lg inline-block mb-4`}>
                  <div className="text-white">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl font-bold text-gray-900 mb-6">
            Ready to Optimize Your Retail Performance?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of retailers who trust our analytics platform to drive their business growth
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary">
              Get Started Free
            </Link>
            <Link to="/dashboard" className="btn-secondary">
              Explore Dashboard
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;