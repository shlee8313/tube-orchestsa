
import React from 'react';

interface SidebarProps {
  activeChannelId: string;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeChannelId }) => {
  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-12">
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <span className="text-white font-black text-sm tracking-tighter">MO</span>
          </div>
          <div className="flex flex-col">
            <span className="font-bold tracking-tight text-slate-100 leading-none">ORCHESTRA</span>
            <span className="text-[9px] font-mono text-cyan-500 font-bold tracking-widest">CONTROL_PLANE</span>
          </div>
        </div>

        <nav className="space-y-6">
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Core Services</p>
            <div className="space-y-1">
              {['Gemini Logic', 'Manim Render', 'n8n Webhook', 'ElevenLabs'].map((service) => (
                <div key={service} className="flex items-center justify-between p-2 rounded hover:bg-slate-800/50 group cursor-default">
                  <span className="text-xs text-slate-400 group-hover:text-slate-200">{service}</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Pipeline Status</p>
            <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-3 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-slate-700"></div>
                <span className="text-[10px] text-slate-500 font-mono">Last Run: N/A</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 rounded-full bg-slate-700"></div>
                <span className="text-[10px] text-slate-500 font-mono">Active Project: NONE</span>
              </div>
            </div>
          </div>
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-slate-800 bg-slate-950/20">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-slate-500 uppercase">System Integrity</span>
            <span className="text-[10px] font-bold text-emerald-400">99.8%</span>
          </div>
          <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
             <div className="h-full bg-emerald-500/40 w-[99.8%]"></div>
          </div>
          <div className="flex items-center gap-2 text-[9px] text-slate-600 font-mono">
             <span className="animate-pulse">●</span> SECURE_CONNECTION_ESTABLISHED
          </div>
        </div>
      </div>
    </aside>
  );
};
