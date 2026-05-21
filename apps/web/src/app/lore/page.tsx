'use client';

import { useState } from 'react';
import { BookOpen, Search, Sparkles, Home, Library, Settings, Heart, RotateCcw, Shuffle, Trash2, Edit3, Compass, Info } from 'lucide-react';
import { usePlayerStore } from '@/store/usePlayerStore';
import Link from 'next/link';

interface SlangTerm {
  term: string;
  translation: string;
  definition: string;
  example: string;
  auraImpact: string;
  auraClass: string;
  icon: React.ReactNode;
  gradient: string;
}

export default function LorePage() {
  const [search, setSearch] = useState('');
  const isBrainrotMode = usePlayerStore((state) => state.isBrainrotMode);

  const terms: SlangTerm[] = [
    {
      term: 'Sigma Lair',
      translation: 'Home Page',
      definition: 'The home base and command center of your music player. Where you plan your daily aesthetic routines, preview new bangers, and check your status.',
      example: '“Heading back to the Sigma Lair to get my mind right with some heavy synthesizers.”',
      auraImpact: '+100 Aura Points',
      auraClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-sm shadow-emerald-500/10',
      icon: <Home className="w-5 h-5" />,
      gradient: 'from-emerald-950/40 via-zinc-900/50 to-zinc-950/80 border-emerald-500/20 hover:border-emerald-500/50 hover:shadow-emerald-500/10'
    },
    {
      term: 'Seek Rizz',
      translation: 'Search Page',
      definition: 'The cosmic scanning terminal. Scans the planetary database for tracks that contain pure auditory rizz to help you attract the highest attention.',
      example: '“Use Seek Rizz to find that one high-frequency track that was playing in Ohio.”',
      auraImpact: '+200 Aura Points',
      auraClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 shadow-sm shadow-cyan-500/10',
      icon: <Search className="w-5 h-5" />,
      gradient: 'from-cyan-950/40 via-zinc-900/50 to-zinc-950/80 border-cyan-500/20 hover:border-cyan-500/50 hover:shadow-cyan-500/10'
    },
    {
      term: 'Aura Vault',
      translation: 'Your Library',
      definition: 'The private vault of your collected auditory assets. Protected by absolute encryption to keep your curated collection secure.',
      example: '“My Aura Vault is stocked with enough synthwave to power a small nation.”',
      auraImpact: '+500 Aura Points',
      auraClass: 'bg-purple-500/10 text-purple-400 border-purple-500/30 shadow-sm shadow-purple-500/10',
      icon: <Library className="w-5 h-5" />,
      gradient: 'from-purple-950/40 via-zinc-900/50 to-zinc-950/80 border-purple-500/20 hover:border-purple-500/50 hover:shadow-purple-500/10'
    },
    {
      term: 'Looksmaxxing',
      translation: 'Settings / Customization',
      definition: 'The process of fine-tuning your visual audio player and parameters to maximize visual appeal and clean aesthetics.',
      example: '“I spent 30 minutes looksmaxxing my audio routing and theme settings.”',
      auraImpact: '+150 Aura Points',
      auraClass: 'bg-teal-500/10 text-teal-400 border-teal-500/30 shadow-sm shadow-teal-500/10',
      icon: <Settings className="w-5 h-5" />,
      gradient: 'from-teal-950/40 via-zinc-900/50 to-zinc-950/80 border-teal-500/20 hover:border-teal-500/50 hover:shadow-teal-500/10'
    },
    {
      term: 'Mew Mode',
      translation: 'Repeat Mode',
      definition: 'Silently locking into a single high-frequency banger. Talking is forbidden; you are focused purely on the aesthetic audio grind.',
      example: '“Mew Mode active. Please do not disturb me while I repeat this 8-hour remix.”',
      auraImpact: '+400 Aura Points',
      auraClass: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30 shadow-sm shadow-indigo-500/10',
      icon: <RotateCcw className="w-5 h-5" />,
      gradient: 'from-indigo-950/40 via-zinc-900/50 to-zinc-950/80 border-indigo-500/20 hover:border-indigo-500/50 hover:shadow-indigo-500/10'
    },
    {
      term: 'Ohio Mode',
      translation: 'Shuffle Mode',
      definition: 'Entering a wild, highly volatile state where the queue is completely randomized. You have no idea what chaotic soundwaves are coming next.',
      example: '“Don’t let him touch the queue, he turned on Ohio Mode and now it is playing elevator jazz.”',
      auraImpact: '±50 Aura (Chaotic)',
      auraClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-sm shadow-amber-500/10',
      icon: <Shuffle className="w-5 h-5" />,
      gradient: 'from-amber-950/40 via-zinc-900/50 to-zinc-950/80 border-amber-500/20 hover:border-amber-500/50 hover:shadow-amber-500/10'
    },
    {
      term: 'Gyatt Bangers',
      translation: 'Liked Songs',
      definition: 'The elite selection of high-vibe tracks that hit your brain perfectly. Instantly saved to your heart library with maximum aura weight.',
      example: '“My Gyatt Bangers playlist is full of absolute masterpieces.”',
      auraImpact: '+1000 Aura 🔥',
      auraClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30 shadow-sm shadow-rose-500/10',
      icon: <Heart className="w-5 h-5" />,
      gradient: 'from-rose-950/40 via-zinc-900/50 to-zinc-950/80 border-rose-500/20 hover:border-rose-500/50 hover:shadow-rose-500/10'
    },
    {
      term: 'Banish',
      translation: 'Remove from Lineup',
      definition: 'Exiling a low-aura track that failed the vibe check immediately from your queue. Sent straight to the nether regions.',
      example: '“This track is killing my momentum. Banish it immediately.”',
      auraImpact: '+50 Aura Saved',
      auraClass: 'bg-red-500/10 text-red-400 border-red-500/30 shadow-sm shadow-red-500/10',
      icon: <Trash2 className="w-5 h-5" />,
      gradient: 'from-red-950/40 via-zinc-900/50 to-zinc-950/80 border-red-500/20 hover:border-red-500/50 hover:shadow-red-500/10'
    },
    {
      term: 'Pure Hits',
      translation: 'All Media Filter',
      definition: 'Filters out noise and displays the pure high-aura bangers currently synced from the digital cloud.',
      example: '“Turn on the Pure Hits filter to verify we only have high-level vibe logs.”',
      auraImpact: '+300 Aura Points',
      auraClass: 'bg-blue-500/10 text-blue-400 border-blue-500/30 shadow-sm shadow-blue-500/10',
      icon: <Compass className="w-5 h-5" />,
      gradient: 'from-blue-950/40 via-zinc-900/50 to-zinc-950/80 border-blue-500/20 hover:border-emerald-500/50 hover:shadow-blue-500/10'
    },
    {
      term: 'Yeet All',
      translation: 'Clear Queue',
      definition: 'Instantly vaporizing the entire upcoming lineup to clean your palate and begin cooking a completely fresh sonic mix.',
      example: '“The vibe is outdated. Yeet All and let’s start again.”',
      auraImpact: '+100 Aura Purified',
      auraClass: 'bg-orange-500/10 text-orange-400 border-orange-500/30 shadow-sm shadow-orange-500/10',
      icon: <Trash2 className="w-5 h-5" />,
      gradient: 'from-orange-950/40 via-zinc-900/50 to-zinc-950/80 border-orange-500/20 hover:border-orange-500/50 hover:shadow-orange-500/10'
    },
    {
      term: 'Rizz Context',
      translation: 'Playlist Lore / Desc',
      definition: 'The legend, background description, and situational context behind why a specific custom audio mix was forged.',
      example: '“Add some Rizz Context to this mix so they know it is meant for midnight cruising.”',
      auraImpact: '+250 Aura Points',
      auraClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-sm shadow-emerald-500/10',
      icon: <Edit3 className="w-5 h-5" />,
      gradient: 'from-emerald-950/40 via-zinc-900/50 to-zinc-950/80 border-emerald-500/20 hover:border-emerald-500/50 hover:shadow-emerald-500/10'
    }
  ];

  const filteredTerms = terms.filter(t => 
    t.term.toLowerCase().includes(search.toLowerCase()) ||
    t.translation.toLowerCase().includes(search.toLowerCase()) ||
    t.definition.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col space-y-8 animate-fadeIn max-w-6xl mx-auto pb-12">
      {/* Conditional Warning Banner */}
      {!isBrainrotMode && (
        <div className="relative rounded-2xl bg-gradient-to-r from-amber-500/10 via-zinc-950 to-amber-500/5 p-6 border border-amber-500/20 shadow-2xl overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl" />
          <div className="flex flex-col sm:flex-row items-center gap-4 relative z-10">
            <div className="p-3 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse">
              <Sparkles className="w-6 h-6 animate-spin-slow" />
            </div>
            <div className="space-y-1 flex-1 text-center sm:text-left">
              <h3 className="font-bold text-white text-base">Brainrot Mode is Disabled</h3>
              <p className="text-zinc-400 text-sm max-w-2xl leading-relaxed">
                You are currently navigating with standard music player terms. To reactivate the cyber-rizz themes, head over to settings and turn on slang mode!
              </p>
            </div>
            <Link
              href="/settings"
              className="bg-amber-500 hover:bg-amber-600 text-black font-extrabold px-6 py-2 rounded-full text-sm transition shadow-lg shadow-amber-500/10 shrink-0 cursor-pointer hover:scale-105 active:scale-95"
            >
              Go to Settings
            </Link>
          </div>
        </div>
      )}

      {/* Hero Header */}
      <div className="relative rounded-2xl bg-gradient-to-r from-emerald-950/30 via-zinc-950 to-cyan-950/30 p-8 border border-zinc-800/80 overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight flex items-center gap-3">
              <BookOpen className="text-emerald-400 w-9 h-9" />
              <span className="text-white">
                The Sigma Dictionary
              </span>
            </h1>
            <p className="text-zinc-400 text-sm sm:text-base max-w-xl leading-relaxed">
              Unlock the secrets of high-aura audio culture. Decode the vocabulary used throughout the Rizzify network and learn how to upgrade your listener rating.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 px-4 py-2.5 rounded-lg text-sm font-semibold h-fit self-start md:self-center shadow-md shadow-emerald-500/5">
            <Sparkles className="w-4 h-4 text-emerald-400 animate-spin-slow" />
            <span>Curated by the Council of Aura</span>
          </div>
        </div>
      </div>

      {/* Floating Glowing Search Bar */}
      <div className="relative max-w-md w-full mx-auto">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 rounded-full blur-md opacity-70" />
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search slang translation databases..."
            className="w-full bg-zinc-900/90 text-white rounded-full py-3.5 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/40 transition border border-zinc-800 text-sm shadow-xl"
          />
        </div>
      </div>

      {/* Grid of Slang Cards */}
      {filteredTerms.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTerms.map((t) => (
            <div
              key={t.term}
              className={`group flex flex-col justify-between rounded-xl bg-gradient-to-br ${t.gradient} border p-6 shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-default`}
            >
              <div className="space-y-4">
                {/* Card Title & Icon */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-emerald-400 group-hover:text-cyan-400 transition-colors">
                      {t.icon}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-white text-lg tracking-wide group-hover:text-emerald-300 transition-colors">
                        {t.term}
                      </h3>
                      <span className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">
                        aka {t.translation}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Definition */}
                <p className="text-zinc-400 text-sm leading-relaxed">
                  {t.definition}
                </p>

                {/* Example Quote */}
                <div className="p-3 rounded-lg bg-zinc-950/70 border border-zinc-900 text-xs italic text-zinc-500 leading-relaxed relative overflow-hidden">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-emerald-500/30 to-cyan-500/30" />
                  {t.example}
                </div>
              </div>

              {/* Aura Impact Banner */}
              <div className="mt-5 pt-4 border-t border-zinc-900 flex justify-between items-center text-xs">
                <span className="text-zinc-500 font-semibold tracking-wide uppercase flex items-center gap-1">
                  <Info className="w-3.5 h-3.5 text-zinc-600" />
                  Rating Impact:
                </span>
                <span className={`px-3 py-1 rounded-full font-extrabold text-[10px] tracking-wide uppercase border ${t.auraClass}`}>
                  {t.auraImpact}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-12 text-center rounded-xl bg-zinc-900/20 border border-zinc-900 border-dashed">
          <BookOpen className="w-12 h-12 text-zinc-600 mb-3 animate-pulse" />
          <p className="font-bold text-zinc-400 text-lg">Translation Database Offline 💀</p>
          <p className="text-sm text-zinc-600 mt-1 max-w-sm">No definition matches "{search}". The intergalactic Council of Aura has not classified this word yet.</p>
        </div>
      )}
    </div>
  );
}
