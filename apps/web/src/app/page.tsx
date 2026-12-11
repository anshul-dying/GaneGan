'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import SongCard from '@/components/SongCard';
import SearchResultCard from '@/components/SearchResultCard';
import { Song } from '@/store/usePlayerStore';
import { SkeletonGrid } from '@/components/Skeleton';
import { useTerms } from '@/hooks/useTerms';
import { useAuthStore } from '@/store/useAuthStore';
import Link from 'next/link';
import NewWebsiteBanner from '@/components/NewWebsiteBanner';

export default function Home() {
  const { t, isBrainrotMode } = useTerms();
  const { user } = useAuthStore();

  const { data: trendingSongs, isLoading: isTrendingLoading, error: trendingError } = useQuery<Song[]>({
    queryKey: ['trending'],
    queryFn: api.getTrending,
  });

  const { data: latestSongs, isLoading: isLatestLoading, error: latestError } = useQuery<Song[]>({
    queryKey: ['latest'],
    queryFn: () => api.getHomePageData(),
  });

  const { data: featuredPlaylists, isLoading: isPlaylistsLoading } = useQuery<any>({
    queryKey: ['featuredPlaylists'],
    queryFn: async () => {
      const data = await api.searchAll('hits');
      return data?.playlists?.results || [];
    },
  });

  const hasPreferences = Boolean(
    user && 
    (
      (user.preferredLanguages && user.preferredLanguages.length > 0) || 
      (user.preferredArtists && user.preferredArtists.length > 0)
    )
  );

  const { data: personalizedSongs, isLoading: isPersonalizedLoading } = useQuery<Song[]>({
    queryKey: ['personalizedMix', user?.preferredLanguages, user?.preferredArtists],
    queryFn: async () => {
      if (!hasPreferences) return [];
      
      const languages = user?.preferredLanguages || [];
      const artists = user?.preferredArtists || [];
      
      const pooledSongs: Song[] = [];
      const seenIds = new Set<string>();

      // 1. Fetch songs for preferred artists
      if (artists.length > 0) {
        const selectedArtists = [...artists].sort(() => 0.5 - Math.random()).slice(0, 3);
        for (const artist of selectedArtists) {
          try {
            const results = await api.searchSongs(artist);
            if (Array.isArray(results)) {
              for (const song of results) {
                if (!seenIds.has(song.id)) {
                  seenIds.add(song.id);
                  pooledSongs.push(song);
                }
              }
            }
          } catch (err) {
            console.error("Failed to fetch personalized artist songs:", err);
          }
        }
      }

      // 2. Fetch latest/trending songs in preferred languages
      if (languages.length > 0) {
        for (const lang of languages) {
          try {
            const queryTerm = Math.random() > 0.5 ? `latest ${lang}` : `trending ${lang}`;
            const results = await api.searchSongs(queryTerm);
            if (Array.isArray(results)) {
              for (const song of results) {
                if (!seenIds.has(song.id)) {
                  seenIds.add(song.id);
                  pooledSongs.push(song);
                }
              }
            }
          } catch (err) {
            console.error("Failed to fetch personalized language songs:", err);
          }
        }
      }

      return pooledSongs.sort(() => 0.5 - Math.random()).slice(0, 10);
    },
    enabled: hasPreferences,
  });

  const isLoading = isTrendingLoading || isLatestLoading || isPlaylistsLoading;
  const error = trendingError || latestError;

  if (isLoading) {
    return (
      <>
        <NewWebsiteBanner />
      <div className="flex flex-col space-y-6">
        <h1 className="text-3xl font-extrabold text-white">{t('homeGreeting')}</h1>
        <SkeletonGrid count={10} />
      </div>
      </>
    );
  }

  if (error) {
    return (
      <>
      <NewWebsiteBanner />
        <div className="text-rose-500 font-semibold">
        {isBrainrotMode ? "Error decoding the auditory database. Please sync again later." : "Failed to load music dashboard. Please try again later."}
      </div>
      </>
    );
  }

  return (
    <>
      <NewWebsiteBanner />
    <div className="flex flex-col space-y-8">
      {/* Personalized Section */}
      <section className="bg-zinc-900/40 border border-zinc-800 rounded-2xl p-6 md:p-8 relative overflow-hidden backdrop-blur-md">
        {/* Dynamic Glowing Ambient background wash */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />
        <NewWebsiteBanner />
        {hasPreferences ? (
          <div className="relative z-10 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] sm:text-xs uppercase tracking-widest font-black text-emerald-400">
                  {isBrainrotMode ? "Curated Aura Mix ⚡" : "Personalized Recommendation"}
                </span>
                <h2 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
                  {isBrainrotMode ? "Made For Your Taste" : "Made For You"}
                </h2>
              </div>
              <Link 
                href="/onboarding"
                className="text-xs text-zinc-400 hover:text-emerald-400 transition"
              >
                {isBrainrotMode ? "Refine Taste ⚙️" : "Adjust Preferences ⚙️"}
              </Link>
            </div>
            
            {isPersonalizedLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="animate-pulse bg-zinc-850/40 aspect-square rounded-md border border-zinc-800" />
                ))}
              </div>
            ) : personalizedSongs && personalizedSongs.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
                {personalizedSongs.map((song, index) => (
                  <SongCard 
                    key={`personal-${song.id}`}
                    song={song} 
                    songs={personalizedSongs} 
                    index={index} 
                    priority={index < 5}
                  />
                ))}
              </div>
            ) : (
              <p className="text-zinc-500 text-sm italic">Gathering customized track vibes...</p>
            )}
          </div>
        ) : (
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <span className="text-xs uppercase tracking-widest font-black text-emerald-400">
                {isBrainrotMode ? "Level Up Your Aura" : "Unlock Personalization"}
              </span>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                {isBrainrotMode ? "Tune Your Audio Aura 🎧" : "Your Personalized Mix Shelf"}
              </h2>
              <p className="text-zinc-400 text-sm max-w-xl">
                Tell us which languages and favorite artists you love to unlock a custom **"Made For You"** recommendations section directly on your homepage.
              </p>
            </div>
            <Link
              href="/onboarding"
              className="bg-emerald-500 text-black font-extrabold px-8 py-3 rounded-full hover:scale-105 transition shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 text-center flex-shrink-0 text-sm cursor-pointer"
            >
              {isBrainrotMode ? "Curate My Vibes" : "Personalize Now"}
            </Link>
          </div>
        )}
      </section>

      {featuredPlaylists && featuredPlaylists.length > 0 && (
        <section>
          <h2 className="text-2xl font-extrabold mb-6 text-white">{t('homeFeaturedPlaylists')}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
            {featuredPlaylists.slice(0, 10).map((playlist: any) => (
              <SearchResultCard key={`featured-pl-${playlist.id}`} kind="playlist" item={playlist} />
            ))}
          </div>
        </section>
      )}

      <section>
        <h1 className="text-3xl font-extrabold mb-6 text-white">{t('homeTrending')}</h1>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {trendingSongs?.map((song, index) => (
            <SongCard 
              key={song.id} 
              song={song} 
              songs={trendingSongs} 
              index={index} 
              priority={!hasPreferences && index < 5}
            />
          ))}
        </div>
      </section>
      <section>
        <h2 className="text-2xl font-extrabold mb-6 text-white">{t('homeLatest')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {latestSongs?.map((song, index) => (
            <SongCard 
              key={`${song.id}-latest`} 
              song={song} 
              songs={latestSongs} 
              index={index} 
            />
          ))}
        </div>
      </section>
    </div>
    </>
  );
}
