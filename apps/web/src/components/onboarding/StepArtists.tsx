'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Search, Check, Compass, Users, Globe, Loader2 } from 'lucide-react';

interface StepArtistsProps {
  processedArtists: any[];
  selectedArtists: string[];
  artistSearch: string;
  setArtistSearch: (val: string) => void;
  activeArtistCategory: string;
  setActiveArtistCategory: (val: string) => void;
  toggleArtist: (name: string, mbid?: string) => void;
  globalArtists?: any[];
  isSearchingGlobal?: boolean;
}

export const StepArtists: React.FC<StepArtistsProps> = ({
  processedArtists,
  selectedArtists,
  artistSearch,
  setArtistSearch,
  activeArtistCategory,
  setActiveArtistCategory,
  toggleArtist,
  globalArtists = [],
  isSearchingGlobal = false
}) => {
  const showGlobalSearch = artistSearch.trim().length > 0;

  return (
    <div className="space-y-8">
      {/* Search and Category Filter Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-zinc-900">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search top artists..."
            value={artistSearch}
            onChange={(e) => setArtistSearch(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700/80 rounded-xl pl-12 pr-4 py-2.5 text-xs focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/25 transition-all text-white placeholder:text-zinc-500 font-semibold"
          />
        </div>

        {!artistSearch && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar max-w-full">
            {['Trending', 'Legends', 'New Gen', 'For You'].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveArtistCategory(cat)}
                className={`text-xs font-bold px-4 py-2.5 rounded-full border transition cursor-pointer whitespace-nowrap ${
                  activeArtistCategory === cat
                    ? 'bg-zinc-100 text-black border-zinc-100 shadow-sm'
                    : 'bg-zinc-900/60 text-zinc-300 border-zinc-800 hover:text-white hover:border-zinc-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Info Tip */}
      <div className="text-zinc-200 text-xs sm:text-sm flex items-center gap-2.5 bg-emerald-500/5 border border-emerald-500/10 px-4.5 py-3 rounded-2xl shadow-sm">
        <Compass className="w-5 h-5 text-emerald-500 animate-spin" style={{ animationDuration: '8s' }} />
        <span className="font-semibold leading-relaxed">Select artist seeds below to tailor your daily capsule mix. Pick as many as you want!</span>
      </div>

      {/* Section 1: Curated/Local Artists */}
      <div className="space-y-4">
        {showGlobalSearch && processedArtists.length > 0 && (
          <h3 className="text-xs uppercase tracking-wider font-extrabold text-zinc-400 mb-2">Curated Seeds Matches</h3>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {processedArtists.map((artist) => {
            const isSelected = selectedArtists.includes(artist.name);
            return (
              <motion.div
                key={`local-${artist.name}`}
                onClick={() => toggleArtist(artist.name, artist.mbid)}
                className={`group relative flex flex-col items-center justify-center p-5 rounded-2xl cursor-pointer transition-all duration-300 ${
                  isSelected 
                    ? 'bg-[#121214] border border-emerald-500 shadow-md shadow-emerald-500/5' 
                    : 'bg-zinc-900/30 border border-zinc-800 hover:bg-zinc-900/60 hover:border-zinc-750'
                }`}
                whileHover={{ scale: 1.03 }}
              >
                <div className="relative w-20 h-20 sm:w-22 sm:h-22 rounded-full overflow-hidden mb-3 border-2 border-zinc-800 group-hover:border-zinc-700 transition-colors duration-350 shadow-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={artist.avatar} 
                    alt={artist.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500" 
                  />
                  {isSelected && (
                    <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center backdrop-blur-[1px]">
                      <Check className="w-8 h-8 text-white stroke-[4.5px] drop-shadow" />
                    </div>
                  )}
                </div>

                <span className="font-extrabold text-xs sm:text-sm text-center text-white line-clamp-1 group-hover:text-emerald-400 transition duration-205">
                  {artist.name}
                </span>
                
                <div className="mt-2 flex items-center gap-1.5">
                  <span className="text-[9px] uppercase tracking-wider text-zinc-300 font-extrabold px-1.5 py-0.5 bg-zinc-850 rounded">
                    {artist.category}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Section 2: Global Search Results (MusicBrainz) */}
      {showGlobalSearch && (
        <div className="space-y-4 pt-4 border-t border-zinc-900">
          <div className="flex items-center gap-2 mb-2">
            <Globe className="w-4 h-4 text-purple-400" />
            <h3 className="text-xs uppercase tracking-wider font-extrabold text-zinc-400">Global Search Results (MusicBrainz)</h3>
            {isSearchingGlobal && (
              <Loader2 className="w-3.5 h-3.5 text-zinc-400 animate-spin" />
            )}
          </div>

          {isSearchingGlobal && globalArtists.length === 0 && (
            <div className="flex items-center gap-2 py-4 text-xs font-bold text-zinc-400 italic">
              <Loader2 className="w-4 h-4 animate-spin text-purple-400" /> Connecting to MusicBrainz catalog...
            </div>
          )}

          {!isSearchingGlobal && globalArtists.length === 0 && processedArtists.length === 0 && (
            <p className="text-xs font-semibold text-zinc-500 italic py-2">No matching global creators found on MusicBrainz.</p>
          )}

          {globalArtists.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {globalArtists.map((artist) => {
                const isSelected = selectedArtists.includes(artist.name);
                return (
                  <motion.div
                    key={`global-${artist.mbid}`}
                    onClick={() => toggleArtist(artist.name, artist.mbid)}
                    className={`group relative flex flex-col items-center justify-center p-5 rounded-2xl cursor-pointer transition-all duration-300 ${
                      isSelected 
                        ? 'bg-[#121214] border border-purple-500 shadow-md shadow-purple-500/5' 
                        : 'bg-zinc-900/30 border border-zinc-800 hover:bg-zinc-900/60 hover:border-zinc-750'
                    }`}
                    whileHover={{ scale: 1.03 }}
                  >
                    <div className="relative w-20 h-20 sm:w-22 sm:h-22 rounded-full overflow-hidden mb-3 border-2 border-zinc-800 group-hover:border-zinc-700 transition-colors duration-350 shadow-sm bg-purple-950/20">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={artist.avatar} 
                        alt={artist.name} 
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-80 group-hover:opacity-100" 
                      />
                      {isSelected && (
                        <div className="absolute inset-0 bg-purple-500/20 flex items-center justify-center backdrop-blur-[1px]">
                          <Check className="w-8 h-8 text-white stroke-[4.5px] drop-shadow" />
                        </div>
                      )}
                    </div>

                    <span className="font-extrabold text-xs sm:text-sm text-center text-white line-clamp-1 group-hover:text-purple-400 transition duration-205">
                      {artist.name}
                    </span>
                    
                    <div className="mt-2 flex flex-col items-center gap-1">
                      <span className="text-[9px] uppercase tracking-wider text-purple-400 font-extrabold px-1.5 py-0.5 bg-purple-950/30 rounded border border-purple-900/30">
                        {artist.category}
                      </span>
                      {artist.disambiguation && (
                        <span className="text-[8px] text-zinc-500 line-clamp-1 text-center font-medium max-w-[120px] mt-0.5">
                          {artist.disambiguation}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!showGlobalSearch && processedArtists.length === 0 && (
        <div className="text-center py-14 bg-zinc-900/20 border border-zinc-800 rounded-2xl">
          <Users className="w-10 h-10 text-zinc-550 mx-auto mb-2" />
          <p className="text-sm font-bold text-zinc-300">No matching artists found in this category.</p>
        </div>
      )}
    </div>
  );
};
