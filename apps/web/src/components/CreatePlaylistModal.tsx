'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { useLibraryStore } from '@/store/useLibraryStore';

interface CreatePlaylistModalProps {
  onClose: () => void;
}

export function CreatePlaylistModal({ onClose }: CreatePlaylistModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { createPlaylist } = useLibraryStore();

  const handleCreate = async () => {
    if (!name.trim()) return;
    setIsLoading(true);
    await createPlaylist(name, description);
    setIsLoading(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-zinc-900 rounded-lg p-6 w-full max-w-md space-y-4 border border-zinc-800 shadow-2xl">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold">Create Playlist</h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition">
            <X size={24} />
          </button>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-zinc-500">Name</label>
            <input
              type="text"
              placeholder="Playlist name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-800 text-white rounded-md px-3 py-2 border border-zinc-700 focus:border-white focus:outline-none transition"
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase text-zinc-500">Description (optional)</label>
            <textarea
              placeholder="Give your playlist a description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-zinc-800 text-white rounded-md px-3 py-2 border border-zinc-700 focus:border-white focus:outline-none resize-none h-24 transition"
            />
          </div>
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-full text-sm font-bold hover:bg-zinc-800 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim() || isLoading}
            className="px-8 py-2 rounded-full bg-white text-black font-bold hover:scale-105 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Creating...' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  );
}
