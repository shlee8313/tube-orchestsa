
import React, { useEffect, useState, useRef } from 'react';

interface TerminalProps {
  isReady: boolean;
}

const ACKNOWLEDGMENT = [
  "> SYSTEM_INITIALIZATION: NEXT-GEN VIDEO AUTOMATION PROJECT",
  "> STATUS: Lead Architect ONLINE",
  ">",
  "> [PHASE 1] DATA MODELING: SUCCESS",
  "> [PHASE 2] AI BRAIN: SUCCESS",
  "> [PHASE 3] STATEFUL PIPELINE: SUCCESS",
  "> [PHASE 4] MONITORING & UI: SUCCESS",
  "> [PHASE 5] EXPORT PACKAGING: SUCCESS",
  "  - Manifest Generator: IMPLEMENTED (n8n/CLI Compatible)",
  "  - FFmpeg Scripting: IMPLEMENTED (Local Assembly Logic)",
  "  - Project Exporter: IMPLEMENTED (JSON/Blob Download)",
  ">",
  "> [NOTICE] ALL PROTOCOLS FULLY OPERATIONAL",
  "> [NOTICE] CORE_BRAIN_SYNC: SYNCHRONIZED",
  "> [NOTICE] OUTPUT_PIPELINE: HOT_STANDBY",
  ">",
  "> MISSION COMPLETE. SYSTEM IS READY FOR PRODUCTION LOAD.",
  "> STANDBY_MODE_ACTIVE"
];

export const Terminal: React.FC<TerminalProps> = ({ isReady }) => {
  const [lines, setLines] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isReady) {
      setLines([]);
      return;
    }

    let i = 0;
    const interval = setInterval(() => {
      if (i < ACKNOWLEDGMENT.length) {
        const nextLine = ACKNOWLEDGMENT[i];
        if (typeof nextLine === 'string') {
          setLines(prev => [...prev, nextLine]);
        }
        i++;
      } else {
        clearInterval(interval);
      }
    }, 60);

    return () => clearInterval(interval);
  }, [isReady]);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [lines]);

  return (
    <div className="h-full bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col font-mono text-xs shadow-inner shadow-black">
      <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
           <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/50"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50"></div>
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/50"></div>
          </div>
          <span className="text-slate-500 text-[10px] uppercase font-bold ml-2">Lead_Architect_Shell</span>
        </div>
        <span className="text-[9px] text-slate-700">PID: 7777</span>
      </div>
      <div 
        ref={containerRef}
        className="flex-1 p-4 overflow-y-auto space-y-1 scroll-smooth"
      >
        {lines.map((line, idx) => (
          <div 
            key={idx} 
            className={`${
              line && line.startsWith('>') ? 'text-cyan-400' : 
              line && line.includes('SUCCESS') ? 'text-emerald-400' :
              line && line.includes('COMPLETE') ? 'text-white font-bold bg-cyan-900/30 px-1' :
              'text-slate-500'
            } leading-relaxed transition-all duration-300`}
          >
            {line}
          </div>
        ))}
        {isReady && lines.length === ACKNOWLEDGMENT.length && (
          <div className="inline-block w-2 h-4 bg-cyan-400 animate-pulse align-middle ml-1 shadow-[0_0_10px_rgba(6,182,212,0.8)]"></div>
        )}
      </div>
    </div>
  );
};
