'use client';

import { Suspense, useEffect, useState } from 'react';
import { Search as SearchIcon, Flame, Speaker, Sparkles, Music, Sun } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import SongCard from '@/components/SongCard';
import SearchResultCard from '@/components/SearchResultCard';
import { SkeletonSection } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { useTerms } from '@/hooks/useTerms';

const GENRES = [
  { name: 'Pop', gradient: 'from-pink-500 to-rose-600', icon: Flame, tag: 'Skibidi Hits' },
  { name: 'Rock', gradient: 'from-red-500 to-amber-600', icon: Flame, tag: 'High Voltage' },
  { name: 'Hip-Hop', gradient: 'from-orange-500 to-yellow-600', icon: Speaker, tag: 'Heavy Beats' },
  { name: 'Indie', gradient: 'from-emerald-500 to-teal-600', icon: Sparkles, tag: 'Chill Vibes' },
  { name: 'Jazz', gradient: 'from-blue-500 to-indigo-600', icon: Music, tag: 'Smooth Aura' },
  { name: 'Classical', gradient: 'from-cyan-500 to-blue-600', icon: Music, tag: 'Aesthetic Legacy' },
  { name: 'Bollywood', gradient: 'from-purple-500 to-indigo-600', icon: Sparkles, tag: 'Desi Rizz' },
  { name: 'Devotional', gradient: 'from-fuchsia-500 to-purple-600', icon: Sun, tag: 'Divine Sync' },
];

function SearchContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const { t, isBrainrotMode } = useTerms();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setQuery(urlQuery);
      setDebouncedQuery(urlQuery.trim());
    });

    return () => cancelAnimationFrame(frame);
  }, [urlQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const nextDebouncedQuery = query.trim();
      setDebouncedQuery(nextDebouncedQuery);

      const nextParams = new URLSearchParams(searchParams.toString());
      if (nextDebouncedQuery.length > 0) {
        nextParams.set('q', nextDebouncedQuery);
      } else {
        nextParams.delete('q');
      }

      const nextQueryString = nextParams.toString();
      const currentQueryString = searchParams.toString();

      if (nextQueryString !== currentQueryString) {
        const nextUrl = nextQueryString.length > 0 ? `${pathname}?${nextQueryString}` : pathname;
        router.replace(nextUrl);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [pathname, query, router, searchParams]);

  const handleGenreClick = (genreName: string) => {
    const trimmed = genreName.trim();
    setQuery(trimmed);
    setDebouncedQuery(trimmed);

    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.set('q', trimmed);
    const nextUrl = `${pathname}?${nextParams.toString()}`;
    router.replace(nextUrl);
  };

  const { data: results, isLoading } = useQuery<any>({
    queryKey: ['search', debouncedQuery],
    queryFn: async () => {
      const all = await api.searchAll(debouncedQuery);
      // For songs, fetch using searchSongs to get downloadUrl
      const songs = await api.searchSongs(debouncedQuery);
      return { ...all, songs: { results: songs } };
    },
    enabled: debouncedQuery.length > 0,
  });

  const renderSongSection = (title: string, data: any[]) => {
    if (!data || data.length === 0) return null;
    const mappedSongs = data.map((item: any) => ({
      ...item,
      name: item.title || item.name,
      primaryArtists: item.primaryArtists || item.description || item.artist || item.singers,
    }));
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">{title}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {mappedSongs.map((song, index) => (
            <SongCard key={String(song.id)} song={song} songs={mappedSongs} index={index} />
          ))}
        </div>
      </div>
    );
  };

  const renderAlbumSection = (data: any[]) => {
    if (!data || data.length === 0) return null;
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-extrabold text-white">{t('searchAlbums')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {data.map((item: any) => (
            <SearchResultCard key={`album-${item.id}`} kind="album" item={item} />
          ))}
        </div>
      </div>
    );
  };

  const renderPlaylistSection = (data: any[]) => {
    if (!data || data.length === 0) return null;
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-extrabold text-white">{t('searchPlaylists')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {data.map((item: any) => (
            <SearchResultCard key={`pl-${item.id}`} kind="playlist" item={item} />
          ))}
        </div>
      </div>
    );
  };

  const renderArtistSection = (data: any[]) => {
    if (!data || data.length === 0) return null;
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-extrabold text-white">{t('searchArtists')}</h2>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
          {data.map((item: any) => (
            <SearchResultCard key={`ar-${item.id}`} kind="artist" item={item} />
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col space-y-8">
      <div className="sticky top-0 z-10 py-4 bg-zinc-900/90 backdrop-blur-md -mx-4 px-4 md:-mx-6 md:px-6">
        <div className="relative max-w-md">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full bg-zinc-800/80 text-white rounded-full py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition border border-zinc-800/50"
          />
        </div>
      </div>

      {!debouncedQuery && (
        <div className="flex flex-col space-y-4">
          <h2 className="text-2xl font-extrabold text-white">{t('searchBrowse')}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {GENRES.map((genre) => {
              const IconComponent = genre.icon;
              return (
                <div 
                  key={genre.name} 
                  onClick={() => handleGenreClick(genre.name)}
                  className={`aspect-square rounded-xl p-5 font-black text-2xl text-white cursor-pointer hover:scale-[1.04] transition-all duration-300 hover:shadow-xl hover:shadow-black/40 active:scale-95 overflow-hidden relative bg-gradient-to-br ${genre.gradient} group shadow-lg shadow-black/20 border border-white/10`}
                >
                  <div className="flex flex-col h-full justify-between relative z-10">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider font-extrabold text-white/60 block mb-1">
                        {isBrainrotMode ? genre.tag : 'Category'}
                      </span>
                      <h3 className="tracking-tight leading-none drop-shadow-md">{genre.name}</h3>
                    </div>
                  </div>
                  {/* Decorative background icon rotated and cropped in the bottom-right */}
                  <div className="absolute -bottom-6 -right-6 text-white/15 transform rotate-12 scale-[1.8] group-hover:scale-[2.0] group-hover:rotate-6 transition-all duration-500 ease-out">
                    <IconComponent size={96} strokeWidth={1.5} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {debouncedQuery && (
        <div className="space-y-12">
          {isLoading ? (
            <>
              <SkeletonSection count={5} />
              <SkeletonSection count={5} />
              <SkeletonSection count={5} />
              <SkeletonSection count={5} />
            </>
          ) : results ? (
            <>
              {renderSongSection(t('searchSongs'), results.songs?.results || [])}
              {renderAlbumSection(results.albums?.results || [])}
              {renderPlaylistSection(results.playlists?.results || [])}
              {renderArtistSection(results.artists?.results || [])}
            </>
          ) : (
            <EmptyState 
              icon={SearchIcon}
              title={t('searchEmptyTitle')}
              description={isBrainrotMode 
                ? `Your query has 0 Aura. We couldn't find anything matching "${debouncedQuery}". Try seeking other brainwaves.` 
                : `We couldn't find any results matching "${debouncedQuery}". Please check your spelling or try another search.`
              }
            />
          )}
        </div>
      )}
    </div>
  );
}

export default function Search() {
  return (
    <Suspense fallback={<div className="text-zinc-400">Loading search...</div>}>
      <SearchContent />
    </Suspense>
  );
}
