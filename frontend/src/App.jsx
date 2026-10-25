import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Package, PlusCircle, Search, User, MapPin } from 'lucide-react';

function App() {
  const [items, setItems] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  // ব্যাকএন্ড থেকে আইটেম ফেচ করা
  useEffect(() => {
    axios.get('http://localhost:5000/api/items')
      .then(response => {
        setItems(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching items:', error);
        setLoading(false);
      });
  }, []);

  // সার্চ ফিল্টার
  const filteredItems = items.filter(item => 
    item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.category?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      {/* Navbar */}
      <header className="bg-indigo-600 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Package className="w-8 h-8" />
            <span className="text-2xl font-bold tracking-wide">UniShare</span>
          </div>
          <p className="text-sm bg-indigo-700 px-3 py-1 rounded-full">
            Academic Item-Sharing Platform
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section & Search */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Available Campus Items</h1>
            <p className="text-gray-600 mt-1">Share and discover academic resources within your university.</p>
          </div>
          
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search items..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white shadow-sm"
            />
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="text-center py-20 text-gray-500">Loading items from backend...</div>
        ) : (
          /* Items Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.length > 0 ? (
              filteredItems.map(item => (
                <div key={item.id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow border border-gray-100 flex flex-col justify-between">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-3">
                      <span className="bg-indigo-50 text-indigo-600 text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
                        {item.category}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3">{item.description || "No description provided."}</p>
                  </div>
                  
                  <div className="bg-gray-50 px-6 py-3 border-t border-gray-100 flex justify-between items-center text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <User className="w-4 h-4 text-indigo-500" />
                      <span className="font-medium text-gray-700">{item.owner_name || "Unknown"}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4 text-red-400" />
                      <span>{item.department || "CSE"}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-16 bg-white rounded-xl shadow-sm border border-gray-100">
                <p className="text-gray-500 text-lg">No items found matching your search.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;