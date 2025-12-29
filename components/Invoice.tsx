
import React from 'react';
import { FileText, Download, Printer } from 'lucide-react';
import { Order } from '../types';

interface InvoiceProps {
  order: Order;
  onClose: () => void;
}

export const Invoice: React.FC<InvoiceProps> = ({ order, onClose }) => {
  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-stone-900/60 backdrop-blur-md" onClick={onClose} />
      
      <div className="relative bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden p-8">
        <div className="flex justify-between items-start border-b border-stone-100 pb-8 mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold text-amber-700 mb-1">Kacchi King</h1>
            <p className="text-stone-500 text-sm">Royal Taste, Royal Experience</p>
            <p className="text-stone-500 text-xs mt-4">Banani Road 11, Dhaka</p>
            <p className="text-stone-500 text-xs">+880 1234 567890</p>
          </div>
          <div className="text-right">
            <h2 className="text-xl font-bold text-stone-900 mb-1 uppercase tracking-wider">Invoice</h2>
            <p className="text-stone-500 text-xs mb-1">Order ID: <span className="text-stone-900 font-mono">#{order.id}</span></p>
            <p className="text-stone-500 text-xs">Date: {new Date(order.createdAt).toLocaleDateString()}</p>
          </div>
        </div>

        <div className="mb-8">
          <h3 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-3">Ship To</h3>
          <p className="text-stone-900 font-semibold">{order.address}</p>
          <p className="text-stone-500 text-sm">Payment Method: {order.paymentMethod.toUpperCase()}</p>
        </div>

        <table className="w-full mb-8 text-sm">
          <thead>
            <tr className="border-b border-stone-100 text-stone-400 font-bold uppercase text-[10px] tracking-widest">
              <th className="text-left py-3">Item</th>
              <th className="text-center py-3">Qty</th>
              <th className="text-right py-3">Price</th>
              <th className="text-right py-3">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-50">
            {order.items.map((item) => (
              <tr key={item.id}>
                <td className="py-4 font-medium text-stone-900">{item.name}</td>
                <td className="py-4 text-center">{item.quantity}</td>
                <td className="py-4 text-right">৳{item.price}</td>
                <td className="py-4 text-right font-bold text-stone-900">৳{item.price * item.quantity}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end pt-6 border-t border-stone-100">
          <div className="w-48 space-y-3">
            <div className="flex justify-between text-stone-500 text-sm">
              <span>Subtotal</span>
              <span>৳{order.total}</span>
            </div>
            <div className="flex justify-between text-stone-500 text-sm">
              <span>Delivery Fee</span>
              <span>৳50</span>
            </div>
            <div className="flex justify-between text-stone-900 text-lg font-bold border-t border-stone-200 pt-3">
              <span>Total</span>
              <span className="text-amber-700">৳{order.total + 50}</span>
            </div>
          </div>
        </div>

        <div className="mt-12 flex gap-4 no-print">
          <button 
            onClick={() => window.print()}
            className="flex-1 flex items-center justify-center gap-2 bg-stone-100 hover:bg-stone-200 text-stone-900 font-bold py-3 rounded-xl transition-all"
          >
            <Printer className="w-4 h-4" /> Print Invoice
          </button>
          <button className="flex-1 flex items-center justify-center gap-2 bg-amber-700 hover:bg-amber-800 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-amber-900/10">
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>
        
        <p className="mt-8 text-center text-stone-400 text-[10px] uppercase tracking-widest">Thank you for dining with Kacchi King</p>
      </div>
    </div>
  );
};
