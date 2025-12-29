
import React, { useState } from 'react';
import { Package, ChefHat, Bike, CheckCircle2, Star, MessageSquare } from 'lucide-react';
import { Order, OrderStatus } from '../types';

interface OrderTrackingProps {
  order: Order;
  onRate?: (rating: number) => void;
}

const steps: { status: OrderStatus; label: string; icon: any }[] = [
  { status: 'pending', label: 'Ordered', icon: Package },
  { status: 'preparing', label: 'Kitchen', icon: ChefHat },
  { status: 'on_the_way', label: 'On Way', icon: Bike },
  { status: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export const OrderTracking: React.FC<OrderTrackingProps> = ({ order, onRate }) => {
  const currentStepIndex = steps.findIndex(s => s.status === order.status);
  const [hoveredStar, setHoveredStar] = useState(0);

  return (
    <div className="bg-white rounded-[32px] p-8 border border-stone-200 shadow-sm">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-xl font-bold text-stone-900">Track Order #{order.id}</h3>
            {order.status === 'delivered' && (
              <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Complete</span>
            )}
          </div>
          <p className="text-stone-500 text-sm">Delivery to: {order.address}</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 bg-stone-100 hover:bg-stone-200 px-4 py-2 rounded-xl text-xs font-bold transition-colors">
            <MessageSquare className="w-4 h-4" /> Live Support
          </button>
          <span className="bg-amber-100 text-amber-700 text-xs font-bold px-4 py-2 rounded-xl uppercase">
            {order.status.replace('_', ' ')}
          </span>
        </div>
      </div>

      {order.status !== 'delivered' ? (
        <div className="relative flex justify-between">
          <div className="absolute top-5 left-8 right-8 h-1 bg-stone-100 -z-0">
            <div 
              className="h-full bg-amber-600 transition-all duration-1000 ease-out"
              style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
            />
          </div>

          {steps.map((step, idx) => {
            const Icon = step.icon;
            const isActive = idx <= currentStepIndex;
            const isCurrent = idx === currentStepIndex;

            return (
              <div key={step.status} className="relative z-10 flex flex-col items-center gap-3">
                <div className={`
                  w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500
                  ${isActive ? 'bg-amber-600 text-white shadow-lg shadow-amber-900/20' : 'bg-white text-stone-300 border-2 border-stone-100'}
                  ${isCurrent ? 'ring-4 ring-amber-100 scale-110' : ''}
                `}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-stone-900' : 'text-stone-300'}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-amber-50/50 rounded-2xl p-6 text-center animate-in zoom-in-95 duration-500">
          <h4 className="text-lg font-bold text-amber-900 mb-2">How was your meal?</h4>
          <p className="text-stone-500 text-sm mb-6">Your feedback helps us maintain royal standards.</p>
          <div className="flex justify-center gap-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                onMouseEnter={() => setHoveredStar(star)}
                onMouseLeave={() => setHoveredStar(0)}
                onClick={() => onRate && onRate(star)}
                className="transition-transform active:scale-90"
              >
                <Star 
                  className={`w-10 h-10 transition-colors ${
                    (hoveredStar || (order.rating || 0)) >= star 
                      ? 'fill-amber-500 text-amber-500' 
                      : 'text-stone-200'
                  }`} 
                />
              </button>
            ))}
          </div>
          {order.rating && (
            <p className="text-amber-700 text-sm font-bold mt-4 animate-in fade-in">Thank you for rating!</p>
          )}
        </div>
      )}
    </div>
  );
};
