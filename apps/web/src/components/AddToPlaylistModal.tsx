'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { useLibraryStore } from '@/store/useLibraryStore';
import { useTerms } from '@/hooks/useTerms';

interface AddToPlaylistModalProps {
  songId: string;
  songName: string;
  onClose: () => void;
}

export const AddToPlaylistModal = ({ songId, songName, onClose }: AddToPlaylistModalProps) => {
  const { playlists, addSongToPlaylist } = useLibraryStore();
  const [isLoading, setIsLoading] = useState(false);
  const { t, isBrainrotMode, getModalAddDesc } = useTerms();

  const handleAddToPlaylist = async (playlistId: string) => {
    setIsLoading(true);
    await addSongToPlaylist(playlistId, songId);
    setIsLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-950 rounded-lg p-6 w-full max-w-sm space-y-4 border border-zinc-800/80 shadow-2xl shadow-emerald-500/5">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-extrabold text-white">
            {t('modalAddTitle')}
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition cursor-pointer">
            <X size={22} />
          </button>
        </div>

        <p className="text-xs text-zinc-400 tracking-wide uppercase font-bold">
          {isBrainrotMode ? (
            <>Transmitting "<span className="text-emerald-400 font-extrabold">{songName}</span>" aura into...</>
          ) : (
            <>Adding "<span className="text-emerald-400 font-extrabold">{songName}</span>" to...</>
          )}
        </p>

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {playlists.length === 0 ? (
            <p className="text-zinc-500 text-xs py-6 text-center italic">{t('modalAddEmpty')}</p>
          ) : (
            playlists.map((playlist) => (
              <button
                key={playlist.id}
                onClick={() => handleAddToPlaylist(playlist.id)}
                disabled={isLoading}
                className="w-full text-left px-4 py-3 rounded-md bg-zinc-900 border border-zinc-800 hover:border-emerald-500/30 transition disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
              >
                <p className="font-semibold text-white group-hover:text-emerald-400 transition">{playlist.name}</p>
                <p className="text-xs text-zinc-500 group-hover:text-zinc-400 transition">
                  {playlist.songs.length} {isBrainrotMode ? "premium bangers" : `${playlist.songs.length === 1 ? 'song' : 'songs'}`}
                </p>
              </button>
            ))
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full px-4 py-2 rounded-full border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-900 font-bold text-sm transition cursor-pointer"
        >
          {t('modalAddCancel')}
        </button>
      </div>
    </div>
  );
};
