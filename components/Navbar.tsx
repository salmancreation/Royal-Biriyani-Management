
import React, { useState, useEffect, useRef } from 'react';
import { ShoppingCart, User, Search, Menu, LogOut, X, Plus } from 'lucide-react';
import { User as UserType, FoodItem } from '../types';
import { MENU_ITEMS } from '../constants';

interface NavbarProps {
  user: UserType | null;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onSearch: (q: string) => void;
  onAddToCart: (item: FoodItem) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ 
  user, cartCount, onOpenCart, onOpenAuth, onLogout, onSearch, onAddToCart
}) => {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<FoodItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearching(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (val: string) => {
    setQuery(val);
    onSearch(val);
    if (val.length > 0) {
      const filtered = MENU_ITEMS.filter(item => 
        item.name.toLowerCase().includes(val.toLowerCase()) || 
        item.description.toLowerCase().includes(val.toLowerCase())
      );
      setSearchResults(filtered);
      setIsSearching(true);
    } else {
      setSearchResults([]);
      setIsSearching(false);
    }
  };

  const handleSelectItem = (item: FoodItem) => {
    onAddToCart(item);
    setQuery('');
    setIsSearching(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-stone-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <span className="text-2xl font-serif font-bold text-amber-700">Kacchi King</span>
          </div>

          <div className="hidden md:flex flex-1 max-w-md mx-8 relative" ref={searchRef}>
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 w-4 h-4" />
              <input
                type="text"
                value={query}
                placeholder="Search Biriyani, Tehari..."
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => query.length > 0 && setIsSearching(true)}
                className="w-full bg-stone-100 border-none rounded-full py-2 pl-10 pr-10 focus:ring-2 focus:ring-amber-500 transition-all text-sm outline-none"
              />
              {query && (
                <button 
                  onClick={() => handleSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-900"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* AJAX style search results */}
            {isSearching && searchResults.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-stone-100 rounded-2xl shadow-2xl max-h-[400px] overflow-y-auto animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="p-2">
                  {searchResults.map(item => (
                    <div 
                      key={item.id} 
                      className="flex items-center gap-4 p-3 hover:bg-stone-50 rounded-xl cursor-pointer transition-colors group"
                      onClick={() => handleSelectItem(item)}
                    >
                      <img src={item.image} className="w-12 h-12 rounded-lg object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm text-stone-900 truncate">{item.name}</p>
                        <p className="text-amber-700 font-bold text-xs">৳{item.price}</p>
                      </div>
                      <button className="bg-stone-100 group-hover:bg-amber-600 text-stone-400 group-hover:text-white p-2 rounded-lg transition-all">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {isSearching && searchResults.length === 0 && query.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-stone-100 rounded-2xl shadow-xl p-6 text-center text-stone-400 text-sm">
                No items found for "{query}"
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <button 
              onClick={onOpenCart}
              className="relative p-2 text-stone-600 hover:text-amber-700 transition-colors"
            >
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-amber-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full ring-2 ring-white">
                  {cartCount}
                </span>
              )}
            </button>

            {user ? (
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-end hidden sm:flex">
                  <span className="text-sm font-bold text-stone-900">{user.name}</span>
                  <span className={`text-[9px] font-black uppercase tracking-tighter ${user.role === 'admin' ? 'text-amber-600' : 'text-stone-400'}`}>
                    {user.role}
                  </span>
                </div>
                <button 
                  onClick={onLogout}
                  className="p-2 text-stone-600 hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <button 
                onClick={onOpenAuth}
                className="bg-amber-700 hover:bg-amber-800 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-md shadow-amber-900/10"
              >
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
