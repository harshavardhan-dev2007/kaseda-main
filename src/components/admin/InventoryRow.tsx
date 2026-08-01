'use client';

import { useState, useTransition } from 'react';
import { updateInventory } from '@/app/actions/product';

interface InventoryItemData {
  id: string;
  stock: number;
  size: string;
  product?: { name: string };
  color?: { name: string; hex_code: string };
}

export default function InventoryRow({ item }: { item: InventoryItemData }) {
  const [stock, setStock] = useState(item.stock);
  const [isPending, startTransition] = useTransition();

  let stockStatus = 'In Stock';
  let statusColor = 'bg-green-500/10 text-green-400 border-green-500/20';
  
  if (stock === 0) {
    stockStatus = 'Out of Stock';
    statusColor = 'bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_10px_rgba(248,113,113,0.1)]';
  } else if (stock <= 10) {
    stockStatus = 'Low Stock';
    statusColor = 'bg-orange-500/10 text-orange-400 border-orange-500/20';
  }

  const handleUpdate = (newQty: number) => {
    if (newQty < 0) return;
    setStock(newQty);
    startTransition(async () => {
      const res = await updateInventory(item.id, newQty);
      if (res && !res.success) {
        setStock(item.stock); // Revert on failure
        alert(`Failed to update inventory: ${res.error?.message}`);
      }
    });
  };

  return (
    <tr className={`border-b border-white/5 hover:bg-white/5 transition-colors ${isPending ? 'opacity-50' : ''}`}>
      <td className="p-4 pl-6">
        <p className="text-sm font-medium text-white">{item.product?.name || 'Unknown Product'}</p>
      </td>
      <td className="p-4">
        <div className="flex items-center gap-3">
          <span className="w-4 h-4 rounded-full border border-white/20 shadow-inner" style={{ backgroundColor: item.color?.hex_code }}></span>
          <span className="text-sm text-white/70">{item.color?.name} / {item.size}</span>
        </div>
      </td>
      <td className="p-4 text-center">
        <span className={`px-2.5 py-1 text-[10px] uppercase tracking-wider rounded-md border inline-block ${statusColor}`}>
          {stockStatus}
        </span>
      </td>
      <td className="p-4 text-right pr-6">
        <div className="inline-flex items-center bg-black/40 border border-white/10 rounded-lg p-1">
          <button 
            onClick={() => handleUpdate(stock - 1)}
            disabled={isPending || stock <= 0}
            className="w-8 h-8 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 rounded-md transition-colors disabled:opacity-30"
          >
            -
          </button>
          <input 
            type="number"
            value={stock}
            onChange={(e) => {
              const val = parseInt(e.target.value);
              if (!isNaN(val) && val >= 0) {
                setStock(val);
              }
            }}
            onBlur={() => {
              if (stock !== item.stock) {
                handleUpdate(stock);
              }
            }}
            className="w-12 text-center text-sm font-medium text-white bg-transparent outline-none focus:bg-white/5" 
          />
          <button 
            onClick={() => handleUpdate(stock + 1)}
            disabled={isPending}
            className="w-8 h-8 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/10 rounded-md transition-colors disabled:opacity-30"
          >
            +
          </button>
        </div>
      </td>
    </tr>
  );
}
