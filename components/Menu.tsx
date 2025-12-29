
import React, { useState } from 'react';
import { FoodItem } from '../types';
import { Plus, Flame } from 'lucide-react';

interface MenuProps {
  items: FoodItem[];
  onAddToCart: (item: FoodItem) => void;
  searchQuery: string;
}

export const Menu: React.FC<MenuProps> = ({ items, onAddToCart, searchQuery }) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  
  const categories = ['all', 'kacchi', 'tehari', 'sides', 'drinks', 'desserts'];

  const filteredItems = items.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col items-center mb-10">
        <h2 className="text-3xl font-serif font-bold text-stone-900 mb-6">Our Royal Menu</h2>
        <div className="flex flex-wrap justify-center gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat 
                  ? 'bg-amber-700 text-white shadow-lg shadow-amber-900/20' 
                  : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
              }`}
            >
              {cat.charAt(0).toUpperCase() + cat.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredItems.map(item => (
          <div key={item.id} className="group bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="relative h-56 overflow-hidden">
              <img 
                src={item.image} 
                alt={item.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              {item.popular && (
                <div className="absolute top-4 left-4 bg-amber-600 text-white text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded flex items-center gap-1">
                  <Flame className="w-3 h-3" /> Best Seller
                </div>
              )}
            </div>
            <div className="p-6">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-stone-900 line-clamp-1">{item.name}</h3>
                <span className="text-amber-700 font-bold">৳{item.price}</span>
              </div>
              <p className="text-stone-500 text-sm mb-6 line-clamp-2 h-10">{item.description}</p>
              <button 
                onClick={() => onAddToCart(item)}
                className="w-full flex items-center justify-center gap-2 bg-stone-900 hover:bg-amber-700 text-white font-bold py-3 rounded-xl transition-colors"
              >
                <Plus className="w-5 h-5" /> Add to Cart
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {filteredItems.length === 0 && (
        <div className="text-center py-20">
          <p className="text-stone-400">No items found matching your criteria.</p>
        </div>
      )}
    </section>
  );
};
