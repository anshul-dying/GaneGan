'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { 
  Sparkles, 
  Users, 
  Volume2, 
  Check, 
  Heart, 
  Search, 
  ArrowRight, 
  ArrowLeft, 
  Compass, 
  HelpCircle,
  Sparkle,
  Sliders,
  ChevronRight
} from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { api } from '@/lib/api';

// ==========================================
// 1. BEHAVIOR CORES (Remaining Local Preferences)
// ==========================================

const LISTENING_FORMATS = [
  { id: 'songs', name: 'Individual Tracks', desc: 'Love curated playlists and random singles' },
  { id: 'albums', name: 'Full Albums', desc: 'Listen cover-to-cover as artists intended' },
  { id: 'artists', name: 'Artist Profiles', desc: 'Deep dive into single creators at a time' },
  { id: 'podcasts', name: 'Podcasts & Talk', desc: 'Educational stories, chat shows, and news' },
  { id: 'playlists', name: 'Curated Playlists', desc: 'Vibe-based radio and community mixes' },
  { id: 'live', name: 'Live & Acoustic', desc: 'Raw concert vibes and unplugged sessions' }
];

const DECADES = [
  { id: '80s', label: '80s Classics', yearRange: '1980 - 1989' },
  { id: '90s', label: '90s Hits', yearRange: '1990 - 1999' },
  { id: '2000s', label: 'Y2K Era', yearRange: '2000 - 2009' },
  { id: '2010s', label: 'Streaming Gold', yearRange: '2010 - 2019' },
  { id: '2020s', label: 'Modern Gen', yearRange: '2020 - Present' }
];

// ==========================================
// 2. MAIN COMPONENT
// ==========================================

