'use client';

import { Suspense } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { Song } from '@/store/usePlayerStore';
import { SkeletonList } from '@/components/Skeleton';
import SongCard from '@/components/SongCard';
import SearchResultCard from '@/components/SearchResultCard';
import Image from 'next/image';

function ArtistPageContent() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === 'string' ? params.id : '';

  const { data, isLoading, error } = useQuery<any>({
    queryKey: ['artist', id],
    queryFn: () => api.getArtist(id),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="flex items-end gap-6">
          <div className="w-48 h-48 bg-zinc-800 rounded-full animate-pulse" />
          <div className="space-y-4">
            <div className="h-12 bg-zinc-800 rounded w-64 animate-pulse" />
            <div className="h-4 bg-zinc-800 rounded w-32 animate-pulse" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="h-8 bg-zinc-800 rounded w-40 animate-pulse" />
          <SkeletonList count={10} />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return <div className="text-red-500">Could not load artist.</div>;
  }

  const topSongs: Song[] = Array.isArray(data.topSongs) ? data.topSongs : [];
  const albums = Array.isArray(data.topAlbums) ? data.topAlbums : [];
  
  const rawImageUrl = Array.isArray(data.image) && data.image.length > 0 
    ? (data.image[data.image.length - 1]?.url || data.image[data.image.length - 1]?.link || '') 
    : '';
  
  const imageUrl = rawImageUrl.includes('static.saavncdn.com') ? '' : rawImageUrl;

  return (
    <div className="space-y-12 pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-center md:items-end gap-6 md:gap-8 text-center md:text-left">
        {imageUrl ? (
          <div className="relative w-36 h-36 md:w-48 md:h-48 flex-shrink-0 bg-zinc-800 rounded-full overflow-hidden shadow-2xl">
            <Image
              src={imageUrl}
              alt={data.name}
              fill
              className="object-cover"
              priority
              sizes="192px"
            />
          </div>
        ) : (
          <div className="w-36 h-36 md:w-48 md:h-48 flex-shrink-0 bg-zinc-800 rounded-full flex items-center justify-center text-zinc-500">
            <span className="text-4xl font-bold">{data.name?.[0]}</span>
          </div>
        )}
        <div className="pb-2 flex flex-col items-center md:items-start">
          {data.isVerified && (
            <span className="flex items-center gap-1 text-blue-400 text-sm font-medium mb-2">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
              </svg>
              Verified Artist
            </span>
          )}
          <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold mb-4 text-white tracking-tight">{data.name}</h1>
          <div className="flex gap-6 text-zinc-400">
            {data.fanCount && (
              <span>{Number(data.fanCount).toLocaleString()} monthly listeners</span>
            )}
            {data.followerCount && (
              <span>{Number(data.followerCount).toLocaleString()} followers</span>
            )}
          </div>
        </div>
      </div>

      {/* Top Tracks */}
      {topSongs.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-6">Popular</h2>
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
            {topSongs.slice(0, 50).map((song, index) => (
              <SongCard key={song.id} song={song} songs={topSongs} index={index} />
            ))}
          </div>
        </section>
      )}

      {/* Albums */}
      {albums.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-6">Albums</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {albums.map((album: any) => (
              <SearchResultCard key={album.id} kind="album" item={album} />
            ))}
          </div>
        </section>
      )}

      {/* Bio */}
      {data.bio?.[0]?.text && (
        <section>
          <h2 className="text-2xl font-bold mb-4">About</h2>
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-xl p-8 max-w-4xl">
            <p className="text-zinc-400 leading-relaxed whitespace-pre-wrap">
              {data.bio[0].text.replace(/&quot;/g, '"')}
            </p>
          </div>
        </section>
      )}
    </div>
  );
}

export default function ArtistPage() {
  return (
    <Suspense fallback={<div className="text-zinc-400">Loading artist...</div>}>
      <ArtistPageContent />
    </Suspense>
  );
}
