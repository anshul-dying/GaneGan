'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useLibraryStore } from '@/store/useLibraryStore';
import { Library as LibraryIcon, Heart, PlusCircle } from 'lucide-react';
import Link from 'next/link';

export default function Library() {
  const { user } = useAuthStore();
  const { likedSongIds, fetchLikedSongs } = useLibraryStore();

  useEffect(() => {
    if (user) {
      void fetchLikedSongs();
    }
  }, [user, fetchLikedSongs]);

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-6">
        <LibraryIcon size={64} className="text-zinc-600" />
        <h1 className="text-3xl font-bold">Enjoy your Library</h1>
        <p className="text-zinc-400">Log in to see your liked songs and playlists.</p>
        <Link 
          href="/login"
          className="bg-white text-black font-bold px-8 py-3 rounded-full hover:scale-105 transition"
        >
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Your Library</h1>
      
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        <Link href="/liked" className="bg-gradient-to-br from-indigo-700 to-indigo-400 aspect-square rounded-md p-6 flex flex-col justify-end group cursor-pointer shadow-lg hover:shadow-black/50 transition relative overflow-hidden">
          <div className="absolute top-4 right-4 bg-white/20 p-3 rounded-full opacity-0 group-hover:opacity-100 transition duration-300">
            <Heart size={24} fill="white" className="text-white" />
          </div>
          <h2 className="text-2xl font-bold">Liked Songs</h2>
          <p className="text-sm text-white/80">
            {likedSongIds.length} liked song{likedSongIds.length === 1 ? '' : 's'}
          </p>
        </Link>

        {/* Create Playlist placeholder */}
        <div className="bg-zinc-900 aspect-square rounded-md p-6 flex flex-col items-center justify-center space-y-4 border border-zinc-800 border-dashed hover:border-zinc-600 transition cursor-pointer group">
          <div className="bg-zinc-800 p-4 rounded-full group-hover:bg-zinc-700 transition">
            <PlusCircle size={32} className="text-zinc-400 group-hover:text-white" />
          </div>
          <span className="font-semibold text-zinc-400 group-hover:text-white">Create Playlist</span>
        </div>
      </div>
    </div>
  );
}
