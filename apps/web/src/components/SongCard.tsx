'use client';

import { useState } from 'react';
import { Play, ListMusic, Plus, Heart } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Song, usePlayerStore } from '@/store/usePlayerStore';
import { Card } from '@repo/ui';
import { AddToPlaylistModal } from './AddToPlaylistModal';
import { useLibraryStore } from '@/store/useLibraryStore';
import { isValidImageUrl } from '@/lib/utils';
import { useContextMenu } from '@/hooks/useContextMenu';
import { ContextMenu } from './ContextMenu';

interface SongCardProps {
  song: Song;
  songs?: Song[];
  index?: number;
  priority?: boolean;
}

const SongCard = ({ song, songs, index, priority }: SongCardProps) => {
  const { addToQueue, setCurrentSong, setQueue, isPlaying, currentSong, togglePlay } = usePlayerStore();
  const { toggleLike, isLiked } = useLibraryStore();
  const [showAddToPlaylist, setShowAddToPlaylist] = useState(false);
  const { contextMenu, bind, closeMenu } = useContextMenu();

  const handlePlay = () => {
    if (currentSong?.id === song.id) {
      togglePlay();
    } else {
      if (songs && index !== undefined) {
        setQueue(songs, index);
      } else {
        setCurrentSong(song);
      }
    }
  };

  const isCurrent = currentSong?.id === song.id;

  let imageUrl = song.image ? (song.image[song.image.length - 1]?.link || song.image[song.image.length - 1]?.url || '') : '';
  
  if (!isValidImageUrl(imageUrl) || imageUrl.includes('jiosaavn.com/_i/')) {
    imageUrl = '';
  }

  return (
    <>
      <Card onClick={handlePlay} {...bind}>
        <div className="relative aspect-square mb-4 shadow-lg shadow-black/50 overflow-hidden rounded-md bg-zinc-800 group">
          {imageUrl ? (
            <Image 
              src={imageUrl} 
              alt={song.name} 
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover"
              priority={priority}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-zinc-800 text-zinc-500">
              <ListMusic size={48} />
            </div>
          )}
          <div className={`absolute bottom-2 right-2 bg-green-500 rounded-full p-3 shadow-xl transition-all duration-300 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 ${isCurrent && isPlaying ? 'opacity-100 translate-y-0' : ''}`}>
            <Play size={20} fill="black" className="text-black ml-0.5" />
          </div>
          <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition duration-300 z-10">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowAddToPlaylist(true);
              }}
              className="bg-black/60 hover:bg-black/80 rounded-full p-2 hover:scale-105 transition"
              title="Add to playlist"
            >
              <Plus size={16} className="text-white" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                addToQueue(song);
              }}
              className="bg-black/60 hover:bg-black/80 rounded-full p-2 hover:scale-105 transition"
              title="Add to queue"
            >
              <ListMusic size={16} className="text-white" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                void toggleLike(song.id);
              }}
              className="bg-black/60 hover:bg-black/80 rounded-full p-2 hover:scale-105 transition"
              title={isLiked(song.id) ? "Unlike" : "Like"}
            >
              <Heart 
                size={16} 
                className={isLiked(song.id) ? "text-rose-500 fill-rose-500" : "text-white"} 
              />
            </button>
          </div>
        </div>
        <h3 className="font-bold text-base truncate mb-1">{song.name}</h3>
        <div className="text-zinc-400 text-sm truncate">
          {song.artists?.primary?.length > 0 ? (
            song.artists.primary.map((artist, i) => (
              <span key={artist.id}>
                <Link 
                  href={`/artist/${artist.id}`}
                  onClick={(e) => e.stopPropagation()}
                  prefetch={false}
                  className="hover:underline hover:text-white transition"
                >
                  {artist.name}
                </Link>
                {i < song.artists.primary.length - 1 ? ', ' : ''}
              </span>
            ))
          ) : (
            song.primaryArtists
          )}
        </div>
      </Card>
      {showAddToPlaylist && (
        <AddToPlaylistModal 
          songId={song.id} 
          songName={song.name} 
          onClose={() => setShowAddToPlaylist(false)} 
        />
      )}
      {contextMenu.visible && (
        <ContextMenu 
          x={contextMenu.x} 
          y={contextMenu.y} 
          song={song} 
          onClose={closeMenu} 
          onAddToPlaylist={() => setShowAddToPlaylist(true)} 
        />
      )}
    </>
  );
};

export default SongCard;
