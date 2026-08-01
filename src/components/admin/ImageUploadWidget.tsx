'use client';

import { CldUploadWidget } from 'next-cloudinary';
import { ImagePlus, X, GripVertical } from 'lucide-react';
import { Reorder } from 'framer-motion';
import Image from 'next/image';

interface ImageUploadWidgetProps {
  value: string[];
  onChange: (urls: string[]) => void;
  maxFiles?: number;
}

export default function ImageUploadWidget({ value = [], onChange, maxFiles = 10 }: ImageUploadWidgetProps) {
  const handleUpload = (result: { event?: string; info?: { secure_url?: string } | string }) => {
    if (result.event === 'success' && typeof result.info === 'object' && result.info.secure_url) {
      onChange([...value, result.info.secure_url]);
    }
  };

  const removeImage = (urlToRemove: string) => {
    onChange(value.filter(url => url !== urlToRemove));
  };

  return (
    <div className="space-y-4">
      {/* Upload Button */}
      <CldUploadWidget 
        uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'kaseda_preset'}
        options={{ maxFiles, multiple: maxFiles > 1 }}
        onSuccess={handleUpload}
      >
        {({ open }) => {
          return (
            <button
              type="button"
              onClick={() => open?.()}
              className="w-full h-32 border-2 border-dashed border-white/20 rounded-xl bg-white/5 hover:bg-white/10 transition-colors flex flex-col items-center justify-center gap-2 group"
            >
              <div className="p-3 bg-white/10 rounded-full group-hover:scale-110 transition-transform">
                <ImagePlus size={24} className="text-white" />
              </div>
              <p className="text-sm font-medium tracking-wide text-white/70">
                Click or drag images to upload
              </p>
            </button>
          );
        }}
      </CldUploadWidget>

      {/* Preview Grid with Reorder */}
      {value.length > 0 && (
        <Reorder.Group 
          axis="y" 
          values={value} 
          onReorder={onChange} 
          className="space-y-2"
        >
          {value.map((url, idx) => (
            <Reorder.Item 
              key={url} 
              value={url}
              className="flex items-center gap-4 p-3 bg-white/5 border border-white/10 rounded-lg group"
            >
              <div className="cursor-grab active:cursor-grabbing text-white/30 hover:text-white transition-colors">
                <GripVertical size={20} />
              </div>
              <div className="w-16 h-16 rounded-md overflow-hidden bg-black/50 shrink-0 relative">
                <Image src={url} alt={`Upload ${idx}`} fill unoptimized className="object-cover" />
                {idx === 0 && (
                  <div className="absolute bottom-0 left-0 w-full bg-kaseda-accent text-[10px] text-center font-bold text-white py-0.5">
                    MAIN
                  </div>
                )}
              </div>
              <div className="flex-1 truncate text-xs text-white/50">
                {url}
              </div>
              <button
                type="button"
                onClick={() => removeImage(url)}
                className="p-2 text-red-400/70 hover:text-red-400 hover:bg-red-400/10 rounded-md transition-colors"
              >
                <X size={16} />
              </button>
            </Reorder.Item>
          ))}
        </Reorder.Group>
      )}
    </div>
  );
}
