'use client';

import Image from 'next/image';
import { Play, Disc3, ListMusic, Mic2 } from 'lucide-react';
import { api } from '@/lib/api';
import { usePlayerStore, type Song } from '@/store/usePlayerStore';

export type SearchResultKind = 'album' | 'playlist' | 'artist';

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

  const playFromSongs = (songs: unknown) => {
    if (!Array.isArray(songs) || songs.length === 0) return;
    setQueue(songs as Song[], 0);
  };

  const handleClick = async () => {
    if (!id) return;
    try {
      if (kind === 'album') {
        const data = await api.getAlbum(id);
        playFromSongs(data?.songs);
        return;
      }
      if (kind === 'playlist') {
        const data = await api.getPlaylist(id);
        playFromSongs(data?.songs);
        return;
      }
      if (kind === 'artist') {
        const data = await api.getArtist(id);
        playFromSongs(data?.topSongs);
        return;
      }
    } catch (e) {
      console.error('SearchResultCard play failed', e);
    }
  };

  const showImg = imageUrl && !imageUrl.includes('jiosaavn.com/_i/');

  return (
    <div
      className="group bg-zinc-900/40 hover:bg-zinc-800 p-4 rounded-md transition-all duration-300 cursor-pointer relative"
      onClick={handleClick}
    >
      <div className="relative aspect-square mb-4 shadow-lg shadow-black/50 overflow-hidden rounded-md bg-zinc-800">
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
        <div className="absolute bottom-2 right-2 bg-green-500 rounded-full p-3 shadow-xl transition-all duration-300 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100">
          <Play size={20} fill="black" className="text-black ml-0.5" />
        </div>
      </div>
      <h3 className="font-bold text-base truncate mb-1">{title}</h3>
      <p className="text-zinc-400 text-sm line-clamp-2" title={sub}>
        {sub || (kind === 'album' ? 'Album' : kind === 'playlist' ? 'Playlist' : 'Artist')}
      </p>
    </div>
  );
}
