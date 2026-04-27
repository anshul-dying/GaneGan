'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart, Trash2 } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useLibraryStore } from '@/store/useLibraryStore';
import { api } from '@/lib/api';
import SongCard from '@/components/SongCard';
import { Song } from '@/store/usePlayerStore';

function songIdString(v: unknown): string | null {
  if (typeof v === 'string' && v.length > 0) return v;
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  return null;
}

function normalizeSong(raw: unknown): Song | null {
  if (!raw || typeof raw !== 'object') return null;
  const s = raw as Record<string, unknown>;
  const id = songIdString(s.id);
  if (!id) return null;
  return {
    ...(s as unknown as Song),
    id,
    name: (typeof s.name === 'string' && s.name) || (typeof s.title === 'string' ? s.title : 'Unknown'),
    primaryArtists:
      (typeof s.primaryArtists === 'string' && s.primaryArtists) ||
      (typeof s.subtitle === 'string' ? s.subtitle : 'Unknown'),
  };
}

type LikeEntry = { saavnId: string; song: Song | null };

function UnavailableLikedCard({ saavnId, onRemove }: { saavnId: string; onRemove: () => void }) {
  return (
    <div className="group bg-zinc-900/40 border border-dashed border-zinc-600 p-4 rounded-md flex flex-col h-full min-h-[280px]">
      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-2 mb-4">
        <p className="text-zinc-500 text-sm">Not in catalog</p>
        <p className="text-zinc-400 text-xs font-mono break-all px-1" title={saavnId}>
          {saavnId}
        </p>
        <p className="text-zinc-500 text-xs">The API no longer returns this id. You can remove the like.</p>
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="w-full flex items-center justify-center gap-2 py-2 rounded-md bg-zinc-800 text-zinc-300 hover:bg-red-900/30 hover:text-red-400 text-sm font-medium transition"
      >
        <Trash2 size={16} />
        Remove
      </button>
    </div>
  );
}

function GuestPrompt() {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] space-y-6">
      <Heart size={64} className="text-zinc-600" />
      <h1 className="text-3xl font-bold">Liked songs</h1>
      <p className="text-zinc-400">Log in to see songs you have liked.</p>
      <Link
        href="/login"
        className="bg-white text-black font-bold px-8 py-3 rounded-full hover:scale-105 transition"
      >
        Log in
      </Link>
    </div>
  );
}

function LikedSongsContent() {
  const { likedSongIds, fetchLikedSongs, toggleLike } = useLibraryStore();
  const [entries, setEntries] = useState<LikeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const likedIdsKey = likedSongIds.join(',');

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      await fetchLikedSongs();
      if (cancelled) return;

      const ids = useLibraryStore.getState().likedSongIds;
      if (ids.length === 0) {
        setEntries([]);
        setLoading(false);
        return;
      }

      const rows = await Promise.all(
        ids.map(async (saavnId): Promise<LikeEntry> => {
          try {
            const raw = await api.getSongDetails(saavnId);
            const song = normalizeSong(raw);
            return { saavnId, song };
          } catch {
            return { saavnId, song: null };
          }
        })
      );

      if (cancelled) return;
      setEntries(rows);
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
  }, [fetchLikedSongs, likedIdsKey]);

  const loadedSongs = entries.filter((e): e is { saavnId: string; song: Song } => e.song !== null).map((e) => e.song);
  const missingCount = entries.filter((e) => e.song === null).length;

  if (loading) {
    return (
      <div className="flex flex-col space-y-6">
        <h1 className="text-3xl font-bold">Liked songs</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-zinc-900/40 p-4 rounded-md animate-pulse">
              <div className="aspect-square bg-zinc-800 rounded-md mb-4" />
              <div className="h-4 bg-zinc-800 rounded w-3/4 mb-2" />
              <div className="h-3 bg-zinc-800 rounded w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (likedSongIds.length === 0) {
    return (
      <div className="flex flex-col space-y-6">
        <h1 className="text-3xl font-bold">Liked songs</h1>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-10 text-center">
          <p className="text-zinc-400 mb-4">You have not liked any songs yet. Use the heart on the player while a track is playing.</p>
          <Link href="/search" className="text-green-500 font-semibold hover:underline">
            Search for music
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Liked songs</h1>
        <p className="text-zinc-400 text-sm mt-1">
          {loadedSongs.length} playing from catalog
          {missingCount > 0 ? ` · ${missingCount} not found (stale or removed on Saavn)` : ''}
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {entries.map(({ saavnId, song }) => {
          if (song) {
            const indexInQueue = loadedSongs.findIndex((s) => s.id === song.id);
            return (
              <SongCard
                key={saavnId}
                song={song}
                songs={loadedSongs}
                index={indexInQueue >= 0 ? indexInQueue : 0}
              />
            );
          }
          return (
            <UnavailableLikedCard
              key={saavnId}
              saavnId={saavnId}
              onRemove={() => {
                void toggleLike(saavnId);
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function LikedSongsPage() {
  const { user } = useAuthStore();
  if (!user) {
    return <GuestPrompt />;
  }
  return <LikedSongsContent />;
}
