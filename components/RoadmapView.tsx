
import React from 'react';
import { RoadmapPhase } from '../types/dashboard';

export const RoadmapView: React.FC = () => {
  const phases: RoadmapPhase[] = [
    { id: 1, title: 'Data Modeling', description: 'Define core types and interfaces for the engine.', status: 'Completed', file: 'types.ts' },
    { id: 2, title: 'AI Brain', description: 'Implement Gemini-powered scripter and coder agents.', status: 'Completed', file: 'services/geminiService.ts' },
    { id: 3, title: 'Stateful Pipeline', description: 'Build the chapter-loop generation engine.', status: 'Completed', file: 'services/pipeline.ts' },
    { id: 4, title: 'Monitoring & UI', description: 'Orchestrator dashboard and quota tracking.', status: 'Completed', file: 'components/*' },
    { id: 5, title: 'Export Packaging', description: 'Folder structuring and FFmpeg formatting.', status: 'Completed', file: 'utils/exporter.ts' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      case 'In Progress': return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20';
      case 'Locked': return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden h-full">
      <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
        <div>
          <h2 className="text-lg font-bold text-white uppercase tracking-tight">Project Roadmap</h2>
          <p className="text-xs text-slate-500 font-mono">Sequential Protocol Execution</p>
        </div>
        <div className="text-[10px] font-mono px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 animate-pulse">
          MISSION_ACCOMPLISHED
        </div>
      </div>
      <div className="divide-y divide-slate-800 overflow-y-auto max-h-[500px]">
        {phases.map((phase) => (
          <div key={phase.id} className={`p-6 hover:bg-slate-800/30 transition-all flex gap-6 ${phase.status === 'Locked' ? 'opacity-40 grayscale' : ''}`}>
            <div className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 font-bold transition-all ${
              phase.status === 'Completed' ? 'border-emerald-500/50 text-emerald-400 bg-emerald-500/5 shadow-[0_0_15px_rgba(52,211,153,0.1)]' :
              phase.status === 'In Progress' ? 'border-cyan-500/50 text-cyan-400 bg-cyan-500/5 shadow-[0_0_15px_rgba(6,182,212,0.1)]' :
              'border-slate-800 text-slate-700'
            }`}>
              {phase.status === 'Completed' ? '✓' : phase.id}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <h3 className={`font-semibold tracking-tight ${phase.status === 'Locked' ? 'text-slate-500' : 'text-slate-100'}`}>
                  {phase.title}
                </h3>
                <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${getStatusColor(phase.status)}`}>
                  {phase.status}
                </span>
              </div>
              <p className={`text-xs leading-relaxed ${phase.status === 'Locked' ? 'text-slate-600' : 'text-slate-400'}`}>
                {phase.description}
              </p>
              {phase.file && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-[10px] font-mono text-slate-600">Module:</span>
                  <code className="text-[10px] font-mono text-cyan-600/70">{phase.file}</code>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
