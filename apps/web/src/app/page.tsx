'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import SongCard from '@/components/SongCard';
import SearchResultCard from '@/components/SearchResultCard';
import { Song } from '@/store/usePlayerStore';
import { SkeletonGrid } from '@/components/Skeleton';
import { useTerms } from '@/hooks/useTerms';

export default function Home() {
  const { t, isBrainrotMode } = useTerms();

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

  const isLoading = isTrendingLoading || isLatestLoading || isPlaylistsLoading;
  const error = trendingError || latestError;

  if (isLoading) {
    return (
      <div className="flex flex-col space-y-6">
        <h1 className="text-3xl font-extrabold text-white">{t('homeGreeting')}</h1>
        <SkeletonGrid count={10} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-rose-500 font-semibold">
        {isBrainrotMode ? "Error decoding the auditory database. Please sync again later." : "Failed to load music dashboard. Please try again later."}
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-8">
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
  );
}
