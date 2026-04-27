'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import SongCard from '@/components/SongCard';
import { Song } from '@/store/usePlayerStore';

export default function Home() {
  const { data: trendingSongs, isLoading, error } = useQuery<Song[]>({
    queryKey: ['trending'],
    queryFn: api.getTrending,
  });

  if (isLoading) {
    return (
      <div className="flex flex-col space-y-6">
        <h1 className="text-3xl font-bold">Good morning</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {[...Array(10)].map((_, i) => (
            <div key={i} className="bg-zinc-900/40 p-4 rounded-md animate-pulse">
              <div className="aspect-square bg-zinc-800 rounded-md mb-4" />
              <div className="h-4 bg-zinc-800 rounded w-3/4 mb-2" />
              <div className="h-3 bg-zinc-800 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500">Error loading songs. Please try again later.</div>;
  }

  return (
    <div className="flex flex-col space-y-8">
      <section>
        <h1 className="text-3xl font-bold mb-6">Trending Now</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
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
        <h2 className="text-2xl font-bold mb-6">Latest Hits</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {trendingSongs?.slice().reverse().map((song, index) => (
            <SongCard 
              key={`${song.id}-latest`} 
              song={song} 
              songs={trendingSongs} 
              index={trendingSongs.length - 1 - index} 
            />
          ))}
        </div>
      </section>
    </div>
  );
}
