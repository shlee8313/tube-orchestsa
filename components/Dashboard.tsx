
import React, { useState } from 'react';
import { ChannelConfig, Project, SheetIdea } from '../types';

interface DashboardProps {
  activeChannel: ChannelConfig | null;
  project: Project | null;
  isProcessing: boolean;
  topic: string;
  setTopic: (t: string) => void;
  userScript: string;
  setUserScript: (s: string) => void;
  spreadsheetId: string;
  setSpreadsheetId: (id: string) => void;
  onInitialize: (mode: 'topic' | 'script') => void;
  onSyncSheets: () => void;
  onProjectLoad?: (projectId: string) => void;
  onProcessNext: () => void;
  onExport: () => void;
  pendingIdeas: SheetIdea[];
  onSelectIdea: (idea: SheetIdea) => void;
  logs: string[];
}

export const Dashboard: React.FC<DashboardProps> = ({
  activeChannel,
  project,
  isProcessing,
  topic,
  setTopic,
  userScript,
  setUserScript,
  spreadsheetId,
  setSpreadsheetId,
  onInitialize,
  onSyncSheets,
  onProjectLoad,
  onProcessNext,
  onExport,
  pendingIdeas,
  onSelectIdea,
  logs
}) => {
  const [inputMode, setInputMode] = useState<'topic' | 'script' | 'sheets'>('topic');

  if (!activeChannel) {
    return (
      <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-12 text-center space-y-4 animate-pulse">
        <div className="w-16 h-16 bg-slate-800 rounded-full mx-auto flex items-center justify-center">
          <svg className="w-8 h-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
        <div>
          <h3 className="text-xl font-bold text-slate-400">Persona_Locked</h3>
          <p className="text-sm text-slate-600 font-mono">Select a channel configuration from above to unlock the control plane.</p>
        </div>
      </div>
    );
  }

  const openSpreadsheet = () => {
    window.open(`https://docs.google.com/spreadsheets/d/${spreadsheetId}`, '_blank');
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-500">
      {/* Input Mode Tabs */}
      <div className="flex gap-2 p-1.5 bg-slate-950 border border-slate-800 rounded-2xl w-fit">
        {[
          { id: 'topic', label: 'Create by Topic', icon: 'M13 10V3L4 14h7v7l9-11h-7z' },
          { id: 'script', label: 'Paste Script', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
          { id: 'sheets', label: 'Google Sheets', icon: 'M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' }
        ].map((mode) => (
          <button
            key={mode.id}
            onClick={() => setInputMode(mode.id as any)}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${
              inputMode === mode.id 
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/40' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={mode.icon} />
            </svg>
            {mode.label}
          </button>
        ))}
      </div>

      {/* Main Interaction Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <svg className="w-64 h-64 text-cyan-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4M12,6A6,6 0 0,0 6,12A6,6 0 0,0 12,18A6,6 0 0,0 12,6M12,8A4,4 0 0,1 16,12A4,4 0 0,1 12,16A4,4 0 0,1 8,12A4,4 0 0,1 12,8Z" /></svg>
        </div>

        <div className="relative z-10 space-y-6">
          {inputMode === 'topic' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Video_Narrative_Topic</label>
                <input 
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. The Quantum Zeno Effect explained with clockwork metaphors"
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-8 py-5 text-white text-lg focus:ring-2 focus:ring-cyan-500 outline-none transition-all placeholder:text-slate-800 shadow-inner"
                />
              </div>
              <button 
                onClick={() => onInitialize('topic')}
                disabled={isProcessing || !topic}
                className="w-full py-5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-black text-lg rounded-2xl transition-all shadow-xl shadow-cyan-900/30 active:scale-95 flex items-center justify-center gap-3"
              >
                {isProcessing ? 'ENGINE_INITIALIZING...' : 'START_GENERATION_PIPELINE'}
                {!isProcessing && <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>}
              </button>
            </div>
          )}

          {inputMode === 'script' && (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Paste_Raw_Manuscript</label>
                <textarea 
                  rows={8}
                  value={userScript}
                  onChange={(e) => setUserScript(e.target.value)}
                  placeholder="Paste your full voiceover script here. The AI will adapt it into scenes without creative deviation..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-8 py-5 text-slate-200 text-base font-mono focus:ring-2 focus:ring-cyan-500 outline-none transition-all placeholder:text-slate-800 shadow-inner resize-none"
                />
              </div>
              <button 
                onClick={() => onInitialize('script')}
                disabled={isProcessing || !userScript}
                className="w-full py-5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-600 text-white font-black text-lg rounded-2xl transition-all shadow-xl shadow-emerald-900/30 active:scale-95"
              >
                {isProcessing ? 'ADAPTING_SCRIPT...' : 'PROCESS_MANUSCRIPT_PIPELINE'}
              </button>
            </div>
          )}

          {inputMode === 'sheets' && (
            <div className="space-y-6">
              <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Target Spreadsheet ID</label>
                    <input 
                      type="text"
                      value={spreadsheetId}
                      onChange={(e) => setSpreadsheetId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-300 font-mono text-xs focus:ring-1 focus:ring-cyan-500 outline-none transition-all shadow-inner"
                    />
                  </div>
                  <div className="flex gap-2 pt-5">
                    <button 
                      onClick={onSyncSheets}
                      disabled={isProcessing || !spreadsheetId}
                      className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-black rounded-xl transition-all shadow-lg shadow-cyan-950/20 disabled:opacity-50 flex items-center gap-2"
                    >
                      <svg className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      SYNC_CLOUD
                    </button>
                    <button 
                      onClick={openSpreadsheet}
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl transition-all"
                      title="Open in Google Sheets"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    </button>
                  </div>
                </div>

                <div className="bg-amber-900/10 border border-amber-600/30 rounded-xl p-4 flex gap-3">
                  <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div className="text-[10px] text-amber-200/80 leading-relaxed font-mono">
                    <span className="font-bold text-amber-400 block mb-1">인증 제약 사항 안내 (MUST READ)</span>
                    Gemini API 키는 시트 권한이 없습니다. 시트에서 <span className="text-white underline">공유 → 링크가 있는 모든 사용자에게 '뷰어'</span> 설정을 반드시 완료해야 합니다. 첫 번째 탭의 데이터를 읽어옵니다.
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                {pendingIdeas.length === 0 ? (
                  <div className="col-span-full border-2 border-dashed border-slate-800 rounded-3xl py-16 text-center text-slate-700 font-mono text-sm uppercase tracking-widest opacity-40">
                    No Pending Ideas in Queue
                  </div>
                ) : (
                  pendingIdeas.map((idea) => (
                    <button
                      key={idea.rowIndex}
                      onClick={() => onSelectIdea(idea)}
                      className="p-5 bg-slate-950 border border-slate-800 rounded-2xl hover:border-cyan-500/50 hover:bg-slate-900 transition-all text-left group flex flex-col justify-between h-full shadow-lg"
                    >
                      <div>
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-[9px] font-black text-slate-600 uppercase group-hover:text-cyan-500 transition-colors">#{idea.rowIndex} // {idea.genre}</span>
                        </div>
                        <h4 className="text-white font-bold text-sm leading-snug line-clamp-2">{idea.topic}</h4>
                      </div>
                      {idea.userScript && (
                        <div className="mt-4 pt-3 border-t border-slate-900 flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                          <span className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">Custom_Script_Detected</span>
                        </div>
                      )}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Project Execution Area */}
      {project && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in zoom-in-95 duration-500">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 h-full">
               <div className="flex justify-between items-center mb-6">
                 <h3 className="text-sm font-black text-slate-500 uppercase tracking-widest">Chapter_Tree</h3>
                 <span className="text-[10px] font-mono text-cyan-500 bg-cyan-500/10 px-2 py-0.5 rounded-full">
                    {project.progress.currentChapterIndex} / {project.chapters.length} COMPLETE
                 </span>
               </div>
               
               <div className="space-y-3">
                 {project.chapters.map((ch, i) => (
                   <div key={ch.id} className={`p-4 rounded-2xl border transition-all flex items-center gap-4 ${
                     i === project.progress.currentChapterIndex ? 'bg-cyan-600/10 border-cyan-500/40 shadow-lg shadow-cyan-900/10' :
                     i < project.progress.currentChapterIndex ? 'bg-emerald-950/10 border-emerald-900/30' : 'bg-slate-950/50 border-slate-800/50'
                   }`}>
                     <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold shrink-0 ${
                       i === project.progress.currentChapterIndex ? 'bg-cyan-500 text-white' :
                       i < project.progress.currentChapterIndex ? 'bg-emerald-500 text-white' : 'bg-slate-800 text-slate-500'
                     }`}>
                       {i + 1}
                     </div>
                     <div className="flex-1 min-w-0">
                       <p className={`text-xs font-bold truncate ${i > project.progress.currentChapterIndex ? 'text-slate-600' : 'text-slate-200'}`}>{ch.title}</p>
                       <div className="flex gap-2 mt-1">
                          <div className={`w-full h-0.5 rounded-full ${ch.status.isScriptDone ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
                          <div className={`w-full h-0.5 rounded-full ${ch.status.isCodeGenerated ? 'bg-emerald-500' : 'bg-slate-800'}`}></div>
                       </div>
                     </div>
                   </div>
                 ))}
               </div>
            </div>
          </div>

          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="flex-1 bg-slate-900 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between min-h-[400px]">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col">
                    <h2 className="text-2xl font-black text-white uppercase tracking-tight">{project.name}</h2>
                    <span className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.3em] mt-1">Status: {project.progress.currentStep}</span>
                  </div>
                  {project.progress.currentStep === 'completed' && (
                    <div className="px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center gap-2">
                       <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                       <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Manifest_Ready</span>
                    </div>
                  )}
                </div>

                <div className="bg-slate-950 border border-slate-800 rounded-2xl p-6 h-[200px] flex flex-col-reverse gap-2 font-mono text-[11px] overflow-y-auto custom-scrollbar">
                   {logs.map((log, i) => (
                     <div key={i} className={`flex gap-3 transition-all duration-300 animate-in fade-in slide-in-from-left-2 ${i === 0 ? 'text-cyan-400 border-l-2 border-cyan-500 pl-3' : 'text-slate-600'}`}>
                        <span className="opacity-30">[{new Date().toLocaleTimeString()}]</span>
                        <span>{log}</span>
                     </div>
                   ))}
                   {isProcessing && (
                     <div className="text-cyan-500/50 animate-pulse mb-2 font-black uppercase tracking-widest text-[9px]">Pipeline_Active_Looping...</div>
                   )}
                </div>
              </div>

              <div className="flex gap-4 pt-8">
                <button 
                  onClick={onProcessNext}
                  disabled={isProcessing || project.progress.currentStep === 'completed'}
                  className="flex-1 bg-white hover:bg-slate-200 text-slate-950 font-black py-5 rounded-2xl transition-all shadow-2xl disabled:opacity-30 disabled:scale-100 active:scale-95 text-lg uppercase tracking-tight"
                >
                  {isProcessing ? 'EXECUTING_GENAI...' : project.progress.currentStep === 'completed' ? 'PROJECT_COMPLETE' : 'PROCESS_NEXT_BLOCK'}
                </button>
                
                {project.progress.currentStep === 'completed' && (
                  <button 
                    onClick={onExport}
                    className="flex-none bg-emerald-600 hover:bg-emerald-500 text-white px-8 rounded-2xl transition-all shadow-xl shadow-emerald-900/30 active:scale-95 group"
                    title="Export Manifest Package"
                  >
                    <svg className="w-8 h-8 group-hover:scale-110 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