export default function OnboardingPage() {
  const router = useRouter();
  const { user, updateUser } = useAuthStore();

  // Active step (1 to 5)
  const [step, setStep] = useState(1);

  // STEP 1 state
  const [selectedLangs, setSelectedLangs] = useState<string[]>([]);
  const [langSearch, setLangSearch] = useState('');

  // STEP 2 state
  const [selectedArtists, setSelectedArtists] = useState<string[]>([]);
  const [artistSearch, setArtistSearch] = useState('');
  const [activeArtistCategory, setActiveArtistCategory] = useState('Trending');

  // STEP 3 state
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);

  // STEP 4 state
  const [selectedFormats, setSelectedFormats] = useState<string[]>([]);
  const [discoveryLevel, setDiscoveryLevel] = useState(2); // 1 = Classic, 2 = Balanced, 3 = Explorer
  const [allowExplicit, setAllowExplicit] = useState(true);
  const [audioQuality, setAudioQuality] = useState('high'); // normal, high, hifi
  const [selectedDecades, setSelectedDecades] = useState<string[]>(['2010s', '2020s']);

  // STEP 5 cosmic load state
  const [cosmicLoading, setCosmicLoading] = useState(0);
  const [isSynthesizing, setIsSynthesizing] = useState(true);

  // ==========================================
  // TanStack Query: Fetch Options from Database
  // ==========================================
  const { data: meta, isLoading: isMetaLoading } = useQuery({
    queryKey: ['onboardingMetadata'],
    queryFn: () => api.getOnboardingMetadata(),
    staleTime: 15 * 60 * 1000 // Cache locally for 15 minutes
  });

  // Dynamic status messages for Step 5 orbital loader
  const cosmicStatusMessages = useMemo(() => [
    'Mapping dialect vectors & acoustic signatures...',
    'Resolving seed artist similarities & related networks...',
    'Synthesizing preferred genre weights & mood grids...',
    'Generating highly personalized Daily Mix catalogs...',
    'Fusing local regional hits & compiling ultimate preview...',
    'Aligning audio universe matrices...'
  ], []);

  const [statusMessage, setStatusMessage] = useState(cosmicStatusMessages[0]);

  // Sync simulated loading progress in Step 5
  useEffect(() => {
    if (step !== 5 || !isSynthesizing) return;
    
    const interval = setInterval(() => {
      setCosmicLoading((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsSynthesizing(false);
          return 100;
        }
        
        // Dynamic status updates based on progress thresholds
        const next = prev + Math.floor(Math.random() * 8) + 4;
        const boundedNext = Math.min(next, 100);
        
        const messageIndex = Math.min(
          Math.floor((boundedNext / 100) * cosmicStatusMessages.length),
          cosmicStatusMessages.length - 1
        );
        setStatusMessage(cosmicStatusMessages[messageIndex]);
        
        return boundedNext;
      });
    }, 200);

    return () => clearInterval(interval);
  }, [step, isSynthesizing, cosmicStatusMessages]);

  // ==========================================
  // 3. SELECTION HELPERS
  // ==========================================

  const toggleLanguage = (langId: string) => {
    setSelectedLangs(prev => 
      prev.includes(langId) ? prev.filter(x => x !== langId) : [...prev, langId]
    );
  };

  const toggleArtist = (name: string) => {
    setSelectedArtists(prev => 
      prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name]
    );
  };

  const toggleGenre = (genreId: string) => {
    setSelectedGenres(prev => 
      prev.includes(genreId) ? prev.filter(x => x !== genreId) : [...prev, genreId]
    );
  };

  const toggleMood = (moodId: string) => {
    setSelectedMoods(prev => 
      prev.includes(moodId) ? prev.filter(x => x !== moodId) : [...prev, moodId]
    );
  };

  const toggleFormat = (formatId: string) => {
    setSelectedFormats(prev => 
      prev.includes(formatId) ? prev.filter(x => x !== formatId) : [...prev, formatId]
    );
  };

  const toggleDecade = (decadeId: string) => {
    setSelectedDecades(prev => 
      prev.includes(decadeId) ? prev.filter(x => x !== decadeId) : [...prev, decadeId]
    );
  };

  // Skip step or complete with basic configs
  const handleSkip = () => {
    if (step === 1) {
      setSelectedLangs(['english', 'hindi']);
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    } else if (step === 3) {
      setStep(4);
    } else if (step === 4) {
      setStep(5);
    }
  };

  const handleCompleteOnboarding = async () => {
    try {
      const updatedUser = {
        ...user!,
        preferredLanguages: selectedLangs.length > 0 ? selectedLangs : ['english'],
        preferredArtists: selectedArtists.length > 0 ? selectedArtists : ['Arijit Singh', 'The Weeknd']
      };

      updateUser(updatedUser);

      if (user?.id) {
        await api.updateProfile(
          user.name || undefined,
          user.email,
          updatedUser.preferredLanguages,
          updatedUser.preferredArtists
        );
      }
    } catch (err) {
      console.error('Failed to save onboarding preferences:', err);
    } finally {
      router.push('/?onboarded=true');
    }
  };

  // ==========================================
  // 4. STEP-SPECIFIC DYNAMIC DATA (DB Powered)
  // ==========================================

  // Step 1: Filter languages from database
  const filteredLanguages = useMemo(() => {
    const query = langSearch.trim().toLowerCase();
    const languages = meta?.languages || [];
    if (!query) return languages;
    return languages.filter((l: any) => 
      l.name.toLowerCase().includes(query) || 
      l.native.toLowerCase().includes(query)
    );
  }, [langSearch, meta]);

  // Step 2: Dynamically aggregate artists based on languages selected in Step 1
  const dynamicArtistPool = useMemo(() => {
    const languages = meta?.languages || [];
    
    // Aggregate artists belonging to selected languages
    let pooled: Array<{ name: string; avatar: string; category: string; lang: string }> = [];
    
    const selectedLanguageObjects = languages.filter((l: any) => selectedLangs.includes(l.id));
    
    selectedLanguageObjects.forEach((lang: any) => {
      if (Array.isArray(lang.artists)) {
        pooled = [...pooled, ...lang.artists.map((a: any) => ({
          name: a.name,
          avatar: a.avatar,
          category: a.category,
          lang: lang.name
        }))];
      }
    });

    // Fallback: If no languages selected, or the selections have very few artists, pool from ALL database artists
    if (pooled.length < 6) {
      languages.forEach((lang: any) => {
        if (Array.isArray(lang.artists)) {
          pooled = [...pooled, ...lang.artists.map((a: any) => ({
            name: a.name,
            avatar: a.avatar,
            category: a.category,
            lang: lang.name
          }))];
        }
      });
    }

    // Filter duplicate artist names
    const uniqueMap = new Map();
    pooled.forEach(a => uniqueMap.set(a.name, a));
    return Array.from(uniqueMap.values());
  }, [selectedLangs, meta]);

  // Step 2: Filter and group artists by search and tabs
  const processedArtists = useMemo(() => {
    const query = artistSearch.trim().toLowerCase();
    let result = dynamicArtistPool;

    if (query) {
      result = result.filter(a => a.name.toLowerCase().includes(query));
    } else {
      result = result.filter(a => a.category === activeArtistCategory || activeArtistCategory === 'For You');
    }

    return result;
  }, [dynamicArtistPool, artistSearch, activeArtistCategory]);

  // Step 5: Synthesized universe preview songs mapping
  const previewSongs = useMemo(() => {
    return [
      { id: '1', name: 'Starboy', artist: 'The Weeknd', album: 'Starboy', cover: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=100&h=100&fit=crop&q=80', duration: '3:50', tag: 'Synthesized Mix' },
      { id: '2', name: 'Tum Hi Ho', artist: 'Arijit Singh', album: 'Aashiqui 2', cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=100&h=100&fit=crop&q=80', duration: '4:22', tag: selectedLangs.includes('hindi') ? 'Hindi Core' : 'Pop Essential' },
      { id: '3', name: 'Ditto', artist: 'NewJeans', album: 'OMG', cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=100&h=100&fit=crop&q=80', duration: '3:05', tag: selectedLangs.includes('korean') ? 'K-Pop Universe' : 'Trendy Pick' },
      { id: '4', name: 'Sidhu Flow', artist: 'Sidhu Moosewala', album: 'Moosetape', cover: 'https://images.unsplash.com/photo-1516280440614-37939bbacd6a?w=100&h=100&fit=crop&q=80', duration: '3:45', tag: selectedLangs.includes('punjabi') ? 'Punjabi Hype' : 'Indie Wave' },
      { id: '5', name: 'Srivalli', artist: 'Devi Sri Prasad', album: 'Pushpa', cover: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=100&h=100&fit=crop&q=80', duration: '3:44', tag: selectedLangs.includes('telugu') ? 'Telugu Top Shelf' : 'Regional Beat' }
    ].slice(0, Math.max(3, selectedLangs.length + 1));
  }, [selectedLangs]);

  const stepsMeta = [
    { title: 'Language Preferences', desc: 'Select one or multiple languages you enjoy listening to.' },
    { title: 'Favorite Artists', desc: 'Pick artists you enjoy to improve your recommendations.' },
    { title: 'Genre & Mood Preferences', desc: 'Tell us the sounds and situational moods that fit your style.' },
    { title: 'Listening Behavior', desc: 'Tune your listening profile defaults for a personalized experience.' },
    { title: 'Your Music Universe', desc: 'Review your personalized music recommendations.' }
  ];

  // ==========================================
  // 5. ANIMATION CONTEXTS
  // ==========================================
  const pageVariants = {
    initial: { opacity: 0, x: 30 },
    animate: { opacity: 1, x: 0, transition: { duration: 0.45, ease: 'easeOut' as const } },
    exit: { opacity: 0, x: -30, transition: { duration: 0.35, ease: 'easeIn' as const } }
  } as const;

  const cardVariants = {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    hover: { scale: 1.03, boxShadow: '0 10px 25px -5px rgba(168, 85, 247, 0.2)' }
  } as const;

  // ==========================================
  // 6. DB LOADING STATE
  // ==========================================
  if (isMetaLoading) {
    return (
      <div className="min-h-screen w-full bg-[#030008] text-zinc-100 flex flex-col items-center justify-center p-8 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-900/10 rounded-full blur-[150px] pointer-events-none breathing-glow" />
        <div className="relative w-24 h-24 flex items-center justify-center">
          <div className="absolute inset-0 border-2 border-dashed border-purple-500/30 rounded-full animate-spin" style={{ animationDuration: '4s' }} />
          <Sparkle className="w-8 h-8 text-purple-400 animate-pulse" />
        </div>
        <p className="text-sm font-bold text-zinc-500 mt-4 tracking-widest uppercase animate-pulse">Syncing Music Database Coordinates...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#030008] text-zinc-100 flex flex-col items-center justify-between p-4 sm:p-6 md:p-8 relative overflow-x-hidden no-scrollbar selection:bg-purple-500 selection:text-white">
      {/* Visual Atmosphere Glowing Ambient Background washes */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-900/10 rounded-full blur-[150px] pointer-events-none breathing-glow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-950/10 rounded-full blur-[150px] pointer-events-none breathing-glow" style={{ animationDelay: '3s' }} />

      {/* Header Progress Indicators */}
      {step < 5 && (
        <header className="w-full max-w-5xl flex items-center justify-between z-20 pb-4 border-b border-zinc-800/40">
          <div className="flex items-center gap-2">
            <Sparkle className="w-6 h-6 text-purple-400 animate-pulse" />
            <span className="font-black text-lg tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-indigo-300 to-emerald-400">RIZZIFY</span>
          </div>

          {/* Stepper Rings / Pills */}
          <div className="flex items-center gap-1.5 sm:gap-3 bg-zinc-900/60 px-3 py-1.5 rounded-full border border-zinc-800/60 backdrop-blur-md">
            {[1, 2, 3, 4].map((num) => (
              <div 
                key={num} 
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold transition-all duration-300 ${
                  step === num 
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-md shadow-purple-500/10 scale-105' 
                    : step > num 
                      ? 'bg-zinc-800 text-purple-400' 
                      : 'text-zinc-500 hover:text-zinc-400'
                }`}
              >
                <span>{num}</span>
                {step > num && <Check className="w-3 h-3 text-emerald-400 stroke-[3px]" />}
              </div>
            ))}
          </div>

          <button 
            onClick={handleSkip}
            className="text-xs text-zinc-500 hover:text-zinc-300 font-bold transition uppercase tracking-wider cursor-pointer"
          >
            Skip for now
          </button>
        </header>
      )}

      {/* Core Step Page Content Swappers */}
      <main className="w-full max-w-5xl flex-1 flex flex-col items-center justify-center py-6 sm:py-10 z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full flex flex-col"
          >
            
            {/* Header titles for step */}
            {step < 5 && (
              <div className="text-center sm:text-left mb-8 space-y-2">
                <span className="text-[10px] sm:text-xs uppercase font-black tracking-widest text-purple-400 bg-purple-500/10 px-3 py-1 rounded-full border border-purple-500/20">
                  Step {step} of 4
                </span>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mt-2">
                  {stepsMeta[step - 1].title}
                </h1>
                <p className="text-sm text-zinc-400 max-w-xl">
                  {stepsMeta[step - 1].desc}
                </p>
              </div>
            )}

            {/* ==========================================
                STEP 1: LANGUAGE SELECTION GRID (DB LOADED)
                ========================================== */}
            {step === 1 && (
              <div className="space-y-6">
                <div className="relative w-full max-w-md mx-auto sm:mx-0">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <input
                    type="text"
                    placeholder="Search 30+ database languages..."
                    value={langSearch}
                    onChange={(e) => setLangSearch(e.target.value)}
                    className="w-full bg-zinc-900/60 border border-zinc-800 rounded-2xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/20 transition-all placeholder:text-zinc-500 backdrop-blur-md"
                  />
                </div>

                {['Popular', 'Regional', 'Global'].map((category) => {
                  const filteredInCat = filteredLanguages.filter((l: any) => l.category === category);
                  if (filteredInCat.length === 0) return null;

                  return (
                    <div key={category} className="space-y-3">
                      <h2 className="text-xs uppercase font-black tracking-widest text-zinc-500 flex items-center gap-2">
                        <span>{category} Music languages</span>
                        <div className="flex-1 h-[1px] bg-zinc-800/40" />
                      </h2>

                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                        {filteredInCat.map((lang: any) => {
                          const isSelected = selectedLangs.includes(lang.id);
                          return (
                            <motion.div
                              key={lang.id}
                              variants={cardVariants}
                              whileHover="hover"
                              onClick={() => toggleLanguage(lang.id)}
                              className={`relative overflow-hidden cursor-pointer aspect-[16/10] sm:aspect-square rounded-2xl flex flex-col justify-between p-4 transition-all duration-300 ${
                                isSelected
                                  ? 'bg-gradient-to-br from-purple-950/40 via-indigo-950/30 to-zinc-900/20 border-2 border-purple-500 shadow-lg shadow-purple-500/10'
                                  : 'bg-zinc-900/30 border border-zinc-800/50 hover:bg-zinc-900/50 hover:border-zinc-700/60'
                              } glass-panel`}
                            >
                              <div className="flex justify-between items-start">
                                <div className={`w-2 h-2 rounded-full transition-colors duration-300 ${isSelected ? 'bg-purple-400 shadow-md shadow-purple-400' : 'bg-zinc-700'}`} />
                                {isSelected && (
                                  <div className="bg-purple-500/20 border border-purple-400/40 text-purple-300 rounded-full p-1 scale-90">
                                    <Check className="w-3.5 h-3.5 stroke-[3px]" />
                                  </div>
                                )}
                              </div>

                              <div className="space-y-0.5 mt-auto">
                                <span className="text-[10px] uppercase tracking-wider font-extrabold text-zinc-500">{lang.name}</span>
                                <p className="text-base sm:text-lg font-black text-white">{lang.native}</p>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {filteredLanguages.length === 0 && (
                  <div className="text-center py-12 bg-zinc-900/10 border border-zinc-800/40 rounded-2xl">
                    <HelpCircle className="w-10 h-10 text-zinc-600 mx-auto mb-2" />
                    <p className="text-sm text-zinc-500">No matching database languages found. Try another search term!</p>
                  </div>
                )}
              </div>
            )}

            {/* ==========================================
                STEP 2: FAVORITE ARTISTS SELECTION (DB MAPPED)
                ========================================== */}
            {step === 2 && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="relative w-full sm:max-w-xs">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                      type="text"
                      placeholder="Search artist name..."
                      value={artistSearch}
                      onChange={(e) => setArtistSearch(e.target.value)}
                      className="w-full bg-zinc-900/60 border border-zinc-800 rounded-xl pl-12 pr-4 py-2.5 text-xs focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20 transition-all placeholder:text-zinc-500 backdrop-blur-md"
                    />
                  </div>

                  {!artistSearch && (
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                      {['Trending', 'Legends', 'New Gen', 'For You'].map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setActiveArtistCategory(cat)}
                          className={`text-xs font-bold px-4 py-2 rounded-full border transition cursor-pointer whitespace-nowrap ${
                            activeArtistCategory === cat
                              ? 'bg-zinc-100 text-black border-zinc-100'
                              : 'bg-zinc-900/40 text-zinc-400 border-zinc-800/80 hover:text-zinc-200'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="text-zinc-400 text-xs flex items-center gap-2 mb-2 font-semibold">
                  <Compass className="w-4 h-4 text-purple-400 animate-spin" style={{ animationDuration: '6s' }} />
                  <span>Pick artists you enjoy to improve recommendations. No pressure, you can select as many as you want.</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {processedArtists.map((artist) => {
                    const isSelected = selectedArtists.includes(artist.name);
                    return (
                      <motion.div
                        key={artist.name}
                        onClick={() => toggleArtist(artist.name)}
                        className={`group relative flex flex-col items-center justify-center p-4 rounded-2xl cursor-pointer transition-all duration-300 ${
                          isSelected 
                            ? 'bg-purple-950/20 border border-purple-500/40 shadow-md shadow-purple-500/5' 
                            : 'bg-zinc-900/20 border border-zinc-850 hover:bg-zinc-900/40 hover:border-zinc-800'
                        } glass-panel`}
                        whileHover={{ scale: 1.04 }}
                      >
                        <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden mb-3 border-2 border-zinc-800 group-hover:border-purple-500/50 transition-colors duration-300">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img 
                            src={artist.avatar} 
                            alt={artist.name} 
                            className="w-full h-full object-cover group-hover:scale-110 transition duration-500" 
                          />
                          {isSelected && (
                            <div className="absolute inset-0 bg-purple-600/40 flex items-center justify-center backdrop-blur-[1px]">
                              <Check className="w-8 h-8 text-white stroke-[4px]" />
                            </div>
                          )}
                        </div>

                        <span className="font-extrabold text-xs sm:text-sm text-center text-white line-clamp-1 group-hover:text-purple-300 transition duration-300">
                          {artist.name}
                        </span>
                        
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="text-[9px] uppercase tracking-wider text-zinc-500 font-bold px-1.5 py-0.5 bg-zinc-850 rounded">
                            {artist.category}
                          </span>
                          {artist.lang && (
                            <span className="text-[9px] uppercase tracking-wider text-purple-400 font-bold px-1.5 py-0.5 bg-purple-500/10 rounded">
                              {artist.lang}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {processedArtists.length === 0 && (
                  <div className="text-center py-12 bg-zinc-900/10 border border-zinc-800/40 rounded-2xl">
                    <Users className="w-10 h-10 text-zinc-600 mx-auto mb-2" />
                    <p className="text-sm text-zinc-500">No matching artists found in this category.</p>
                  </div>
                )}
              </div>
            )}

            {/* ==========================================
                STEP 3: GENRES & MOOD PREFERENCES (DB THEMED)
                ========================================== */}
            {step === 3 && (
              <div className="space-y-8">
                {/* Active selection tag cloud */}
                {(selectedGenres.length > 0 || selectedMoods.length > 0) && (
                  <div className="bg-zinc-900/40 border border-zinc-800/60 rounded-2xl p-4 flex flex-wrap items-center gap-2 backdrop-blur-md">
                    <span className="text-xs uppercase font-black text-zinc-500 tracking-wider mr-2">Your Flavor Profile:</span>
                    {selectedGenres.map(g => (
                      <span key={g} className="text-xs font-bold bg-purple-500/20 border border-purple-500/40 text-purple-300 px-3 py-1 rounded-full flex items-center gap-1 animate-fadeIn">
                        <span>{(meta?.genres || []).find((x: any) => x.id === g)?.name}</span>
                        <button onClick={() => toggleGenre(g)} className="hover:text-white cursor-pointer ml-1">×</button>
                      </span>
                    ))}
                    {selectedMoods.map(m => (
                      <span key={m} className="text-xs font-bold bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 px-3 py-1 rounded-full flex items-center gap-1 animate-fadeIn">
                        <span>{(meta?.moods || []).find((x: any) => x.id === m)?.name}</span>
                        <button onClick={() => toggleMood(m)} className="hover:text-white cursor-pointer ml-1">×</button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Section A: Genres */}
                <div className="space-y-4">
                  <h2 className="text-sm uppercase font-black tracking-widest text-zinc-500 flex items-center gap-2">
                    <span>Music Genres</span>
                    <div className="flex-1 h-[1px] bg-zinc-800/40" />
                  </h2>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
                    {(meta?.genres || []).map((g: any) => {
                      const isSelected = selectedGenres.includes(g.id);
                      return (
                        <motion.div
                          key={g.id}
                          onClick={() => toggleGenre(g.id)}
                          className={`relative overflow-hidden cursor-pointer aspect-[16/10] rounded-2xl flex flex-col justify-between p-4 border transition-all duration-300 ${
                            isSelected
                              ? 'border-purple-500 shadow-md shadow-purple-500/5'
                              : 'border-zinc-800/60 hover:border-zinc-700/60'
                          } glass-panel`}
                          whileHover={{ scale: 1.03 }}
                        >
                          <div className={`absolute top-0 right-0 -mr-6 -mt-6 w-16 h-16 bg-gradient-to-br ${g.gradient} rounded-full blur-[16px] opacity-40 group-hover:opacity-75 transition-opacity duration-300`} />
                          
                          <div className="flex justify-between items-start z-10">
                            <span className="text-[10px] uppercase font-black text-zinc-500 tracking-widest">GENRE</span>
                            {isSelected && <Heart className="w-4 h-4 text-purple-400 fill-purple-400" />}
                          </div>

                          <span className="font-extrabold text-sm sm:text-base text-white z-10 mt-auto">{g.name}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>

                {/* Section B: Moods */}
                <div className="space-y-4">
                  <h2 className="text-sm uppercase font-black tracking-widest text-zinc-500 flex items-center gap-2">
                    <span>Listening Moods & Environments</span>
                    <div className="flex-1 h-[1px] bg-zinc-800/40" />
                  </h2>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                    {(meta?.moods || []).map((m: any) => {
                      const isSelected = selectedMoods.includes(m.id);
                      return (
                        <motion.div
                          key={m.id}
                          onClick={() => toggleMood(m.id)}
                          className={`relative overflow-hidden cursor-pointer p-4 border rounded-2xl flex items-center gap-3 transition-all duration-300 ${
                            isSelected
                              ? 'border-emerald-500 shadow-md shadow-emerald-500/5 bg-emerald-950/10'
                              : 'border-zinc-800/60 hover:border-zinc-700/60 bg-zinc-900/10'
                          } glass-panel`}
                          whileHover={{ scale: 1.03 }}
                        >
                          <div className={`w-2.5 h-2.5 rounded-full ${isSelected ? 'bg-emerald-400 shadow-md shadow-emerald-400' : 'bg-zinc-700'}`} />
                          <span className="font-extrabold text-xs sm:text-sm text-white">{m.name}</span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ==========================================
                STEP 4: LISTENING BEHAVIOR & CONFIGURES
                ========================================== */}
            {step === 4 && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Left Column: Formats & Decades */}
                  <div className="space-y-6">
                    <div className="space-y-3.5">
                      <h3 className="text-xs uppercase font-black tracking-widest text-zinc-500">What do you mostly listen to?</h3>
                      <div className="grid grid-cols-2 gap-3">
                        {LISTENING_FORMATS.map((f) => {
                          const isSelected = selectedFormats.includes(f.id);
                          return (
                            <div
                              key={f.id}
                              onClick={() => toggleFormat(f.id)}
                              className={`p-3 border rounded-xl cursor-pointer transition-all duration-300 text-left ${
                                isSelected
                                  ? 'border-purple-500/80 bg-purple-950/10 text-white'
                                  : 'border-zinc-850 bg-zinc-900/10 hover:border-zinc-800'
                              } glass-panel`}
                            >
                              <div className="flex justify-between items-center mb-1">
                                <span className="font-extrabold text-xs text-white">{f.name}</span>
                                <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${isSelected ? 'border-purple-400 bg-purple-500' : 'border-zinc-700'}`}>
                                  {isSelected && <Check className="w-2.5 h-2.5 text-black stroke-[3px]" />}
                                </div>
                              </div>
                              <span className="text-[10px] text-zinc-500 line-clamp-1">{f.desc}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-3.5">
                      <h3 className="text-xs uppercase font-black tracking-widest text-zinc-500">Favorite Era / Decades</h3>
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                        {DECADES.map((d) => {
                          const isSelected = selectedDecades.includes(d.id);
                          return (
                            <div
                              key={d.id}
                              onClick={() => toggleDecade(d.id)}
                              className={`py-2 px-3 border rounded-xl text-center cursor-pointer transition-all duration-300 ${
                                isSelected
                                  ? 'border-purple-500 bg-purple-950/20 text-white shadow-md'
                                  : 'border-zinc-850 bg-zinc-900/10 hover:border-zinc-800 text-zinc-400'
                              } glass-panel`}
                            >
                              <span className="font-extrabold text-xs block">{d.id}</span>
                              <span className="text-[9px] text-zinc-500 block leading-tight">{d.label.split(' ')[0]}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Interactive Discovery Slider & Experience Settings */}
                  <div className="space-y-6">
                    <div className="bg-zinc-900/20 border border-zinc-850 rounded-2xl p-5 space-y-4 glass-panel">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xs uppercase font-black tracking-widest text-zinc-400">Discovery Preference</h3>
                        <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          discoveryLevel === 1 
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' 
                            : discoveryLevel === 2 
                              ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' 
                              : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {discoveryLevel === 1 ? 'Familiar Classic' : discoveryLevel === 2 ? 'Balanced Mix' : 'Adventurous Explorer'}
                        </span>
                      </div>

                      <p className="text-xs text-zinc-500 leading-relaxed">
                        {discoveryLevel === 1 && 'Prioritizes songs and artists you listen to regularly. Safe, comfortable, and nostalgic.'}
                        {discoveryLevel === 2 && 'Smooth balance between your absolute favorites and fresh new songs matching your mood.'}
                        {discoveryLevel === 3 && 'Heavily boosts emerging, indie, and niche artists. Excellent for discovering new gems.'}
                      </p>

                      <div className="relative pt-4">
                        <input
                          type="range"
                          min="1"
                          max="3"
                          value={discoveryLevel}
                          onChange={(e) => setDiscoveryLevel(Number(e.target.value))}
                          className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
                        />
                        <div className="flex justify-between text-[10px] font-black text-zinc-500 mt-2 px-1">
                          <span>FAMILIAR</span>
                          <span>BALANCED</span>
                          <span>NICHE</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div 
                        onClick={() => setAllowExplicit(!allowExplicit)}
                        className={`p-4 border rounded-xl cursor-pointer transition duration-300 flex flex-col justify-between aspect-square text-left ${
                          allowExplicit
                            ? 'border-emerald-500/40 bg-emerald-950/5'
                            : 'border-zinc-850 hover:border-zinc-800'
                        } glass-panel`}
                      >
                        <Volume2 className={`w-5 h-5 ${allowExplicit ? 'text-emerald-400' : 'text-zinc-500'}`} />
                        <div>
                          <span className="font-extrabold text-xs text-white block mb-1">Explicit Content</span>
                          <span className="text-[10px] text-zinc-500 leading-normal block">
                            {allowExplicit ? 'Clean & Explicit tracks unlocked' : 'Clean versions only'}
                          </span>
                        </div>
                      </div>

                      <div className="bg-zinc-900/20 border border-zinc-850 rounded-xl p-4 flex flex-col justify-between aspect-square glass-panel">
                        <Sliders className="w-5 h-5 text-purple-400" />
                        
                        <div>
                          <span className="font-extrabold text-xs text-white block mb-2">Streaming Audio Tiers</span>
                          <div className="flex bg-zinc-950/80 p-0.5 rounded-lg border border-zinc-800/80">
                            {['saver', 'high', 'hifi'].map((tier) => (
                              <button
                                key={tier}
                                onClick={() => setAudioQuality(tier)}
                                className={`flex-1 text-[9px] font-black uppercase py-1 rounded cursor-pointer transition ${
                                  audioQuality === tier
                                    ? 'bg-purple-600 text-white shadow-sm'
                                    : 'text-zinc-500 hover:text-zinc-400'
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
            )}

            {/* ==========================================
                STEP 5: SIMULATED COSMIC SYNTHESIS LOADER / PREVIEW DASHBOARD
                ========================================== */}
            {step === 5 && (
              <div className="w-full max-w-4xl mx-auto py-8">
                {isSynthesizing ? (
                  <div className="flex flex-col items-center justify-center space-y-8 min-h-[450px]">
                    <div className="relative w-48 h-48 flex items-center justify-center">
                      <div className="absolute inset-0 border-2 border-dashed border-purple-500/20 rounded-full animate-spin" style={{ animationDuration: '12s' }} />
                      <div className="absolute inset-4 border border-dashed border-indigo-400/30 rounded-full animate-spin" style={{ animationDuration: '8s', animationDirection: 'reverse' }} />
                      <div className="absolute inset-8 border-2 border-emerald-500/20 rounded-full animate-pulse" />

                      <motion.div 
                        className="w-24 h-24 rounded-full bg-gradient-to-tr from-purple-600 via-indigo-600 to-emerald-500 flex items-center justify-center shadow-2xl shadow-purple-500/20 relative z-10"
                        animate={{
                          scale: [1, 1.08, 1],
                          rotate: 360
                        }}
                        transition={{
                          scale: { repeat: Infinity, duration: 2, ease: 'easeInOut' },
                          rotate: { repeat: Infinity, duration: 15, ease: 'linear' }
                        }}
                      >
                        <Sparkles className="w-10 h-10 text-white" />
                      </motion.div>

                      <div className="absolute w-2 h-2 rounded-full bg-purple-400 top-1/4 left-1/4 animate-bounce" />
                      <div className="absolute w-2 h-2 rounded-full bg-emerald-400 bottom-1/4 right-1/4 animate-ping" />
                    </div>

                    <div className="text-center space-y-3 max-w-md">
                      <div className="flex items-center justify-center gap-3">
                        <span className="font-extrabold text-sm uppercase tracking-widest text-zinc-500">Configuring universe</span>
                        <span className="text-sm font-black text-purple-400">{cosmicLoading}%</span>
                      </div>
                      
                      <h2 className="text-lg font-bold text-white h-8 flex items-center justify-center">
                        {statusMessage}
                      </h2>

                      <div className="w-64 h-1 bg-zinc-900 rounded-full overflow-hidden mx-auto border border-zinc-800">
                        <div 
                          className="h-full bg-gradient-to-r from-purple-500 via-indigo-500 to-emerald-400 rounded-full transition-all duration-300"
                          style={{ width: `${cosmicLoading}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <motion.div 
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="space-y-8 text-left"
                  >
                    <div className="relative overflow-hidden rounded-3xl bg-zinc-900/30 border border-zinc-850 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 glass-panel">
                      <div className="absolute top-0 right-0 -mr-24 -mt-24 w-80 h-80 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
                      <div className="absolute bottom-0 left-0 -ml-24 -mb-24 w-80 h-80 bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none" />

                      <div className="space-y-2 relative z-10">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-purple-400" />
                          <span className="text-[10px] sm:text-xs uppercase tracking-widest font-black text-purple-400">Personalization complete</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-white">Your music universe is ready.</h2>
                        <p className="text-xs sm:text-sm text-zinc-400 max-w-xl leading-relaxed">
                          We mapped your selected music dialects ({selectedLangs.join(', ')}) and artists ({selectedArtists.slice(0, 3).join(', ')}{selectedArtists.length > 3 && '...'}) to synthesize custom acoustic shelves instantly.
                        </p>
                      </div>

                      <button 
                        onClick={handleCompleteOnboarding}
                        className="relative group bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-extrabold px-8 py-3.5 rounded-full hover:scale-105 transition-all duration-300 shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 text-center flex-shrink-0 text-sm cursor-pointer z-10"
                      >
                        <span className="relative z-10 flex items-center justify-center gap-2">
                          Enter Your Universe <ArrowRight className="w-4 h-4" />
                        </span>
                        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                      <div className="lg:col-span-2 space-y-6">
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h3 className="text-sm uppercase font-black tracking-widest text-zinc-500">Your Synthesized Mix Shelf</h3>
                            <span className="text-[10px] text-purple-400 font-bold uppercase">Dynamic Mixes</span>
                          </div>
                          
                          <div className="space-y-2.5">
                            {previewSongs.map((song, i) => (
                              <div 
                                key={song.id} 
                                className="flex items-center justify-between p-3 bg-zinc-900/30 border border-zinc-850 rounded-xl hover:bg-zinc-900/50 transition-all duration-300 glass-panel"
                              >
                                <div className="flex items-center gap-3.5">
                                  <span className="text-xs text-zinc-600 font-bold w-4 text-center">0{i+1}</span>
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img 
                                    src={song.cover} 
                                    alt={song.name} 
                                    className="w-10 h-10 object-cover rounded-lg border border-zinc-800" 
                                  />
                                  <div>
                                    <h4 className="text-xs sm:text-sm font-extrabold text-white">{song.name}</h4>
                                    <span className="text-[10px] text-zinc-500">{song.artist} • {song.album}</span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-3">
                                  <span className="text-[9px] uppercase tracking-wider text-purple-400 font-black px-2 py-0.5 bg-purple-500/10 border border-purple-500/20 rounded">
                                    {song.tag}
                                  </span>
                                  <span className="text-xs text-zinc-500 hidden sm:inline">{song.duration}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-3">
                          <h3 className="text-sm uppercase font-black tracking-widest text-zinc-500">Selected Language Charts</h3>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                            {selectedLangs.slice(0, 3).map((lang) => (
                              <div key={lang} className="p-4 bg-zinc-900/20 border border-zinc-850 rounded-xl flex items-center justify-between glass-panel">
                                <div>
                                  <span className="text-[8px] uppercase tracking-widest text-zinc-500 font-black">CHART</span>
                                  <h4 className="text-xs sm:text-sm font-extrabold text-white capitalize">{lang} Hot Hits</h4>
                                  <span className="text-[9px] text-emerald-400 font-semibold block mt-0.5">Updated Live</span>
                                </div>
                                <ChevronRight className="w-4 h-4 text-zinc-600" />
                              </div>
                            ))}
                            {selectedLangs.length === 0 && (
                              <div className="p-4 bg-zinc-900/20 border border-zinc-850 rounded-xl flex items-center justify-between glass-panel">
                                <div>
                                  <span className="text-[8px] uppercase tracking-widest text-zinc-500 font-black">CHART</span>
                                  <h4 className="text-xs sm:text-sm font-extrabold text-white">Global Hits</h4>
                                </div>
                                <ChevronRight className="w-4 h-4 text-zinc-600" />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="bg-zinc-900/20 border border-zinc-850 rounded-2xl p-5 space-y-4.5 glass-panel">
                          <h3 className="text-xs uppercase font-black tracking-widest text-zinc-400 border-b border-zinc-800 pb-2">Selected Taste Seeds</h3>
                          
                          <div className="space-y-3">
                            {selectedArtists.slice(0, 4).map((artistName) => {
                              const found = dynamicArtistPool.find(x => x.name === artistName);
                              const avatar = found ? found.avatar : 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&q=80';
                              
                              return (
                                <div key={artistName} className="flex items-center gap-3">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img 
                                    src={avatar} 
                                    alt={artistName} 
                                    className="w-8 h-8 rounded-full object-cover border border-zinc-800" 
                                  />
                                  <div>
                                    <span className="font-extrabold text-xs text-white block">{artistName}</span>
                                    <span className="text-[9px] text-purple-400 font-semibold">Priority Seed</span>
                                  </div>
                                </div>
                              );
                            })}
                            
                            {selectedArtists.length === 0 && (
                              <p className="text-xs text-zinc-500 italic pt-1">No custom artist seeds selected. Using global trending seeds.</p>
                            )}

                            {selectedArtists.length > 4 && (
                              <span className="text-[10px] text-zinc-500 font-bold block pt-1">
                                + {selectedArtists.length - 4} more artists followed
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="bg-zinc-900/20 border border-zinc-850 rounded-2xl p-5 space-y-3 glass-panel">
                          <h3 className="text-xs uppercase font-black tracking-widest text-zinc-400 border-b border-zinc-800 pb-2">Profile default tuning</h3>
                          
                          <div className="space-y-2 text-xs">
                            <div className="flex justify-between">
                              <span className="text-zinc-500">Discovery Tone:</span>
                              <span className="text-white font-bold">{discoveryLevel === 1 ? 'Nostalgic' : discoveryLevel === 2 ? 'Balanced' : 'Explorer'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-zinc-500">Audio Quality:</span>
                              <span className="text-white font-bold capitalize">{audioQuality}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-zinc-500">Explicit Content:</span>
                              <span className="text-white font-bold">{allowExplicit ? 'Enabled' : 'Clean Only'}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-zinc-500">Target Eras:</span>
                              <span className="text-white font-bold">{selectedDecades.join(', ')}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                    </div>
                  </motion.div>
                )}
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Action Buttons */}
      {step < 5 && (
        <footer className="w-full max-w-5xl flex items-center justify-between border-t border-zinc-850 pt-5 mt-auto z-20">
          <button
            onClick={() => step > 1 && setStep(step - 1)}
            disabled={step === 1}
            className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider py-2.5 px-5 rounded-full border transition ${
              step === 1
                ? 'opacity-30 border-zinc-850 text-zinc-600 cursor-not-allowed'
                : 'bg-zinc-900/30 border-zinc-800 text-zinc-400 hover:text-zinc-200 cursor-pointer'
            }`}
          >
            <ArrowLeft className="w-4 h-4" /> Previous
          </button>

          <div className="flex items-center gap-4">
            {step === 1 && (
              <span className="text-[10px] text-zinc-500 hidden sm:inline font-bold">
                {selectedLangs.length} languages selected
              </span>
            )}
            {step === 2 && (
              <span className="text-[10px] text-zinc-500 hidden sm:inline font-bold">
                {selectedArtists.length} artists followed
              </span>
            )}
            {step === 3 && (
              <span className="text-[10px] text-zinc-500 hidden sm:inline font-bold">
                {selectedGenres.length + selectedMoods.length} tag vibes selected
              </span>
            )}

            <button
              onClick={() => {
                if (step < 5) setStep(step + 1);
              }}
              className="relative group bg-zinc-100 text-black font-extrabold py-2.5 px-6 sm:px-8 rounded-full hover:scale-105 transition-all duration-300 text-xs uppercase tracking-wider cursor-pointer shadow-md"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {step === 4 ? 'Synthesize Universe' : 'Continue'} <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          </div>
        </footer>
      )}

    </div>
  );
}
