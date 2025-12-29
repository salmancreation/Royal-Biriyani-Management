
import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Menu } from './components/Menu';
import { Cart } from './components/Cart';
import { Auth } from './components/Auth';
import { OrderTracking } from './components/OrderTracking';
import { Invoice } from './components/Invoice';
import { AdminDashboard } from './components/AdminDashboard';
import { PopularCarousel } from './components/PopularCarousel';
import { MENU_ITEMS } from './constants';
import { FoodItem, CartItem, Order, User, AppState, OrderStatus } from './types';
import { db } from './services/db';
// Added Package icon to imports
import { MapPin, ArrowRight, Star, Truck, ShieldCheck, Mail, Phone, MessageSquare, Clock, Heart, User as UserIcon, History, Settings, Package } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState & { subView: 'home' | 'orders' | 'profile' }>({
    user: db.getCurrentUser(),
    cart: [],
    orders: [],
    isAuthModalOpen: false,
    isCartOpen: false,
    searchQuery: '',
    view: 'customer',
    subView: 'home'
  });

  const [selectedInvoice, setSelectedInvoice] = useState<Order | null>(null);

  useEffect(() => {
    const currentUser = db.getCurrentUser();
    if (currentUser) {
      const orders = currentUser.role === 'admin' ? db.getAllOrders() : db.getOrders(currentUser.id);
      setState(prev => ({ ...prev, user: currentUser, orders }));
    }
  }, [state.view]);

  const handleAddToCart = useCallback((item: FoodItem) => {
    setState(prev => {
      const existing = prev.cart.find(c => c.id === item.id);
      if (existing) {
        return {
          ...prev,
          cart: prev.cart.map(c => c.id === item.id ? { ...c, quantity: c.quantity + 1 } : c)
        };
      }
      return { ...prev, cart: [...prev.cart, { ...item, quantity: 1 }] };
    });
  }, []);

  const handleUpdateQuantity = useCallback((id: string, delta: number) => {
    setState(prev => ({
      ...prev,
      cart: prev.cart.map(item => {
        if (item.id === id) {
          const newQty = Math.max(0, item.quantity + delta);
          return { ...item, quantity: newQty };
        }
        return item;
      }).filter(item => item.quantity > 0)
    }));
  }, []);

  const handleCheckout = async () => {
    if (!state.user) {
      setState(prev => ({ ...prev, isAuthModalOpen: true, isCartOpen: false }));
      return;
    }

    const total = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const newOrder: Order = {
      id: 'ORD' + Math.random().toString(36).substr(2, 6).toUpperCase(),
      userId: state.user.id,
      userName: state.user.name,
      items: [...state.cart],
      total,
      status: 'pending',
      createdAt: Date.now(),
      address: state.user.address || 'Standard Delivery Point',
      paymentMethod: 'cash'
    };

    db.saveOrder(newOrder);
    const updatedOrders = state.user.role === 'admin' ? db.getAllOrders() : db.getOrders(state.user.id);
    
    setState(prev => ({
      ...prev,
      orders: updatedOrders,
      cart: [],
      isCartOpen: false,
      subView: 'orders' // Take user to orders page after checkout
    }));
  };

  const updateStatus = (orderId: string, status: OrderStatus) => {
    const allOrders = db.getAllOrders();
    const order = allOrders.find(o => o.id === orderId);
    if (order) {
      const updatedOrder = { ...order, status };
      db.updateOrder(updatedOrder);
      const nextOrders = state.user?.role === 'admin' ? db.getAllOrders() : db.getOrders(state.user?.id || '');
      setState(prev => ({ ...prev, orders: nextOrders }));
    }
  };

  const handleRateOrder = (orderId: string, rating: number) => {
    const allOrders = db.getAllOrders();
    const order = allOrders.find(o => o.id === orderId);
    if (order) {
      const updatedOrder = { ...order, rating };
      db.updateOrder(updatedOrder);
      const nextOrders = state.user?.role === 'admin' ? db.getAllOrders() : db.getOrders(state.user?.id || '');
      setState(prev => ({ ...prev, orders: nextOrders }));
    }
  };

  const handleUpdateProfile = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!state.user) return;
    const formData = new FormData(e.currentTarget);
    const updatedUser: User = {
      ...state.user,
      name: formData.get('name') as string,
      phone: formData.get('phone') as string,
      address: formData.get('address') as string,
    };
    db.updateUser(updatedUser);
    setState(prev => ({ ...prev, user: updatedUser }));
    alert("Profile updated successfully!");
  };

  const handleLogout = () => {
    db.setCurrentUser(null);
    setState(prev => ({ ...prev, user: null, orders: [], view: 'customer', subView: 'home' }));
  };

  const toggleView = () => {
    if (state.user?.role === 'admin') {
      setState(prev => ({ ...prev, view: prev.view === 'customer' ? 'admin' : 'customer' }));
    }
  };

  const canAccessAdmin = state.user?.role === 'admin';

  return (
    <div className="min-h-screen bg-stone-50 overflow-x-hidden">
      <Navbar 
        user={state.user} 
        cartCount={state.cart.reduce((s, i) => s + i.quantity, 0)}
        onOpenCart={() => setState(prev => ({ ...prev, isCartOpen: true }))}
        onOpenAuth={() => setState(prev => ({ ...prev, isAuthModalOpen: true }))}
        onLogout={handleLogout}
        onSearch={(q) => setState(prev => ({ ...prev, searchQuery: q, subView: 'home' }))}
        onAddToCart={handleAddToCart}
      />

      {/* Admin Toggle */}
      {canAccessAdmin && (
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-end">
          <button 
            onClick={toggleView}
            className="bg-stone-900 text-white px-6 py-2 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-amber-700 transition-all shadow-lg"
          >
            {state.view === 'customer' ? 'Switch to Management' : 'Return to Customer View'}
          </button>
        </div>
      )}

      {/* Main View Selection */}
      {state.view === 'admin' && canAccessAdmin ? (
        <AdminDashboard 
          orders={state.orders} 
          onUpdateOrderStatus={updateStatus} 
          onViewInvoice={setSelectedInvoice}
        />
      ) : (
        <div className="animate-in fade-in duration-700">
          
          {/* Customer Navigation Tabs (Only if logged in) */}
          {state.user && (
            <div className="max-w-7xl mx-auto px-4 py-6 border-b border-stone-200 flex gap-8">
              <button 
                onClick={() => setState(prev => ({ ...prev, subView: 'home' }))}
                className={`flex items-center gap-2 text-sm font-bold uppercase tracking-widest transition-colors ${state.subView === 'home' ? 'text-amber-700' : 'text-stone-400 hover:text-stone-600'}`}
              >
                <Heart className="w-4 h-4" /> Home
              </button>
              <button 
                onClick={() => setState(prev => ({ ...prev, subView: 'orders' }))}
                className={`flex items-center gap-2 text-sm font-bold uppercase tracking-widest transition-colors ${state.subView === 'orders' ? 'text-amber-700' : 'text-stone-400 hover:text-stone-600'}`}
              >
                <History className="w-4 h-4" /> My Orders
              </button>
              <button 
                onClick={() => setState(prev => ({ ...prev, subView: 'profile' }))}
                className={`flex items-center gap-2 text-sm font-bold uppercase tracking-widest transition-colors ${state.subView === 'profile' ? 'text-amber-700' : 'text-stone-400 hover:text-stone-600'}`}
              >
                <Settings className="w-4 h-4" /> Profile
              </button>
            </div>
          )}

          {state.subView === 'home' ? (
            <main>
              {/* Hero Section */}
              <section className="relative h-[70vh] flex items-center justify-center bg-stone-900">
                <div className="absolute inset-0">
                  <img src="https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=2000" className="w-full h-full object-cover opacity-50" alt="Biriyani" />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-900 to-transparent" />
                </div>
                <div className="relative z-10 text-center max-w-4xl px-4">
                  <h1 className="text-5xl md:text-8xl font-serif font-bold text-white mb-6 leading-tight">Taste the Royal <span className="text-amber-500 italic">Heritage.</span></h1>
                  <p className="text-stone-300 text-lg md:text-xl mb-10 max-w-2xl mx-auto">Traditional Old Dhaka Kacchi, slow-cooked for 6 hours with heritage spices.</p>
                  <button onClick={() => document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })} className="bg-amber-600 hover:bg-amber-700 text-white px-12 py-5 rounded-2xl font-bold text-lg shadow-2xl transition-all group">
                    View Menu <ArrowRight className="inline ml-2 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </section>

              {/* Features Section */}
              <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-10">
                  {[
                    { icon: ShieldCheck, title: "Royal Quality", desc: "No artificial flavors. Just pure spices." },
                    { icon: Clock, title: "Slow Cooked", desc: "Tradition requires patience. 6 hours of heat." },
                    { icon: Truck, title: "Fast Delivery", desc: "Straight to your palace in under 45 mins." }
                  ].map((f, i) => (
                    <div key={i} className="p-10 rounded-[40px] border border-stone-100 flex flex-col items-center text-center group hover:bg-stone-50 transition-colors">
                      <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 mb-6 group-hover:scale-110 transition-transform">
                        <f.icon className="w-8 h-8" />
                      </div>
                      <h4 className="font-bold text-stone-900 mb-2">{f.title}</h4>
                      <p className="text-stone-500 text-sm">{f.desc}</p>
                    </div>
                  ))}
                </div>
              </section>

              <PopularCarousel items={MENU_ITEMS} onAddToCart={handleAddToCart} />
              
              <div id="menu">
                <Menu items={MENU_ITEMS} onAddToCart={handleAddToCart} searchQuery={state.searchQuery} />
              </div>
            </main>
          ) : state.subView === 'orders' ? (
            <section className="max-w-7xl mx-auto px-4 py-12 min-h-screen">
              <h2 className="text-3xl font-serif font-bold text-stone-900 mb-8">My Orders</h2>
              {['pending', 'preparing', 'on_the_way', 'delivered'].map((statusGroup) => {
                const groupOrders = state.orders.filter(o => o.status === statusGroup);
                if (groupOrders.length === 0) return null;
                return (
                  <div key={statusGroup} className="mb-12">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-stone-400 mb-6 flex items-center gap-4">
                      {statusGroup.replace('_', ' ')}
                      <div className="flex-1 h-px bg-stone-100" />
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {groupOrders.slice().reverse().map(order => (
                        <div key={order.id} className="bg-white p-8 rounded-[32px] border border-stone-100 shadow-sm">
                          <div className="flex justify-between items-start mb-6">
                            <div>
                              <p className="text-[10px] font-mono text-stone-400 mb-1">#{order.id}</p>
                              <h4 className="text-lg font-bold">{order.items.length} items • ৳{order.total}</h4>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                              {order.status.replace('_', ' ')}
                            </span>
                          </div>
                          
                          {/* Order Tracking widget within history if active */}
                          {order.status !== 'delivered' && (
                            <OrderTracking order={order} />
                          )}

                          {order.status === 'delivered' && !order.rating && (
                            <OrderTracking order={order} onRate={(r) => handleRateOrder(order.id, r)} />
                          )}

                          <div className="mt-6 flex justify-end">
                            <button onClick={() => setSelectedInvoice(order)} className="text-stone-900 text-xs font-bold hover:text-amber-700 flex items-center gap-1">
                              View Invoice <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
              {state.orders.length === 0 && (
                <div className="py-20 text-center">
                  <Package className="w-16 h-16 mx-auto mb-4 opacity-10" />
                  <p className="text-stone-400">You haven't ordered anything yet. Start your royal journey!</p>
                  <button onClick={() => setState(prev => ({ ...prev, subView: 'home' }))} className="mt-6 text-amber-700 font-bold border-b-2 border-amber-700/20">Go to Menu</button>
                </div>
              )}
            </section>
          ) : (
            <section className="max-w-4xl mx-auto px-4 py-12 min-h-screen">
              <h2 className="text-3xl font-serif font-bold text-stone-900 mb-8">Royal Profile</h2>
              <div className="bg-white p-10 rounded-[40px] border border-stone-100 shadow-sm">
                <form onSubmit={handleUpdateProfile} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">Full Name</label>
                      <input name="name" defaultValue={state.user?.name} className="w-full bg-stone-50 border border-stone-100 rounded-xl py-4 px-6 text-sm focus:ring-2 focus:ring-amber-500 outline-none" required />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">Mobile Number</label>
                      <input name="phone" defaultValue={state.user?.phone} className="w-full bg-stone-50 border border-stone-100 rounded-xl py-4 px-6 text-sm focus:ring-2 focus:ring-amber-500 outline-none" required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-stone-400 mb-2">Delivery Address</label>
                    <textarea name="address" defaultValue={state.user?.address} rows={4} className="w-full bg-stone-50 border border-stone-100 rounded-xl py-4 px-6 text-sm focus:ring-2 focus:ring-amber-500 outline-none resize-none" required />
                  </div>
                  <button type="submit" className="w-full bg-stone-900 hover:bg-amber-700 text-white font-bold py-5 rounded-2xl shadow-xl transition-all">
                    Update Profile Details
                  </button>
                </form>
              </div>
            </section>
          )}
        </div>
      )}

      {/* Modern Footer */}
      <footer className="bg-stone-950 text-stone-400 py-24 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16 border-b border-stone-900 pb-16 mb-10">
          <div className="col-span-1 md:col-span-2">
            <h3 className="text-white text-3xl font-serif font-bold mb-6">Kacchi King</h3>
            <p className="max-w-sm mb-10">Authentic old Dhaka taste. Finest ingredients. Finest experience.</p>
            <div className="flex gap-4">
               {['FB', 'IG', 'TK'].map(s => <div key={s} className="w-10 h-10 border border-stone-800 rounded-xl flex items-center justify-center text-xs font-bold hover:bg-white hover:text-black cursor-pointer">{s}</div>)}
            </div>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 text-xs uppercase tracking-widest">Kitchen Hours</h4>
            <p className="text-sm">Daily: 10:00 AM - 12:00 AM</p>
            <p className="text-sm text-amber-500 font-bold mt-2">Open Now</p>
          </div>
          <div>
            <h4 className="text-white font-bold mb-6 text-xs uppercase tracking-widest">Contact Us</h4>
            <p className="text-sm">+880 1234 567890</p>
            <p className="text-sm">help@kacchiking.com</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-[10px] uppercase tracking-[0.3em]">© 2026 Kacchi King Royal Management.</p>
          <div className="flex gap-10 text-[10px] uppercase tracking-widest font-bold">
            <a href="#">Privacy</a><a href="#">Terms</a><a href="#">Support</a>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <Cart 
        isOpen={state.isCartOpen} 
        onClose={() => setState(prev => ({ ...prev, isCartOpen: false }))}
        items={state.cart}
        onUpdateQuantity={handleUpdateQuantity}
        onCheckout={handleCheckout}
        isAuthenticated={!!state.user}
      />
      <Auth 
        isOpen={state.isAuthModalOpen}
        onClose={() => setState(prev => ({ ...prev, isAuthModalOpen: false }))}
        onSuccess={(user) => setState(prev => ({ ...prev, user }))}
      />
      {selectedInvoice && (
        <Invoice 
          order={selectedInvoice} 
          onClose={() => setSelectedInvoice(null)} 
        />
      )}
    </div>
  );
};

export default App;
