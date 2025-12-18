
import React, { useState, useEffect } from 'react';
import { quotaManager, QuotaState } from '../utils/QuotaManager';

export const QuotaHeader: React.FC = () => {
  const [quota, setQuota] = useState<QuotaState>(quotaManager.getQuota());
  const [timeLeft, setTimeLeft] = useState(quotaManager.getTimeToReset());
  const [isEditing, setIsEditing] = useState(false);
  const [newLimit, setNewLimit] = useState(quota.limit);

  useEffect(() => {
    const timer = setInterval(() => {
      setQuota(quotaManager.getQuota());
      setTimeLeft(quotaManager.getTimeToReset());
    }, 1000); // Update every second for the countdown
    return () => clearInterval(timer);
  }, []);

  const progress = Math.min((quota.used / quota.limit) * 100, 100);

  const handleSaveLimit = () => {
    quotaManager.setLimit(newLimit);
    setQuota(quotaManager.getQuota());
    setIsEditing(false);
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-xl border-b border-slate-800 px-8 py-3 flex items-center justify-between z-40 sticky top-0 shadow-2xl shadow-black/50">
      <div className="flex items-center gap-6 flex-1 max-w-2xl">
        <div className="flex flex-col">
          <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-0.5">Engine_Core</span>
          <span className="text-sm font-mono font-bold text-cyan-400 bg-cyan-950/20 px-2 py-0.5 rounded border border-cyan-500/20">
            {quota.modelName}
          </span>
        </div>
        
        <div className="flex-1 ml-4 group">
          <div className="flex justify-between items-end mb-1.5">
            <span className="text-[10px] font-bold text-slate-400 group-hover:text-cyan-400 transition-colors">DAILY_QUOTA_RESOURCES</span>
            <span className="text-[10px] font-mono font-bold text-slate-300">
              {quota.used.toLocaleString()} / <span className="text-slate-500">{quota.limit.toLocaleString()}</span>
            </span>
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden shadow-inner border border-slate-700/50">
            <div 
              className={`h-full transition-all duration-1000 ease-out relative ${
                progress > 90 ? 'bg-gradient-to-r from-red-600 to-rose-400' : 
                progress > 70 ? 'bg-gradient-to-r from-amber-600 to-yellow-400' : 
                'bg-gradient-to-r from-cyan-600 to-blue-400'
              }`} 
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-white/10 animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-8 ml-10">
        <div className="flex flex-col items-end">
          <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-0.5 text-right">Cycle_Reset</span>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-sm font-mono font-bold text-emerald-400">{timeLeft}</span>
            <span className="text-[9px] text-slate-600 font-bold">(17:00 KST)</span>
          </div>
        </div>

        <button 
          onClick={() => setIsEditing(true)}
          className="p-2.5 bg-slate-800/50 border border-slate-700 rounded-xl hover:bg-slate-800 hover:border-slate-600 transition-all group shadow-lg"
          title="Adjust Quota Settings"
        >
          <svg className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </button>
      </div>

      {isEditing && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4 animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 w-full max-w-md shadow-3xl shadow-cyan-950/20">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-cyan-500/10 rounded-2xl">
                <svg className="w-6 h-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white uppercase tracking-tight">Resource_Limits</h3>
            </div>
            
            <div className="space-y-6">
              <div className="space-y-3">
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest">Manual Override [Daily Tokens]</label>
                <input 
                  type="number" 
                  value={newLimit}
                  onChange={(e) => setNewLimit(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-6 py-4 text-slate-100 text-lg font-mono focus:ring-2 focus:ring-cyan-500 outline-none transition-all shadow-inner"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-600 px-1">
                  <span>FLASH_TIER: 1.5K</span>
                  <span>PRO_TIER: 50</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={handleSaveLimit}
                  className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-cyan-900/30 active:scale-95"
                >
                  Apply Config
                </button>
                <button 
                  onClick={() => setIsEditing(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-4 rounded-2xl transition-all active:scale-95"
                >
                  Discard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
