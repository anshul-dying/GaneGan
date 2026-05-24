'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Search, Check, HelpCircle, X } from 'lucide-react';

interface StepLanguagesProps {
  filteredLanguages: any[];
  selectedLangs: string[];
  langSearch: string;
  setLangSearch: (val: string) => void;
  toggleLanguage: (id: string) => void;
  cardVariants: any;
}

export const StepLanguages: React.FC<StepLanguagesProps> = ({
  filteredLanguages,
  selectedLangs,
  langSearch,
  setLangSearch,
  toggleLanguage,
  cardVariants
}) => {
  return (
    <div className="space-y-8">
      {/* Dialect Search Bar */}
      <div className="relative w-full max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
        <input
          type="text"
          placeholder="Search music languages (e.g., Hindi, English, Spanish)..."
          value={langSearch}
          onChange={(e) => setLangSearch(e.target.value)}
          className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/25 transition-all text-white placeholder:text-zinc-500 font-semibold"
        />
        {langSearch && (
          <button 
            onClick={() => setLangSearch('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {['Popular', 'Regional', 'Global'].map((category) => {
        const filteredInCat = filteredLanguages.filter((l: any) => l.category === category);
        if (filteredInCat.length === 0) return null;

        return (
          <div key={category} className="space-y-4">
            <h2 className="text-xs uppercase font-extrabold tracking-widest text-zinc-400 flex items-center gap-3 select-none">
              <span>{category} Music</span>
              <div className="flex-1 h-[1px] bg-zinc-800" />
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredInCat.map((lang: any) => {
                const isSelected = selectedLangs.includes(lang.id);
                return (
                  <motion.div
                    key={lang.id}
                    variants={cardVariants}
                    whileHover="hover"
                    onClick={() => toggleLanguage(lang.id)}
                    className={`relative overflow-hidden cursor-pointer aspect-[16/11] rounded-2xl flex flex-col justify-between p-5 border transition-all duration-200 ${
                      isSelected
                        ? 'bg-[#121214] border-emerald-500 shadow-md shadow-emerald-500/5'
                        : 'bg-zinc-900/50 border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className={`w-2.5 h-2.5 rounded-full transition-colors duration-200 ${
                        isSelected ? 'bg-emerald-500 shadow shadow-emerald-500' : 'bg-zinc-700'
                      }`} />
                      {isSelected && (
                        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-full p-0.5 scale-90">
                          <Check className="w-3.5 h-3.5 stroke-[3px]" />
                        </div>
                      )}
                    </div>

                    <div className="mt-6">
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-zinc-400">{lang.name}</span>
                      <p className="text-lg font-black text-white mt-0.5">{lang.native}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );
      })}

      {filteredLanguages.length === 0 && (
        <div className="text-center py-14 bg-zinc-900/20 border border-zinc-800 rounded-2xl">
          <HelpCircle className="w-10 h-10 text-zinc-500 mx-auto mb-2 animate-bounce" />
          <p className="text-sm font-bold text-zinc-300">No matching languages found in our database.</p>
        </div>
      )}
    </div>
  );
};
