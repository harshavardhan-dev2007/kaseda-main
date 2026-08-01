'use client';

import { useTransition } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';
import { approveReview, deleteReview } from '@/app/actions/admin';

export default function ReviewActions({ id, isVerified }: { id: string, isVerified: boolean }) {
  const [isPendingApprove, startApprove] = useTransition();
  const [isPendingDelete, startDelete] = useTransition();

  const handleApprove = () => {
    startApprove(async () => {
      const res = await approveReview(id);
      if (res && !res.success && res.error) {
        alert(`Error: ${res.error.message}\nTable: ${res.error.table}`);
      }
    });
  };

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this review?')) {
      startDelete(async () => {
        const res = await deleteReview(id);
        if (res && !res.success && res.error) {
          alert(`Error: ${res.error.message}\nTable: ${res.error.table}`);
        }
      });
    }
  };

  return (
    <div className="flex gap-2">
      {!isVerified && (
        <button 
          onClick={handleApprove}
          disabled={isPendingApprove || isPendingDelete}
          className="p-2 text-kaseda-success hover:bg-kaseda-success/10 rounded-sm transition-colors disabled:opacity-50"
        >
          <CheckCircle size={18} />
        </button>
      )}
      <button 
        onClick={handleDelete}
        disabled={isPendingApprove || isPendingDelete}
        className="p-2 text-kaseda-error hover:bg-kaseda-error/10 rounded-sm transition-colors disabled:opacity-50"
      >
        <XCircle size={18} />
      </button>
    </div>
  );
}
