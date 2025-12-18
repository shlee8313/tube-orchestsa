
import React, { useState } from 'react';
import { ChannelType, ChannelConfig } from '../types';

interface ChannelSelectorProps {
  currentChannelId: string;
  onSelect: (config: ChannelConfig) => void;
}

const PRESET_CHANNELS: ChannelConfig[] = [
  {
    id: 'economy-01',
    name: 'Economy Daily',
    type: 'economy',
    personaPrompt: 'Professional, data-driven economist with a focus on macro trends and simple explanations.',
    voiceId: 'eleven_joe_01',
    manimStylePreset: 'dark_academic_gold'
  },
  {
    id: 'mystery-01',
    name: 'Mystery Archive',
    type: 'mystery',
    personaPrompt: 'Suspenseful storyteller, focused on eerie atmosphere and slow-burn reveals.',
    voiceId: 'eleven_ghost_01',
    manimStylePreset: 'noir_crimson_glow'
  },
  {
    id: 'math-01',
    name: 'Math Insight',
    type: 'math',
    personaPrompt: 'Clear, enthusiastic math educator, uses visual analogies for complex calculus.',
    voiceId: 'eleven_sage_01',
    manimStylePreset: 'blueprint_cyan'
  }
];

export const ChannelSelector: React.FC<ChannelSelectorProps> = ({ currentChannelId, onSelect }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [channels, setChannels] = useState<ChannelConfig[]>(PRESET_CHANNELS);
  const [newChannel, setNewChannel] = useState<Partial<ChannelConfig>>({ type: 'custom' });

  const handleAddCustom = () => {
    if (newChannel.name && newChannel.personaPrompt) {
      const config: ChannelConfig = {
        id: crypto.randomUUID(),
        name: newChannel.name,
        type: (newChannel.type as ChannelType) || 'custom',
        personaPrompt: newChannel.personaPrompt,
        voiceId: 'default_voice',
        manimStylePreset: 'standard_white'
      };
      setChannels([...channels, config]);
      setIsAdding(false);
      onSelect(config);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Select Engine Persona</h2>
        <button 
          onClick={() => setIsAdding(true)}
          className="text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1"
        >
          <span>+</span> NEW_CUSTOM_CHANNEL
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {channels.map((config) => (
          <button
            key={config.id}
            onClick={() => onSelect(config)}
            className={`relative p-5 rounded-xl border transition-all text-left overflow-hidden group ${
              currentChannelId === config.id 
                ? 'bg-cyan-500/10 border-cyan-500/50 shadow-[0_0_20px_rgba(6,182,212,0.15)]' 
                : 'bg-slate-900 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div className={`absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity`}>
               <div className="w-12 h-12 rounded-full bg-white"></div>
            </div>
            <div className="relative z-10">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                {config.type}
              </span>
              <h3 className={`font-bold text-lg mb-2 ${currentChannelId === config.id ? 'text-cyan-400' : 'text-white'}`}>
                {config.name}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                {config.personaPrompt}
              </p>
            </div>
            {currentChannelId === config.id && (
              <div className="absolute top-4 right-4 w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,1)]"></div>
            )}
          </button>
        ))}
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[60] flex items-center justify-center p-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-8 space-y-6">
              <div>
                <h3 className="text-2xl font-bold text-white mb-1">Create Custom Persona</h3>
                <p className="text-sm text-slate-400">Define how the AI Brain scripts and visualizes your content.</p>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Channel Identifier</label>
                  <input 
                    placeholder="e.g., Quantum Physics Explained"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none"
                    onChange={e => setNewChannel({...newChannel, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">System Persona Prompt</label>
                  <textarea 
                    rows={4}
                    placeholder="Describe the narrator's tone, style, and educational approach..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-cyan-500 outline-none resize-none"
                    onChange={e => setNewChannel({...newChannel, personaPrompt: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={handleAddCustom}
                  className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg"
                >
                  Deploy Persona
                </button>
                <button 
                  onClick={() => setIsAdding(false)}
                  className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-4 rounded-xl transition-all"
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
