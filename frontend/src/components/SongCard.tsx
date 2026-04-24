'use client';

import { Play } from 'lucide-react';
import Image from 'next/image';
import { Song, usePlayerStore } from '@/store/usePlayerStore';

interface SongCardProps {
  song: Song;
  songs?: Song[];
  index?: number;
}

const SongCard = ({ song, songs, index }: SongCardProps) => {
  const { setCurrentSong, setQueue, isPlaying, currentSong, togglePlay } = usePlayerStore();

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

  const imageUrl = song.image ? (song.image[song.image.length - 1]?.link || song.image[song.image.length - 1]?.url || '') : '';

  return (
    <div 
      className="group bg-zinc-900/40 hover:bg-zinc-800 p-4 rounded-md transition-all duration-300 cursor-pointer relative"
      onClick={handlePlay}
    >
      <div className="relative aspect-square mb-4 shadow-lg shadow-black/50 overflow-hidden rounded-md">
        {imageUrl && (
          <Image 
            src={imageUrl} 
            alt={song.name} 
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
          />
        )}
        <div className={`absolute bottom-2 right-2 bg-green-500 rounded-full p-3 shadow-xl transition-all duration-300 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 ${isCurrent && isPlaying ? 'opacity-100 translate-y-0' : ''}`}>
          <Play size={20} fill="black" className="text-black ml-0.5" />
        </div>
      </div>
      <h3 className="font-bold text-base truncate mb-1">{song.name}</h3>
      <p className="text-zinc-400 text-sm truncate">{song.primaryArtists}</p>
    </div>
  );
};

export default SongCard;
