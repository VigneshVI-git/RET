import React, { useState, useEffect } from 'react';
import { Package, Search, FileText, User, Plus, Edit, Trash2, Save, X } from 'lucide-react';
import { useAdminAuth } from '../../contexts/AdminAuthContext.jsx';

const ManageProducts = () => {
  const { getProducts, addProduct, updateProduct, deleteProduct } = useAdminAuth();
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [newProduct, setNewProduct] = useState({
    name: '', description: '', category: '', price: '', cost: '', stock: '', sku: ''
  });

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = async () => {
    const allProducts = await getProducts();
    setProducts(allProducts);
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = (product.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (product.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (product.addedBy || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const handleAddProduct = async () => {
    try {
      await addProduct({
        name: newProduct.name,
        description: newProduct.description,
        category: newProduct.category,
        price: parseFloat(newProduct.price) || 0,
        cost: parseFloat(newProduct.cost) || 0,
        stock: parseInt(newProduct.stock) || 0,
        sku: newProduct.sku
      });
      setNewProduct({ name: '', description: '', category: '', price: '', cost: '', stock: '', sku: '' });
      setShowAddModal(false);
      refreshData();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleUpdateProduct = () => {
    try {
      const productId = selectedProduct.id;
      updateProduct(productId, selectedProduct);
      setShowEditModal(false);
      setSelectedProduct(null);
      refreshData();
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDeleteProduct = (product) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        const productId = product.id;
        deleteProduct(productId);
        refreshData();
      } catch (error) {
        alert(error.message);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Manage Products</h1>
              <p className="text-gray-600 mt-2">Add and manage product inventory</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-blue-100 text-blue-800 px-4 py-2 rounded-lg">
                <FileText className="h-5 w-5" />
                <span className="font-medium">{products.length} Products</span>
              </div>
              <div className="flex items-center space-x-2 bg-green-100 text-green-800 px-4 py-2 rounded-lg">
                <User className="h-5 w-5" />
                <span className="font-medium">{products.filter(p => p.source === 'user_upload').length} From Users</span>
              </div>
              <button
                onClick={() => setShowAddModal(true)}
                className="btn-primary flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add Product</span>
              </button>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="card mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search products or users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Products Table */}
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stock</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Added By</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredProducts.length > 0 ? filteredProducts.map((product, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {product.name || 'Unnamed Product'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {product.sku || 'No SKU'}
                        </div>
                        {product.source === 'user_upload' && (
                          <div className="text-xs text-blue-600 font-medium">
                            From: {product.addedBy}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                        {product.category || 'Uncategorized'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      ${product.price || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {product.source === 'user_upload' ? (
                        <div>
                          <div>Units: {product.unitsSold?.toLocaleString() || 0}</div>
                          <div className="text-xs text-gray-500">Revenue: ${Math.round(product.revenue || 0).toLocaleString()}</div>
                        </div>
                      ) : (
                        product.stock || 'N/A'
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {product.addedBy || 'Admin'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {new Date(product.createdAt).toLocaleDateString()}
                        </div>
                        {product.source === 'user_upload' && (
                          <div className="text-xs text-blue-600">
                            User Upload
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      {product.source !== 'user_upload' ? (
                        <>
                          <button
                            onClick={() => { setSelectedProduct(product); setShowEditModal(true); }}
                            className="text-blue-600 hover:text-blue-900"
                            title="Edit Product"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete Product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <span className="text-gray-400 text-xs">User Data</span>
                      )}
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                      No products found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Product Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Add New Product</h3>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Product Name"
                  value={newProduct.name}
                  onChange={(e) => setNewProduct({...newProduct, name: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="Description"
                  value={newProduct.description}
                  onChange={(e) => setNewProduct({...newProduct, description: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="SKU"
                  value={newProduct.sku}
                  onChange={(e) => setNewProduct({...newProduct, sku: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={newProduct.category}
                  onChange={(e) => setNewProduct({...newProduct, category: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={newProduct.price}
                  onChange={(e) => setNewProduct({...newProduct, price: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Cost"
                  value={newProduct.cost}
                  onChange={(e) => setNewProduct({...newProduct, cost: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Stock Quantity"
                  value={newProduct.stock}
                  onChange={(e) => setNewProduct({...newProduct, stock: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex space-x-4 mt-6">
                <button onClick={handleAddProduct} className="btn-primary flex-1 flex items-center justify-center space-x-2">
                  <Save className="h-4 w-4" />
                  <span>Add Product</span>
                </button>
                <button onClick={() => setShowAddModal(false)} className="btn-secondary flex-1 flex items-center justify-center space-x-2">
                  <X className="h-4 w-4" />
                  <span>Cancel</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Edit Product Modal */}
        {showEditModal && selectedProduct && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-md">
              <h3 className="text-lg font-semibold mb-4">Edit Product</h3>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Product Name"
                  value={selectedProduct.name || ''}
                  onChange={(e) => setSelectedProduct({...selectedProduct, name: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="Description"
                  value={selectedProduct.description || ''}
                  onChange={(e) => setSelectedProduct({...selectedProduct, description: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="SKU"
                  value={selectedProduct.sku || ''}
                  onChange={(e) => setSelectedProduct({...selectedProduct, sku: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="text"
                  placeholder="Category"
                  value={selectedProduct.category || ''}
                  onChange={(e) => setSelectedProduct({...selectedProduct, category: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={selectedProduct.price || ''}
                  onChange={(e) => setSelectedProduct({...selectedProduct, price: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Cost"
                  value={selectedProduct.cost || ''}
                  onChange={(e) => setSelectedProduct({...selectedProduct, cost: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
                <input
                  type="number"
                  placeholder="Stock Quantity"
                  value={selectedProduct.stock || ''}
                  onChange={(e) => setSelectedProduct({...selectedProduct, stock: e.target.value})}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex space-x-4 mt-6">
                <button onClick={handleUpdateProduct} className="btn-primary flex-1 flex items-center justify-center space-x-2">
                  <Save className="h-4 w-4" />
                  <span>Update</span>
                </button>
                <button onClick={() => setShowEditModal(false)} className="btn-secondary flex-1 flex items-center justify-center space-x-2">
                  <X className="h-4 w-4" />
                  <span>Cancel</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageProducts;