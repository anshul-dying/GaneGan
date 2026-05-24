'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';

interface StepGenresProps {
  meta: any;
  selectedGenres: string[];
  selectedMoods: string[];
  toggleGenre: (id: string) => void;
  toggleMood: (id: string) => void;
}

export const StepGenres: React.FC<StepGenresProps> = ({
  meta,
  selectedGenres,
  selectedMoods,
  toggleGenre,
  toggleMood
}) => {
  return (
    <div className="space-y-8">
      {/* Active selections bar */}
      {(selectedGenres.length > 0 || selectedMoods.length > 0) && (
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4.5 flex flex-wrap items-center gap-2 shadow-sm">
          <span className="text-xs uppercase font-extrabold text-zinc-400 tracking-wider mr-2">Preferences Added:</span>
          {selectedGenres.map(g => (
            <span key={g} className="text-xs font-black bg-emerald-500/10 border border-emerald-500/30 text-emerald-450 px-3.5 py-1 rounded-full flex items-center gap-1.5 shadow">
              <span>{(meta?.genres || []).find((x: any) => x.id === g)?.name}</span>
              <button onClick={() => toggleGenre(g)} className="hover:text-white cursor-pointer ml-1 text-sm leading-none font-bold">×</button>
            </span>
          ))}
          {selectedMoods.map(m => (
            <span key={m} className="text-xs font-black bg-emerald-500/10 border border-emerald-500/30 text-emerald-450 px-3.5 py-1 rounded-full flex items-center gap-1.5 shadow">
              <span>{(meta?.moods || []).find((x: any) => x.id === m)?.name}</span>
              <button onClick={() => toggleMood(m)} className="hover:text-white cursor-pointer ml-1 text-sm leading-none font-bold">×</button>
            </span>
          ))}
        </div>
      )}

      {/* Genres */}
      <div className="space-y-4">
        <h2 className="text-xs uppercase font-extrabold tracking-widest text-zinc-400 flex items-center gap-3 select-none">
          <span>Sounds & Genres</span>
          <div className="flex-1 h-[1px] bg-zinc-800" />
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {(meta?.genres || []).map((g: any) => {
            const isSelected = selectedGenres.includes(g.id);
            return (
              <motion.div
                key={g.id}
                onClick={() => toggleGenre(g.id)}
                className={`relative overflow-hidden cursor-pointer aspect-[16/11] rounded-2xl flex flex-col justify-between p-5 border transition-all duration-200 ${
                  isSelected
                    ? 'border-emerald-500 bg-[#121214] shadow-md shadow-emerald-500/5'
                    : 'border-zinc-800 hover:bg-zinc-900/60 hover:border-zinc-700 bg-zinc-900/30'
                }`}
                whileHover={{ scale: 1.02 }}
              >
                <div className={`absolute top-0 right-0 -mr-6 -mt-6 w-16 h-16 bg-gradient-to-br ${g.gradient} rounded-full blur-[18px] opacity-25 group-hover:opacity-40 transition-opacity duration-300`} />
                
                <div className="flex justify-between items-start z-10">
                  <span className="text-[9px] uppercase font-extrabold text-zinc-450 tracking-wider">GENRE</span>
                  {isSelected && <Heart className="w-4 h-4 text-emerald-400 fill-emerald-400" />}
                </div>

                <span className="font-extrabold text-base text-white z-10 mt-auto">{g.name}</span>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Moods */}
      <div className="space-y-4">
        <h2 className="text-xs uppercase font-extrabold tracking-widest text-zinc-400 flex items-center gap-3 select-none">
          <span>Situational Vibes</span>
          <div className="flex-1 h-[1px] bg-zinc-800" />
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {(meta?.moods || []).map((m: any) => {
            const isSelected = selectedMoods.includes(m.id);
            return (
              <motion.div
                key={m.id}
                onClick={() => toggleMood(m.id)}
                className={`relative overflow-hidden cursor-pointer p-4 border rounded-2xl flex items-center gap-3 transition-all duration-200 ${
                  isSelected
                    ? 'border-emerald-500 bg-[#121214] shadow-md shadow-emerald-500/5'
                    : 'border-zinc-800 hover:bg-zinc-900/65 hover:border-zinc-700 bg-zinc-900/40'
                }`}
                whileHover={{ scale: 1.02 }}
              >
                <div className={`w-3.5 h-3.5 rounded-full border-2 transition-colors ${
                  isSelected ? 'bg-emerald-500 border-emerald-400 shadow-md shadow-emerald-500' : 'bg-zinc-700 border-zinc-650'
                }`} />
                <span className="font-bold text-sm text-zinc-200 group-hover:text-white">{m.name}</span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
