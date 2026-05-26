'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Play, Pause, ListMusic, Heart, Plus, Trash2, Share2 } from 'lucide-react';
import { Song, usePlayerStore } from '@/store/usePlayerStore';
import { useLibraryStore } from '@/store/useLibraryStore';

interface ContextMenuProps {
  x: number;
  y: number;
  song: Song;
  onClose: () => void;
  onAddToPlaylist: () => void;
  onRemoveFromPlaylist?: () => void;
}

export const ContextMenu = ({ x, y, song, onClose, onAddToPlaylist, onRemoveFromPlaylist }: ContextMenuProps) => {
  const { currentSong, isPlaying, setCurrentSong, togglePlay, addToQueue, playNext } = usePlayerStore();
  const { isLiked, toggleLike } = useLibraryStore();
  const menuRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState({ top: y, left: x });
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    const url = `${window.location.origin}/?song=${song.id}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => {
        setCopied(false);
        onClose();
      }, 1200);
    });
  };

  const isCurrent = currentSong?.id === song.id;
  const isSongPlaying = isCurrent && isPlaying;
  const liked = isLiked(song.id);

  // Set mounted on client to ensure document is available
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  // Position adjustments to prevent menu overflow at screen edges
  useEffect(() => {
    if (menuRef.current) {
      const menuWidth = menuRef.current.offsetWidth || 210;
      const menuHeight = menuRef.current.offsetHeight || 240;
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;

      let top = y;
      let left = x;

      if (x + menuWidth > windowWidth) {
        left = windowWidth - menuWidth - 10;
      }
      if (y + menuHeight > windowHeight) {
        top = windowHeight - menuHeight - 10;
      }

      setCoords({ top: Math.max(10, top), left: Math.max(10, left) });
    }
  }, [x, y, mounted]);

  const handleAction = (action: () => void) => {
    action();
    onClose();
  };

  if (!mounted) return null;

  return createPortal(
    <div
      ref={menuRef}
      style={{
        top: `${coords.top}px`,
        left: `${coords.left}px`,
      }}
      className="fixed z-50 min-w-[210px] bg-zinc-950/80 backdrop-blur-xl border border-zinc-800/80 shadow-2xl rounded-lg p-1.5 flex flex-col gap-0.5 animate-in fade-in zoom-in-95 duration-100 ease-out text-left"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="px-3 py-2 border-b border-zinc-900 mb-1 text-left">
        <p className="text-sm font-bold text-zinc-100 truncate">{song.name}</p>
        <p className="text-xs text-zinc-400 truncate">{song.primaryArtists}</p>
      </div>

      <button
        onClick={() =>
          handleAction(() => {
            if (isCurrent) {
              togglePlay();
            } else {
              setCurrentSong(song);
            }
          })
        }
        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-zinc-200 hover:text-white hover:bg-emerald-500/20 rounded-md transition text-left cursor-pointer font-medium"
      >
        {isSongPlaying ? (
          <>
            <Pause size={15} className="text-emerald-400" />
            <span>Pause banger</span>
          </>
        ) : (
          <>
            <Play size={15} fill="currentColor" className="text-emerald-400" />
            <span>Play banger</span>
          </>
        )}
      </button>

      <button
        onClick={() => handleAction(() => playNext(song))}
        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-zinc-200 hover:text-white hover:bg-zinc-800/60 rounded-md transition text-left cursor-pointer"
      >
        <ListMusic size={15} className="text-zinc-400" />
        <span>Play next</span>
      </button>

      <button
        onClick={() => handleAction(() => addToQueue(song))}
        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-zinc-200 hover:text-white hover:bg-zinc-800/60 rounded-md transition text-left cursor-pointer"
      >
        <ListMusic size={15} className="text-zinc-400" />
        <span>Add to queue</span>
      </button>

      <button
        onClick={() => handleAction(() => void toggleLike(song.id))}
        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-zinc-200 hover:text-white hover:bg-zinc-800/60 rounded-md transition text-left cursor-pointer"
      >
        <Heart
          size={15}
          className={liked ? 'text-rose-500 fill-rose-500' : 'text-zinc-400'}
        />
        <span>{liked ? 'Remove from Liked' : 'Save to Liked'}</span>
      </button>

      <button
        onClick={() => {
          onClose();
          onAddToPlaylist();
        }}
        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-zinc-200 hover:text-white hover:bg-zinc-800/60 rounded-md transition text-left cursor-pointer"
      >
        <Plus size={15} className="text-zinc-400" />
        <span>Add to playlist</span>
      </button>

      <button
        onClick={handleShare}
        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-zinc-200 hover:text-white hover:bg-zinc-800/60 rounded-md transition text-left cursor-pointer"
      >
        <Share2 size={15} className={copied ? "text-emerald-400" : "text-zinc-400"} />
        <span>{copied ? 'Link copied! ✨' : 'Share song'}</span>
      </button>

      {onRemoveFromPlaylist && (
        <button
          onClick={() => handleAction(onRemoveFromPlaylist)}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-md transition text-left cursor-pointer font-medium border-t border-zinc-900 mt-1 pt-2"
        >
          <Trash2 size={15} className="text-rose-400" />
          <span>Remove from playlist</span>
        </button>
      )}
    </div>,
    document.body
  );
};
