
import React, { useState } from 'react';
import { X, Mail, Lock, User as UserIcon, Phone, MapPin } from 'lucide-react';
import { db } from '../services/db';
import { User } from '../types';

interface AuthProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ isOpen, onClose, onSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    phone: '',
    address: ''
  });
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isLogin) {
      const users = db.getUsers();
      const user = users.find(u => u.email === formData.email);
      if (user) {
        // Special logic: Any login with admin@kacchiking.com is treated as admin for demo purposes
        if (user.email === 'admin@kacchiking.com') {
          user.role = 'admin';
        }
        db.setCurrentUser(user);
        onSuccess(user);
        onClose();
      } else {
        setError('User not found. Please register.');
      }
    } else {
      const isAdmin = formData.email === 'admin@kacchiking.com';
      const newUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        role: isAdmin ? 'admin' : 'customer'
      };
      db.saveUser(newUser);
      db.setCurrentUser(newUser);
      onSuccess(newUser);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden p-8">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 text-stone-400 hover:text-stone-900">
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-8">
          <h2 className="text-2xl font-serif font-bold text-stone-900 mb-2">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="text-stone-500 text-sm">
            {isLogin ? 'Login to continue your royal feast' : 'Join our community for exclusive offers'}
          </p>
          <p className="text-[10px] text-amber-600 font-bold uppercase tracking-tighter mt-2">
            Tip: Use admin@kacchiking.com for Admin Access
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 max-h-[60vh] overflow-y-auto no-scrollbar">
          {!isLogin && (
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
              <input
                required
                type="text"
                placeholder="Full Name"
                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-amber-500 outline-none"
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
          )}
          
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
            <input
              required
              type="email"
              placeholder="Email Address"
              className="w-full bg-stone-50 border border-stone-200 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-amber-500 outline-none"
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
          </div>

          {!isLogin && (
            <>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
                <input
                  required
                  type="tel"
                  placeholder="Phone Number"
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-amber-500 outline-none"
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              <div className="relative">
                <MapPin className="absolute left-4 top-4 text-stone-400 w-5 h-5" />
                <textarea
                  required
                  placeholder="Delivery Address"
                  rows={3}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-amber-500 outline-none resize-none"
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                />
              </div>
            </>
          )}

          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 w-5 h-5" />
            <input
              required
              type="password"
              placeholder="Password"
              className="w-full bg-stone-50 border border-stone-200 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-amber-500 outline-none"
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>

          <button className="w-full bg-stone-900 hover:bg-amber-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-stone-900/10 mt-6">
            {isLogin ? 'Sign In' : 'Register Now'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm font-medium text-stone-600 hover:text-amber-700 underline underline-offset-4"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
};
