'use client';

import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';

const RECENT_ORDERS = [
  { id: '#1045', customer: 'Aryan Sharma', total: '₹14,999', status: 'Paid', time: '2h ago' },
  { id: '#1044', customer: 'Priya Desai', total: '₹8,500', status: 'Pending', time: '5h ago' },
  { id: '#1043', customer: 'Rohan Kapoor', total: '₹22,000', status: 'Paid', time: '1d ago' },
  { id: '#1042', customer: 'Sneha Patel', total: '₹5,499', status: 'Failed', time: '1d ago' },
  { id: '#1041', customer: 'Vikram Singh', total: '₹18,999', status: 'Paid', time: '2d ago' },
];

export default function RecentOrders() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="bg-white/5 backdrop-blur-md border border-white/5 rounded-2xl p-6 h-[400px] flex flex-col"
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-white font-medium tracking-wide">Recent Orders</h3>
        <Link href="/admin/orders" className="text-white/50 hover:text-white flex items-center gap-1 text-sm transition-colors">
          View All <ArrowUpRight size={16} />
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-4">
        {RECENT_ORDERS.map((order) => (
          <div key={order.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/50 text-xs font-bold group-hover:bg-white/20 transition-colors">
                {order.customer.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-medium text-white">{order.customer}</p>
                <p className="text-xs text-white/40">{order.id} • {order.time}</p>
              </div>
            </div>
            
            <div className="text-right">
              <p className="text-sm font-medium text-white">{order.total}</p>
              <p className={`text-[10px] font-bold uppercase tracking-wider ${
                order.status === 'Paid' ? 'text-green-400' :
                order.status === 'Pending' ? 'text-orange-400' : 'text-red-400'
              }`}>
                {order.status}
              </p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
