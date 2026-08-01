'use client';

import { Bell, Search, Command } from 'lucide-react';

export default function Topnav() {
  return (
    <header className="h-16 border-b border-white/5 bg-[#0A0A0A]/80 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-30 shrink-0">
      
      <div className="flex-1 flex items-center">
        {/* Global Search Shortcut */}
        <button className="flex items-center gap-3 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/5 rounded-full transition-colors text-white/50 hover:text-white group max-w-sm w-full">
          <Search size={16} className="shrink-0" />
          <span className="text-sm font-medium tracking-wide flex-1 text-left">Search anything...</span>
          <div className="flex items-center gap-1 bg-black/50 px-2 py-0.5 rounded-md border border-white/5">
            <Command size={12} />
            <span className="text-[10px] font-bold">K</span>
          </div>
        </button>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative p-2 text-white/60 hover:text-white transition-colors rounded-full hover:bg-white/5">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-kaseda-accent rounded-full border-2 border-[#0A0A0A]"></span>
        </button>
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-white/20 to-white/5 border border-white/10 flex items-center justify-center overflow-hidden shrink-0">
          <span className="text-xs font-bold text-white">AD</span>
        </div>
      </div>
      
    </header>
  );
}
