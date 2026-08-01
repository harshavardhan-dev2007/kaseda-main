'use client';

import { useFormStatus } from 'react-dom';

interface Props {
  label: string;
  loadingLabel?: string;
  className?: string;
}

export default function SubmitButton({ 
  label, 
  loadingLabel = 'Saving...', 
  className = "w-full bg-kaseda-white text-kaseda-black py-3 mt-4 text-xs font-medium tracking-widest uppercase hover:bg-kaseda-accent hover:text-white transition-colors rounded-sm disabled:opacity-50 disabled:cursor-not-allowed" 
}: Props) {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? loadingLabel : label}
    </button>
  );
}
