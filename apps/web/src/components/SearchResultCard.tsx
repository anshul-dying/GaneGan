'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Play, Disc3, ListMusic, Mic2, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Card } from '@repo/ui';
import { isValidImageUrl } from '@/lib/utils';
import { Song, usePlayerStore } from '@/store/usePlayerStore';
import { api } from '@/lib/api';

export type SearchResultKind = 'album' | 'playlist' | 'artist';

function normalizeSongs(rawSongs: unknown): Song[] {
  if (!Array.isArray(rawSongs)) return [];
  return rawSongs
    .map((raw) => {
      if (!raw || typeof raw !== 'object') return null;
      const song = raw as Record<string, unknown>;
      const id = typeof song.id === 'string' ? song.id : typeof song.id === 'number' ? String(song.id) : '';
      if (!id) return null;
      return {
        ...(song as unknown as Song),
        id,
        name:
          (typeof song.name === 'string' && song.name) ||
          (typeof song.title === 'string' && song.title) ||
          'Unknown',
        primaryArtists:
          (typeof song.primaryArtists === 'string' && song.primaryArtists) ||
          (Array.isArray(song.primaryArtists)
            ? song.primaryArtists.map((a: any) => typeof a === 'string' ? a : a?.name || '').filter(Boolean).join(', ')
            : '') ||
          (typeof song.subtitle === 'string' && song.subtitle) ||
          'Unknown',
      };
    })
    .filter((song): song is Song => song !== null);
}

interface SearchResultCardProps {
  kind: SearchResultKind;
  item: Record<string, unknown> & { id?: string | number; name?: string; title?: string };
}

function KindPlaceholder({ kind }: { kind: SearchResultKind }) {
  switch (kind) {
    case 'album':
      return <Disc3 size={48} />;
    case 'playlist':
      return <ListMusic size={48} />;
    case 'artist':
      return <Mic2 size={48} />;
  }
}

export default function SearchResultCard({ kind, item }: SearchResultCardProps) {
  const router = useRouter();
  const [isPlayingLoading, setIsPlayingLoading] = useState(false);
  const { setQueue } = usePlayerStore();

  const title = (typeof item.title === 'string' && item.title) || (typeof item.name === 'string' && item.name) || 'Unknown';
  const sub =
    (typeof item.description === 'string' && item.description) ||
    (typeof item.subtitle === 'string' && item.subtitle) ||
    '';
  const images = item.image;
  const imageUrl =
    Array.isArray(images) && images.length > 0
      ? String(
          (images[images.length - 1] as { link?: string; url?: string })?.link ||
            (images[images.length - 1] as { link?: string; url?: string })?.url ||
            ''
        )
      : '';
  const id = item.id != null ? String(item.id) : '';

  const handleClick = async () => {
    if (!id) return;
    if (kind === 'album') {
      router.push(`/album/${encodeURIComponent(id)}`);
      return;
    }
    if (kind === 'playlist') {
      router.push(`/playlist/${encodeURIComponent(id)}`);
      return;
    }
    if (kind === 'artist') {
      router.push(`/artist/${encodeURIComponent(id)}`);
      return;
    }
  };

  const handleDirectPlay = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!id || isPlayingLoading) return;

    try {
      setIsPlayingLoading(true);
      if (kind === 'playlist') {
        const data = await api.getPlaylist(id);
        const songs = normalizeSongs(data?.songs);
        if (songs.length > 0) {
          setQueue(songs, 0);
        }
      } else if (kind === 'album') {
        const data = await api.getAlbum(id);
        const songs = normalizeSongs(data?.songs);
        if (songs.length > 0) {
          setQueue(songs, 0);
        }
      } else if (kind === 'artist') {
        const data = await api.getArtist(id);
        const songs = Array.isArray(data?.topSongs) ? data.topSongs : [];
        if (songs.length > 0) {
          setQueue(songs, 0);
        }
      }
    } catch (err) {
      console.error('Failed to play directly:', err);
    } finally {
      setIsPlayingLoading(false);
    }
  };

  const showImg = isValidImageUrl(imageUrl) && !imageUrl.includes('jiosaavn.com/_i/');

  return (
    <Card onClick={handleClick}>
      <div className="relative aspect-square mb-4 shadow-lg shadow-black/50 overflow-hidden rounded-md bg-zinc-800 group">
        {showImg ? (
          <Image
            src={imageUrl}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-zinc-800 text-zinc-500">
            <KindPlaceholder kind={kind} />
          </div>
        )}
        <button
          onClick={handleDirectPlay}
          disabled={isPlayingLoading}
          className="absolute bottom-2 right-2 bg-green-500 rounded-full p-3 shadow-xl transition-all duration-300 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 hover:scale-105 active:scale-95 disabled:opacity-80 z-20 cursor-pointer flex items-center justify-center"
          title={`Play ${kind} directly`}
        >
          {isPlayingLoading ? (
            <Loader2 size={20} className="text-black animate-spin" />
          ) : (
            <Play size={20} fill="black" className="text-black ml-0.5" />
          )}
        </button>
      </div>
      <h3 className="font-bold text-base truncate mb-1">{title}</h3>
      <p className="text-zinc-400 text-sm line-clamp-2" title={sub}>
        {sub || (kind === 'album' ? 'Album' : kind === 'playlist' ? 'Playlist' : 'Artist')}
      </p>
    </Card>
  );
}
