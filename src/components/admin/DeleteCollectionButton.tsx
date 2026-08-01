'use client';

import { useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { deleteCollection } from '@/app/actions/admin';

export default function DeleteCollectionButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this collection?')) {
      startTransition(async () => {
        const res = await deleteCollection(id);
        if (res && !res.success && res.error) {
          alert(`Error: ${res.error.message}\nTable: ${res.error.table}`);
        }
      });
    }
  };

  return (
    <button 
      onClick={handleDelete}
      disabled={isPending} 
      className="text-kaseda-error hover:text-red-400 transition-colors p-2 disabled:opacity-50"
    >
      <Trash2 size={16} />
    </button>
  );
}
