'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Music, ArrowRight, ArrowLeft } from 'lucide-react';

import { useAuthStore } from '@/store/useAuthStore';
import { api } from '@/lib/api';

// Onboarding Step Components
import { StepLanguages } from '@/components/onboarding/StepLanguages';
import { StepArtists } from '@/components/onboarding/StepArtists';
import { StepGenres } from '@/components/onboarding/StepGenres';
import { StepTuner } from '@/components/onboarding/StepTuner';

// ==========================================
// COMPONENT DATA CONFIGS
// ==========================================

const pageVariants = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
  exit: { opacity: 0, y: -15, transition: { duration: 0.3, ease: 'easeIn' as const } }
} as const;

const cardVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  hover: { scale: 1.025, transition: { duration: 0.2 } }
} as const;

const stepsMeta = [
  { title: 'Musical Dialects', desc: 'Select one or multiple languages you enjoy listening to. We support global and regional dialects.' },
  { title: 'Artist Seeds', desc: 'Pick creators you vibe with to instantly anchor your daily recommendations.' },
  { title: 'Acoustic Flavor & Moods', desc: 'Tell us the sounds and situational moods that fit your style.' },
  { title: 'Listening Configuration', desc: 'Fine-tune your global defaults and discovery bounds to match your preference.' }
];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, updateUser } = useAuthStore();

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  // Active step flow (1: Languages, 2: Artists, 3: Genres, 4: Tuner)
  const [step, setStep] = useState(1);

  // User preference state
  const [selectedLangs, setSelectedLangs] = useState<string[]>([]);
  const [langSearch, setLangSearch] = useState('');

  const [selectedArtists, setSelectedArtists] = useState<string[]>([]);
  const [customArtistMbids, setCustomArtistMbids] = useState<Record<string, string>>({});
  const [artistSearch, setArtistSearch] = useState('');
  const [activeArtistCategory, setActiveArtistCategory] = useState('Trending');

  const [globalArtists, setGlobalArtists] = useState<any[]>([]);
  const [isSearchingGlobal, setIsSearchingGlobal] = useState(false);

  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);

  // Config preference state (Step 4)
  const [selectedFormats, setSelectedFormats] = useState<string[]>(['songs', 'playlists']);
  const [selectedDecades, setSelectedDecades] = useState<string[]>(['2010s', '2020s']);
  const [discoveryLevel, setDiscoveryLevel] = useState(2); // 1 = Classic, 2 = Balanced, 3 = Explorer
  const [allowExplicit, setAllowExplicit] = useState(true);
  const [audioQuality, setAudioQuality] = useState('high');

  const [isSubmitting, setIsSubmitting] = useState(false);

  // ==========================================
  // Metadata Query from Database
  // ==========================================
  const { data: meta, isLoading: isMetaLoading } = useQuery({
    queryKey: ['onboardingMetadata'],
    queryFn: () => api.getOnboardingMetadata(),
    staleTime: 15 * 60 * 1000 // Cache locally for 15 minutes
  });

  useEffect(() => {
    const query = artistSearch.trim();
    if (!query) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGlobalArtists([]);
      setIsSearchingGlobal(false);
      return;
    }

    setIsSearchingGlobal(true);
    const delayDebounceFn = setTimeout(async () => {
      try {
        const results = await api.searchOnboardingArtists(query);
        setGlobalArtists(results || []);
      } catch (err) {
        console.error("Failed to query global search:", err);
      } finally {
        setIsSearchingGlobal(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [artistSearch]);

  // ==========================================
  // STATE HELPERS
  // ==========================================

  const toggleLanguage = (langId: string) => {
    setSelectedLangs(prev => 
      prev.includes(langId) ? prev.filter(x => x !== langId) : [...prev, langId]
    );
  };

  const toggleArtist = (name: string, mbid?: string) => {
    setSelectedArtists(prev => 
      prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name]
    );
    if (mbid) {
      setCustomArtistMbids(prev => ({
        ...prev,
        [name]: mbid
      }));
    }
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

  const handleNext = () => {
    if (step < 4) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      void handleCompleteOnboarding();
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSkip = () => {
    const defaultLangs = selectedLangs.length > 0 ? selectedLangs : ['english', 'hindi'];
    const defaultArtists = selectedArtists.length > 0 ? selectedArtists : ['Arijit Singh', 'The Weeknd'];
    
    const defaultArtistMbids = defaultArtists.map(name => {
      if (customArtistMbids[name]) return customArtistMbids[name];
      for (const lang of (meta?.languages || [])) {
        const found = lang.artists?.find((a: any) => a.name === name);
        if (found && found.mbid) return found.mbid;
      }
      return null;
    }).filter(Boolean) as string[];

    const updatedUser = {
      ...user!,
      preferredLanguages: defaultLangs,
      preferredArtists: defaultArtists,
      preferredArtistMbids: defaultArtistMbids
    };

    updateUser(updatedUser);
    router.push('/?onboarded=true');
  };

  const handleCompleteOnboarding = async () => {
    setIsSubmitting(true);
    try {
      const defaultLangs = selectedLangs.length > 0 ? selectedLangs : ['english'];
      const defaultArtists = selectedArtists.length > 0 ? selectedArtists : ['Arijit Singh', 'The Weeknd'];

      const resolvedArtistMbids = defaultArtists.map(name => {
        if (customArtistMbids[name]) return customArtistMbids[name];
        for (const lang of (meta?.languages || [])) {
          const found = lang.artists?.find((a: any) => a.name === name);
          if (found && found.mbid) return found.mbid;
        }
        return null;
      }).filter(Boolean) as string[];

      const updatedUser = {
        ...user!,
        preferredLanguages: defaultLangs,
        preferredArtists: defaultArtists,
        preferredArtistMbids: resolvedArtistMbids
      };

      updateUser(updatedUser);

      if (user?.id) {
        await api.updateProfile(
          user.name || undefined,
          user.email,
          updatedUser.preferredLanguages,
          updatedUser.preferredArtists,
          updatedUser.preferredArtistMbids
        );
      }
    } catch (err) {
      console.error('Failed to save onboarding selections:', err);
    } finally {
      setIsSubmitting(false);
      router.push('/?onboarded=true');
    }
  };

  // ==========================================
  // DATA FILTERING
  // ==========================================

  // Step 1: Languages list
  const filteredLanguages = useMemo(() => {
    const query = langSearch.trim().toLowerCase();
    const languages = meta?.languages || [];
    if (!query) return languages;
    return languages.filter((l: any) => 
      l.name.toLowerCase().includes(query) || 
      l.native.toLowerCase().includes(query)
    );
  }, [langSearch, meta]);

  // Step 2: Dynamic artist seeds based on step 1 language selections
  const dynamicArtistPool = useMemo(() => {
    const languages = meta?.languages || [];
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

    const uniqueMap = new Map();
    pooled.forEach(a => uniqueMap.set(a.name, a));
    return Array.from(uniqueMap.values());
  }, [selectedLangs, meta]);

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

  // ==========================================
  // VIEW RENDER
  // ==========================================

  if (!mounted || isMetaLoading) {
    return (
      <div className="min-h-screen w-full bg-[#0c0c0e] text-zinc-100 flex flex-col items-center justify-center p-8">
        <div className="relative w-16 h-16 flex items-center justify-center mb-6">
          <div className="absolute inset-0 border-4 border-zinc-800 rounded-full" />
          <div className="absolute inset-0 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-xs font-bold text-zinc-400 tracking-[0.2em] uppercase animate-pulse">Initializing preferences...</p>
      </div>
    );
  }

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <StepLanguages
            filteredLanguages={filteredLanguages}
            selectedLangs={selectedLangs}
            langSearch={langSearch}
            setLangSearch={setLangSearch}
            toggleLanguage={toggleLanguage}
            cardVariants={cardVariants}
          />
        );
      case 2:
        return (
          <StepArtists
            processedArtists={processedArtists}
            selectedArtists={selectedArtists}
            artistSearch={artistSearch}
            setArtistSearch={setArtistSearch}
            activeArtistCategory={activeArtistCategory}
            setActiveArtistCategory={setActiveArtistCategory}
            toggleArtist={toggleArtist}
            globalArtists={globalArtists}
            isSearchingGlobal={isSearchingGlobal}
          />
        );
      case 3:
        return (
          <StepGenres
            meta={meta}
            selectedGenres={selectedGenres}
            selectedMoods={selectedMoods}
            toggleGenre={toggleGenre}
            toggleMood={toggleMood}
          />
        );
      case 4:
        return (
          <StepTuner
            selectedFormats={selectedFormats}
            toggleFormat={toggleFormat}
            selectedDecades={selectedDecades}
            toggleDecade={toggleDecade}
            discoveryLevel={discoveryLevel}
            setDiscoveryLevel={setDiscoveryLevel}
            allowExplicit={allowExplicit}
            setAllowExplicit={setAllowExplicit}
            audioQuality={audioQuality}
            setAudioQuality={setAudioQuality}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-screen w-full bg-[#0c0c0e] text-zinc-100 flex flex-col overflow-hidden relative select-none">
      
      {/* Sleek Top Banner */}
      <header className="w-full max-w-5xl mx-auto px-6 py-4 flex items-center justify-between border-b border-zinc-900 z-20 flex-shrink-0 bg-[#0c0c0e]/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center shadow-md shadow-emerald-500/20">
            <Music className="w-4.5 h-4.5 text-black stroke-[2.5px]" />
          </div>
          <span className="font-extrabold text-lg tracking-[0.05em] text-white">RIZZIFY</span>
        </div>

        {/* Minimal Stepper Indicators */}
        <div className="flex items-center gap-4 text-xs font-bold text-zinc-400 bg-zinc-900 px-4 py-2 rounded-full border border-zinc-800 shadow-sm select-none">
          <span className="text-zinc-200">Step {step} of 4</span>
          <div className="w-[80px] h-[4px] bg-zinc-800 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 transition-all duration-300 rounded-full"
              style={{ width: `${(step / 4) * 100}%` }}
            />
          </div>
        </div>

        <button 
          onClick={handleSkip}
          className="text-xs font-bold text-zinc-400 hover:text-zinc-100 cursor-pointer transition select-none"
        >
          Skip Onboarding
        </button>
      </header>

      {/* Main Flow Deck */}
      <main className="w-full max-w-5xl mx-auto px-6 py-8 flex-grow overflow-y-auto no-scrollbar z-10 flex flex-col justify-start">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="w-full flex flex-col"
          >
            
            {/* Context Headline */}
            <div className="mb-8 space-y-2.5 max-w-3xl">
              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                {stepsMeta[step - 1].title}
              </h1>
              <p className="text-sm sm:text-base text-zinc-300 font-medium leading-relaxed">
                {stepsMeta[step - 1].desc}
              </p>
            </div>

            {/* Step-Specific Panel rendering */}
            {renderStepContent()}

          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer controls */}
      <footer className="w-full max-w-5xl mx-auto px-6 py-4 flex items-center justify-between border-t border-zinc-900 z-20 flex-shrink-0 bg-[#0c0c0e]/80 backdrop-blur-md">
        <button
          onClick={handleBack}
          disabled={step === 1}
          className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest py-3 px-6 rounded-full border transition ${
            step === 1
              ? 'opacity-20 border-zinc-800 text-zinc-600 cursor-not-allowed bg-transparent'
              : 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 cursor-pointer shadow-sm'
          }`}
        >
          <ArrowLeft className="w-4 h-4 stroke-[3px]" /> Back
        </button>

        <div className="flex items-center gap-5">
          {step === 1 && (
            <span className="text-[10px] text-zinc-400 hidden sm:inline font-bold uppercase tracking-widest">
              {selectedLangs.length} languages selected
            </span>
          )}
          {step === 2 && (
            <span className="text-[10px] text-zinc-400 hidden sm:inline font-bold uppercase tracking-widest">
              {selectedArtists.length} artists followed
            </span>
          )}
          {step === 3 && (
            <span className="text-[10px] text-zinc-400 hidden sm:inline font-bold uppercase tracking-widest">
              {selectedGenres.length + selectedMoods.length} vibes selected
            </span>
          )}

          <button
            onClick={handleNext}
            disabled={isSubmitting}
            className="relative group bg-emerald-500 text-black font-extrabold py-3 px-8 rounded-full hover:scale-105 active:scale-95 transition-all duration-200 text-xs uppercase tracking-widest cursor-pointer shadow shadow-emerald-500/20"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              {isSubmitting ? (
                'Finalizing...'
              ) : step === 4 ? (
                <>Finish & Enter <ArrowRight className="w-4 h-4 stroke-[3.5px]" /></>
              ) : (
                <>Continue <ArrowRight className="w-4 h-4 stroke-[3.5px]" /></>
              )}
            </span>
          </button>
        </div>
      </footer>

    </div>
  );
}
