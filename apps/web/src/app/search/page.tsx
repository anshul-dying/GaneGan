'use client';

import { Suspense, useEffect, useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';
import SongCard from '@/components/SongCard';
import SearchResultCard from '@/components/SearchResultCard';
import { SkeletonGrid, SkeletonSection } from '@/components/Skeleton';
import { EmptyState } from '@/components/EmptyState';
import { useTerms } from '@/hooks/useTerms';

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
            {[
              { name: 'Pop', color: 'bg-pink-600' },
              { name: 'Rock', color: 'bg-red-600' },
              { name: 'Hip-Hop', color: 'bg-orange-600' },
              { name: 'Indie', color: 'bg-yellow-600' },
              { name: 'Jazz', color: 'bg-green-600' },
              { name: 'Classical', color: 'bg-blue-600' },
              { name: 'Bollywood', color: 'bg-indigo-600' },
              { name: 'Devotional', color: 'bg-purple-600' },
            ].map((genre) => (
              <div 
                key={genre.name} 
                onClick={() => handleGenreClick(genre.name)}
                className={`aspect-square rounded-lg p-4 font-bold text-xl cursor-pointer hover:scale-[1.02] transition active:scale-95 overflow-hidden relative ${genre.color}`}
              >
                {genre.name}
                <div className="absolute -bottom-2 -right-4 w-20 h-20 bg-white/20 rotate-12 rounded-lg" />
              </div>
            ))}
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
