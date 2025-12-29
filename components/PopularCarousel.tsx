
import React from 'react';
import { FoodItem } from '../types';
import { Star, Flame, ArrowRight } from 'lucide-react';

interface PopularCarouselProps {
  items: FoodItem[];
  onAddToCart: (item: FoodItem) => void;
}

export const PopularCarousel: React.FC<PopularCarouselProps> = ({ items, onAddToCart }) => {
  const popularItems = items.filter(i => i.popular);

  return (
    <section className="py-20 bg-stone-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-4xl font-serif font-bold text-stone-900 mb-2">Most Popular</h2>
            <p className="text-stone-500">The crowd favorites, slow-cooked to perfection.</p>
          </div>
          <div className="hidden sm:flex gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-stone-400">Scroll to explore</span>
            <ArrowRight className="w-4 h-4 text-stone-400" />
          </div>
        </div>

        <div className="flex gap-6 overflow-x-auto pb-8 snap-x no-scrollbar">
          {popularItems.map((item) => (
            <div 
              key={item.id} 
              className="flex-shrink-0 w-[300px] md:w-[400px] snap-center bg-white rounded-[40px] overflow-hidden shadow-xl shadow-stone-200 group relative"
            >
              <div className="relative h-[250px] md:h-[300px]">
                <img src={item.image} className="w-full h-full object-cover" alt={item.name} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="flex items-center gap-2 bg-amber-600 text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full w-fit mb-3">
                    <Flame className="w-3 h-3" /> Trending
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-1">{item.name}</h3>
                  <p className="text-white/70 text-sm line-clamp-1">{item.description}</p>
                </div>
              </div>
              <div className="p-6 flex justify-between items-center bg-white">
                <div>
                  <p className="text-amber-700 font-bold text-xl">৳{item.price}</p>
                  <div className="flex items-center gap-1 text-amber-500 mt-1">
                    <Star className="w-3 h-3 fill-amber-500" />
                    <span className="text-[10px] font-bold uppercase">4.9 (200+ Reviews)</span>
                  </div>
                </div>
                <button 
                  onClick={() => onAddToCart(item)}
                  className="bg-stone-900 hover:bg-amber-700 text-white p-4 rounded-2xl transition-all"
                >
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
