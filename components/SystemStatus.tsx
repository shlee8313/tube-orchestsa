
import React from 'react';

export const SystemStatus: React.FC = () => {
  return (
    <div className="flex items-center gap-6">
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">Memory</span>
        <span className="text-xs font-mono text-slate-300">12.4 GB / 32 GB</span>
      </div>
      <div className="flex items-center gap-2 border-l border-slate-800 pl-6">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">GPU</span>
        <span className="text-xs font-mono text-slate-300">NVIDIA RTX 4090 [IDLE]</span>
      </div>
      <div className="flex items-center gap-2 border-l border-slate-800 pl-6">
        <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
          <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">Protocol Active</span>
        </div>
      </div>
    </div>
  );
};
