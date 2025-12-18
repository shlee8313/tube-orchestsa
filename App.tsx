
import React, { useState, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { RoadmapView } from './components/RoadmapView';
import { Terminal } from './components/Terminal';
import { SystemStatus } from './components/SystemStatus';
import { QuotaHeader } from './components/QuotaHeader';
import { ChannelSelector } from './components/ChannelSelector';
import { Dashboard } from './components/Dashboard';
import { ChannelConfig, Project, SheetIdea } from './types';
import { PipelineEngine } from './services/pipeline';
import { downloadProjectPackage } from './utils/exporter';
import { GoogleSheetsManager } from './utils/GoogleSheetsManager';

const App: React.FC = () => {
  const [activeChannel, setActiveChannel] = useState<ChannelConfig | null>(null);
  const [isSystemInitialized, setIsSystemInitialized] = useState(false);
  const [topic, setTopic] = useState("");
  const [userScript, setUserScript] = useState("");
  const [project, setProject] = useState<Project | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  const [pendingIdeas, setPendingIdeas] = useState<SheetIdea[]>([]);
  const [spreadsheetId, setSpreadsheetId] = useState('1xdd30u8VarXqLQfB6KD-q-0w0wKpTc3Aou9vpkD1few');

  const engineRef = useRef<PipelineEngine | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsSystemInitialized(true), 1500);
    engineRef.current = new PipelineEngine((msg) => {
      setLogs(prev => [msg, ...prev].slice(0, 10)); 
    });
    return () => clearTimeout(timer);
  }, []);

  const addLog = (msg: string) => {
    setLogs(prev => [msg, ...prev].slice(0, 15));
  };

  const handleSyncSheets = async () => {
    try {
      addLog(`Connecting to Spreadsheet: ${spreadsheetId.slice(0, 8)}...`);
      const ideas = await GoogleSheetsManager.fetchPendingIdeas(spreadsheetId);
      setPendingIdeas(ideas);
      addLog(`SUCCESS: Found ${ideas.length} pending ideas.`);
    } catch (err: any) {
      console.error("Sync Error:", err);
      addLog(`ERROR: ${err.message}`);
      addLog("Check: Is the sheet PUBLIC? (Anyone with link can view)");
    }
  };

  const handleSelectIdea = async (idea: SheetIdea) => {
    setTopic(idea.topic);
    if (idea.userScript) {
      setUserScript(idea.userScript);
      addLog(`Loaded: ${idea.topic} (Script Included)`);
    } else {
      setUserScript("");
      addLog(`Loaded: ${idea.topic}`);
    }
  };

  const handleInitialize = async (mode: 'topic' | 'script') => {
    if (!activeChannel || !engineRef.current) return;
    const finalTopic = topic || "Untitled Project";
    
    setIsProcessing(true);
    try {
      const newProject = await engineRef.current.initializeProject(
        finalTopic, 
        activeChannel, 
        mode === 'script' ? userScript : undefined
      );
      setProject(newProject);
    } catch (err: any) {
      addLog(`ERROR: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleProcessNext = async () => {
    if (!project || !activeChannel || !engineRef.current) return;
    setIsProcessing(true);
    try {
      const updatedProject = await engineRef.current.processNextChapter(activeChannel);
      setProject({ ...updatedProject });
    } catch (err: any) {
      addLog(`ERROR: ${err.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExport = () => {
    if (!project || !activeChannel) return;
    downloadProjectPackage(project, activeChannel);
    addLog("Project Manifest Exported.");
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans">
      <Sidebar activeChannelId={activeChannel?.id || ''} />

      <main className="flex-1 flex flex-col overflow-hidden relative">
        <QuotaHeader />

        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-slate-900/50 backdrop-blur-md shrink-0 z-30">
          <div className="flex items-center gap-4">
            <div className="w-2.5 h-2.5 rounded-full bg-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.8)] animate-pulse"></div>
            <h1 className="text-xl font-black tracking-tighter text-white uppercase font-mono">
              Engine_Control_Plane <span className="text-slate-600 text-[10px] ml-2 font-bold tracking-[0.2em]">v2.5.5-stable</span>
            </h1>
          </div>
          <SystemStatus />
        </header>

        <div className="flex-1 overflow-y-auto p-8 space-y-12 custom-scrollbar">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <RoadmapView />
            </div>
            <div className="lg:col-span-1 h-full min-h-[400px]">
              <Terminal isReady={isSystemInitialized} />
            </div>
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-[2.5rem] p-8 shadow-inner">
            <ChannelSelector 
              currentChannelId={activeChannel?.id || ''} 
              onSelect={setActiveChannel} 
            />
          </div>

          <Dashboard 
            activeChannel={activeChannel}
            project={project}
            isProcessing={isProcessing}
            topic={topic}
            setTopic={setTopic}
            userScript={userScript}
            setUserScript={setUserScript}
            spreadsheetId={spreadsheetId}
            setSpreadsheetId={setSpreadsheetId}
            onInitialize={handleInitialize}
            onSyncSheets={handleSyncSheets}
            onProcessNext={handleProcessNext}
            onExport={handleExport}
            pendingIdeas={pendingIdeas}
            onSelectIdea={handleSelectIdea}
            logs={logs}
          />
        </div>

        <footer className="h-10 border-t border-slate-800 bg-slate-900/80 backdrop-blur-md px-6 flex items-center justify-between text-[9px] font-black text-slate-600 uppercase tracking-[0.3em] shrink-0 z-30">
          <div className="flex gap-8">
            <div className="flex items-center gap-2">
              <span className="text-slate-700">Environment:</span>
              <span className="text-cyan-500/50">NODE_PRODUCTION_V8</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-slate-700">Graphics:</span>
              <span className="text-cyan-500/50">MANIM_GL_V2.1</span>
            </div>
          </div>
          <div className="flex gap-8 items-center">
            <div className="flex items-center gap-2">
              <span className="text-slate-700">Health:</span>
              <span className="text-emerald-500/70">NOMINAL_OPERATIONAL</span>
            </div>
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/40 animate-ping"></div>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default App;
