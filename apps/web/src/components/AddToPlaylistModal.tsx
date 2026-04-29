'use client';

import { useState } from 'react';
import { X, Plus } from 'lucide-react';
import { useLibraryStore } from '@/store/useLibraryStore';

interface AddToPlaylistModalProps {
  songId: string;
  songName: string;
  onClose: () => void;
}

export const AddToPlaylistModal = ({ songId, songName, onClose }: AddToPlaylistModalProps) => {
  const { playlists, addSongToPlaylist } = useLibraryStore();
  const [isLoading, setIsLoading] = useState(false);

  const handleAddToPlaylist = async (playlistId: string) => {
    setIsLoading(true);
    await addSongToPlaylist(playlistId, songId);
    setIsLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-zinc-900 rounded-lg p-6 w-full max-w-sm space-y-4 border border-zinc-800">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Add to Playlist</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <p className="text-sm text-zinc-400">
          Adding "<span className="text-white font-medium">{songName}</span>" to...
        </p>

        <div className="space-y-2 max-h-64 overflow-y-auto">
          {playlists.length === 0 ? (
            <p className="text-zinc-500 text-sm py-4 text-center">No playlists yet. Create one in your Library!</p>
          ) : (
            playlists.map((playlist) => (
              <button
                key={playlist.id}
                onClick={() => handleAddToPlaylist(playlist.id)}
                disabled={isLoading}
                className="w-full text-left px-4 py-3 rounded-md bg-zinc-800 hover:bg-zinc-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <p className="font-medium">{playlist.name}</p>
                <p className="text-xs text-zinc-400">{playlist.songs.length} songs</p>
              </button>
            ))
          )}
        </div>

        <button
          onClick={onClose}
          className="w-full px-4 py-2 rounded-md bg-zinc-800 hover:bg-zinc-700 transition"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
