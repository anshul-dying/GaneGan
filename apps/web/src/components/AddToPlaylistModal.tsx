'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useLibraryStore } from '@/store/useLibraryStore';
import { useTerms } from '@/hooks/useTerms';

interface AddToPlaylistModalProps {
  songId?: string;
  songName?: string;
  songIds?: string[];
  playlistName?: string;
  onClose: () => void;
}

export const AddToPlaylistModal = ({ songId, songName, songIds, playlistName, onClose }: AddToPlaylistModalProps) => {
  const { playlists, addSongToPlaylist, addSongsToPlaylist, createPlaylist } = useLibraryStore();
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { t, isBrainrotMode } = useTerms();

  useEffect(() => {
    let active = true;
    requestAnimationFrame(() => {
      if (active) setMounted(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleAddToPlaylist = async (playlistId: string) => {
    setIsLoading(true);
    if (songIds && songIds.length > 0) {
      await addSongsToPlaylist(playlistId, songIds);
    } else if (songId) {
      await addSongToPlaylist(playlistId, songId);
    }
    setIsLoading(false);
    onClose();
  };

  const handleCreateAndAdd = async () => {
    if (!playlistName || !songIds || songIds.length === 0) return;
    setIsLoading(true);
    const newPlaylist = await createPlaylist(playlistName, `Imported playlist: ${playlistName}`);
    if (newPlaylist) {
      await addSongsToPlaylist(newPlaylist.id, songIds);
    }
    setIsLoading(false);
    onClose();
  };

  if (!mounted) return null;

  return createPortal(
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
          {songIds && songIds.length > 0 ? (
            isBrainrotMode ? (
              <>Transmitting playlist "<span className="text-emerald-400 font-extrabold">{playlistName}</span>" aura into...</>
            ) : (
              <>Adding songs from "<span className="text-emerald-400 font-extrabold">{playlistName}</span>" to...</>
            )
          ) : (
            isBrainrotMode ? (
              <>Transmitting "<span className="text-emerald-400 font-extrabold">{songName}</span>" aura into...</>
            ) : (
              <>Adding "<span className="text-emerald-400 font-extrabold">{songName}</span>" to...</>
            )
          )}
        </p>

        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          {songIds && songIds.length > 0 && playlistName && (
            <button
              onClick={handleCreateAndAdd}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-md bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-emerald-500/30 hover:border-emerald-500 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 font-extrabold text-sm transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <span>{t('btnCreateAndImport')}</span>
            </button>
          )}

          {songIds && songIds.length > 0 && playlists.length > 0 && (
            <div className="flex items-center gap-2 py-1">
              <div className="h-px bg-zinc-850 flex-1" />
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-bold px-1">
                {t('lblMergeDivider')}
              </span>
              <div className="h-px bg-zinc-850 flex-1" />
            </div>
          )}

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
    </div>,
    document.body
  );
};
