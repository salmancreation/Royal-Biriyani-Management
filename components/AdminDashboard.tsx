
import React, { useState, useMemo } from 'react';
import { TrendingUp, ShoppingBag, AlertTriangle, DollarSign, Star, CheckCircle, Clock, Truck, Search, ChevronRight, Package, Printer, FileText } from 'lucide-react';
import { Order, FoodItem, OrderStatus } from '../types';
import { MENU_ITEMS } from '../constants';

interface AdminDashboardProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onViewInvoice: (order: Order) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ orders, onUpdateOrderStatus, onViewInvoice }) => {
  const [activeTab, setActiveTab] = useState<'stats' | 'orders'>('stats');
  const [searchQuery, setSearchQuery] = useState('');
  
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const getStats = (period: number) => {
    return orders
      .filter(o => (now - o.createdAt) < period)
      .reduce((acc, o) => acc + o.total, 0);
  };

  const todaySales = getStats(dayMs);
  const weekSales = getStats(7 * dayMs);
  const monthSales = getStats(30 * dayMs);

  const itemSales = orders.reduce((acc: any, o) => {
    o.items.forEach(item => {
      acc[item.id] = (acc[item.id] || 0) + item.quantity;
    });
    return acc;
  }, {});

  const sortedItems = [...MENU_ITEMS].sort((a, b) => (itemSales[b.id] || 0) - (itemSales[a.id] || 0));
  const topSellers = sortedItems.slice(0, 3);

  const avgRating = orders.reduce((acc, o) => acc + (o.rating || 0), 0) / (orders.filter(o => o.rating).length || 1);

  const dailyChartData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i * dayMs);
      const dayName = d.toLocaleDateString([], { weekday: 'short' });
      const dayTotal = orders
        .filter(o => {
          const od = new Date(o.createdAt);
          return od.toDateString() === d.toDateString();
        })
        .reduce((sum, o) => sum + o.total, 0);
      data.push({ name: dayName, total: dayTotal });
    }
    return data;
  }, [orders, now]);

  const maxDaily = Math.max(...dailyChartData.map(d => d.total), 1);

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (o.userName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-stone-900">Royal Management</h1>
          <p className="text-stone-500">Oversee orders and performance</p>
        </div>
        <div className="flex bg-white p-1 rounded-2xl border border-stone-200 shadow-sm">
          <button 
            onClick={() => setActiveTab('stats')}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'stats' ? 'bg-amber-600 text-white' : 'text-stone-500 hover:bg-stone-50'}`}
          >
            Insights
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`px-6 py-2 rounded-xl text-sm font-bold transition-all ${activeTab === 'orders' ? 'bg-amber-600 text-white' : 'text-stone-500 hover:bg-stone-50'}`}
          >
            Manage Orders ({orders.filter(o => o.status !== 'delivered').length})
          </button>
        </div>
      </div>

      {activeTab === 'stats' ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { label: "Today's Revenue", value: `৳${todaySales}`, icon: DollarSign, color: "bg-blue-500" },
              { label: "Weekly Volume", value: `৳${weekSales}`, icon: TrendingUp, color: "bg-green-500" },
              { label: "Monthly Target", value: `৳${monthSales}`, icon: ShoppingBag, color: "bg-purple-500" },
              { label: "Avg. Customer Rating", value: avgRating.toFixed(1), icon: Star, color: "bg-amber-500" },
            ].map((stat, i) => (
              <div key={i} className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 ${stat.color} rounded-2xl flex items-center justify-center text-white mb-4`}>
                  <stat.icon className="w-5 h-5" />
                </div>
                <p className="text-stone-500 text-xs font-bold uppercase tracking-widest">{stat.label}</p>
                <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-stone-100 shadow-sm">
              <h3 className="font-bold text-lg mb-10">Weekly Sales Volume</h3>
              <div className="flex items-end justify-between h-48 gap-2">
                {dailyChartData.map((day, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group relative">
                    <div 
                      className="bg-amber-500/20 border-t-2 border-amber-600 w-full rounded-t-lg transition-all duration-500"
                      style={{ height: `${(day.total / maxDaily) * 100}%` }}
                    />
                    <span className="text-[10px] font-bold text-stone-400 uppercase">{day.name}</span>
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-amber-700 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                       ৳{day.total}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-sm">
              <h3 className="font-bold text-lg mb-6">Top Sellers</h3>
              <div className="space-y-6">
                {topSellers.map(item => (
                  <div key={item.id} className="flex items-center gap-4">
                    <img src={item.image} className="w-12 h-12 rounded-xl object-cover" />
                    <div className="flex-1">
                      <p className="font-bold text-sm">{item.name}</p>
                      <p className="text-xs text-stone-400">{itemSales[item.id] || 0} sold</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="space-y-6">
          <div className="relative max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search ID, Name, Address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-stone-200 rounded-2xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-amber-500 outline-none text-sm shadow-sm"
            />
          </div>

          <div className="bg-white rounded-3xl border border-stone-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[800px]">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-100 text-stone-400 text-[10px] font-bold uppercase tracking-widest">
                    <th className="px-6 py-4">Customer Info</th>
                    <th className="px-6 py-4">Order Details</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-50">
                  {filteredOrders.slice().reverse().map((order) => (
                    <tr key={order.id} className="hover:bg-stone-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-stone-900">{order.userName}</p>
                        <p className="text-[10px] text-stone-400 truncate max-w-[150px]">{order.address}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-[10px] space-y-0.5">
                          {order.items.map((item, idx) => (
                            <p key={idx}><span className="font-bold">{item.quantity}x</span> {item.name}</p>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-amber-700">৳{order.total}</p>
                        <p className="text-[10px] text-stone-400 font-medium">{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                          order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                          order.status === 'on_the_way' ? 'bg-blue-100 text-blue-700' :
                          'bg-amber-100 text-amber-700'
                        }`}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => onViewInvoice(order)}
                            className="p-2 text-stone-400 hover:text-stone-900 transition-colors"
                            title="Print Invoice"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                          
                          {order.status === 'pending' && (
                            <button onClick={() => onUpdateOrderStatus(order.id, 'preparing')} className="bg-amber-600 hover:bg-amber-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase">Prepare</button>
                          )}
                          {order.status === 'preparing' && (
                            <button onClick={() => onUpdateOrderStatus(order.id, 'on_the_way')} className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase">Dispatch</button>
                          )}
                          {order.status === 'on_the_way' && (
                            <button onClick={() => onUpdateOrderStatus(order.id, 'delivered')} className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase">Done</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
