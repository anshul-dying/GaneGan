'use client';

import React from 'react';
import { Check, Volume2, Sliders } from 'lucide-react';

const LISTENING_FORMATS = [
  { id: 'songs', name: 'Individual Tracks', desc: 'Love curated playlists and singles' },
  { id: 'albums', name: 'Full Albums', desc: 'Listen cover-to-cover' },
  { id: 'artists', name: 'Artist Profiles', desc: 'Deep dive into creators' },
  { id: 'playlists', name: 'Curated Playlists', desc: 'Vibe-based radio and mixes' }
];

const PREFERRED_DECADES = [
  { id: '80s', label: '80s Classics' },
  { id: '90s', label: '90s Hits' },
  { id: '2000s', label: 'Y2K Era' },
  { id: '2010s', label: 'Streaming Gold' },
  { id: '2020s', label: 'Modern Gen' }
];

interface StepTunerProps {
  selectedFormats: string[];
  toggleFormat: (id: string) => void;
  selectedDecades: string[];
  toggleDecade: (id: string) => void;
  discoveryLevel: number;
  setDiscoveryLevel: (val: number) => void;
  allowExplicit: boolean;
  setAllowExplicit: (val: boolean) => void;
  audioQuality: string;
  setAudioQuality: (val: string) => void;
}

export const StepTuner: React.FC<StepTunerProps> = ({
  selectedFormats,
  toggleFormat,
  selectedDecades,
  toggleDecade,
  discoveryLevel,
  setDiscoveryLevel,
  allowExplicit,
  setAllowExplicit,
  audioQuality,
  setAudioQuality
}) => {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Formats & Decades */}
        <div className="space-y-6">
          <div className="space-y-3.5">
            <h3 className="text-xs uppercase font-extrabold tracking-widest text-zinc-400 select-none">Preferred Audio Layout</h3>
            <div className="grid grid-cols-2 gap-3.5">
              {LISTENING_FORMATS.map((f) => {
                const isSelected = selectedFormats.includes(f.id);
                return (
                  <div
                    key={f.id}
                    onClick={() => toggleFormat(f.id)}
                    className={`p-4 border rounded-2xl cursor-pointer transition duration-200 text-left select-none ${
                      isSelected
                        ? 'border-emerald-500 bg-[#121214] shadow-md shadow-emerald-500/5'
                        : 'border-zinc-800 bg-zinc-900/30 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-extrabold text-xs text-zinc-100">{f.name}</span>
                      <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isSelected ? 'border-emerald-455 bg-emerald-500' : 'border-zinc-700 bg-transparent'
                      }`}>
                        {isSelected && <Check className="w-2.5 h-2.5 text-black stroke-[3.5px]" />}
                      </div>
                    </div>
                    <span className="text-[10px] text-zinc-400 font-medium line-clamp-1 leading-relaxed">{f.desc}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-3.5">
            <h3 className="text-xs uppercase font-extrabold tracking-widest text-zinc-400 select-none">Target Eras</h3>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {PREFERRED_DECADES.map((d) => {
                const isSelected = selectedDecades.includes(d.id);
                return (
                  <div
                    key={d.id}
                    onClick={() => toggleDecade(d.id)}
                    className={`py-3 px-2 border rounded-xl text-center cursor-pointer transition duration-200 select-none ${
                      isSelected
                        ? 'border-emerald-500 bg-[#121214] text-white shadow shadow-emerald-500/5'
                        : 'border-zinc-800 bg-zinc-900/30 hover:border-zinc-700 text-zinc-300'
                    }`}
                  >
                    <span className="font-extrabold text-xs block">{d.id}</span>
                    <span className="text-[9px] text-emerald-400 font-bold block mt-0.5">{d.label.split(' ')[0]}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Settings Tier & Quality */}
        <div className="space-y-6">
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-3xl p-6 space-y-4.5">
            <div className="flex justify-between items-center select-none">
              <h3 className="text-xs uppercase font-extrabold tracking-widest text-zinc-400">Discovery Tone</h3>
              <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-sm">
                {discoveryLevel === 1 ? 'Nostalgic Classic' : discoveryLevel === 2 ? 'Balanced Mix' : 'Adventurous Explorer'}
              </span>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed font-medium min-h-[40px]">
              {discoveryLevel === 1 && 'Prioritizes songs and artists you listen to regularly. Safe, comfortable, and nostalgic.'}
              {discoveryLevel === 2 && 'Smooth balance between your absolute favorites and fresh new songs matching your taste.'}
              {discoveryLevel === 3 && 'Heavily boosts emerging, regional, and niche artists. Perfect for active music lovers.'}
            </p>

            <div className="relative pt-4">
              <input
                type="range"
                min="1"
                max="3"
                value={discoveryLevel}
                onChange={(e) => setDiscoveryLevel(Number(e.target.value))}
                className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] font-black text-emerald-400 mt-3 px-1 tracking-widest select-none">
                <span>FAMILIAR</span>
                <span>BALANCED</span>
                <span>NICHE EXPLORER</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Explicit content switch */}
            <div 
              onClick={() => setAllowExplicit(!allowExplicit)}
              className={`p-5 border rounded-2xl cursor-pointer transition duration-200 flex flex-col justify-between aspect-square text-left select-none ${
                allowExplicit
                  ? 'border-emerald-500 bg-[#121214] shadow shadow-emerald-500/5'
                  : 'border-zinc-800 bg-zinc-900/30 hover:border-zinc-700'
              }`}
            >
              <Volume2 className={`w-6 h-6 transition-colors ${allowExplicit ? 'text-emerald-400' : 'text-zinc-500'}`} />
              <div>
                <span className="font-extrabold text-xs text-zinc-100 block mb-1">Explicit Content</span>
                <span className="text-[10px] text-zinc-400 leading-relaxed font-medium block">
                  {allowExplicit ? 'Explicit tracks unlocked' : 'Clean tracks only'}
                </span>
              </div>
            </div>

            {/* Audio streaming tier */}
            <div className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-5 flex flex-col justify-between aspect-square select-none">
              <Sliders className="w-6 h-6 text-emerald-400" />
              
              <div>
                <span className="font-extrabold text-xs text-zinc-150 block mb-2">Audio Quality Tier</span>
                <div className="flex bg-zinc-950 p-1 rounded-xl border border-zinc-800">
                  {['saver', 'high', 'hifi'].map((tier) => (
                    <button
                      key={tier}
                      onClick={() => setAudioQuality(tier)}
                      className={`flex-1 text-[9px] font-black uppercase py-1.5 rounded-lg cursor-pointer transition ${
                        audioQuality === tier
                          ? 'bg-emerald-500 text-black shadow font-black animate-none'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {tier === 'saver' ? 'Saver' : tier === 'high' ? 'High' : 'Hi-Fi'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
