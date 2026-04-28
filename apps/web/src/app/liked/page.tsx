'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Heart, Trash2 } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useLibraryStore } from '@/store/useLibraryStore';
import { api } from '@/lib/api';
import { buildUrlWithUpdatedParams, parseEnumParam, parsePositiveInt } from '@/lib/urlState';
import { getAuthHref, getCurrentRelativeUrl } from '@/lib/authRedirect';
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
type LikedSortField = 'added' | 'title' | 'artist';
type LikedOrder = 'asc' | 'desc';
type LikedFilterType = 'all' | 'available' | 'missing';

const SORT_FIELDS: readonly LikedSortField[] = ['added', 'title', 'artist'];
const SORT_ORDERS: readonly LikedOrder[] = ['asc', 'desc'];
const FILTER_TYPES: readonly LikedFilterType[] = ['all', 'available', 'missing'];
const PAGE_SIZE = 15;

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

function GuestPrompt({ loginHref }: { loginHref: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] space-y-6">
      <Heart size={64} className="text-zinc-600" />
      <h1 className="text-3xl font-bold">Liked songs</h1>
      <p className="text-zinc-400">Log in to see songs you have liked.</p>
      <Link
        href={loginHref}
        className="bg-white text-black font-bold px-8 py-3 rounded-full hover:scale-105 transition"
      >
        Log in
      </Link>
    </div>
  );
}

function LikedSongsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { likedSongIds, fetchLikedSongs, toggleLike } = useLibraryStore();
  const [entries, setEntries] = useState<LikeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const likedIdsKey = likedSongIds.join(',');
  const page = parsePositiveInt(searchParams.get('page'));
  const sort = parseEnumParam(searchParams.get('sort'), SORT_FIELDS, 'added');
  const order = parseEnumParam(searchParams.get('order'), SORT_ORDERS, 'desc');
  const type = parseEnumParam(searchParams.get('type'), FILTER_TYPES, 'all');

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

  const updateUrl = (updates: Record<string, string | null>) => {
    const nextUrl = buildUrlWithUpdatedParams(pathname, searchParams, updates);
    router.push(nextUrl);
  };

  const sortedEntries = useMemo(() => {
    const withIndex = entries
      .map((entry, originalIndex) => ({ entry, originalIndex }))
      .filter(({ entry }) => {
        if (type === 'available') return entry.song !== null;
        if (type === 'missing') return entry.song === null;
        return true;
      });

    const direction = order === 'asc' ? 1 : -1;
    withIndex.sort((a, b) => {
      if (sort === 'added') {
        return (a.originalIndex - b.originalIndex) * direction;
      }

      const aSong = a.entry.song;
      const bSong = b.entry.song;
      if (sort === 'artist') {
        const aArtist = (aSong?.primaryArtists ?? '').toLowerCase();
        const bArtist = (bSong?.primaryArtists ?? '').toLowerCase();
        return aArtist.localeCompare(bArtist) * direction;
      }

      const aTitle = (aSong?.name ?? a.entry.saavnId).toLowerCase();
      const bTitle = (bSong?.name ?? b.entry.saavnId).toLowerCase();
      return aTitle.localeCompare(bTitle) * direction;
    });

    return withIndex.map(({ entry }) => entry);
  }, [entries, order, sort, type]);

  const queueSongs = useMemo(
    () => sortedEntries.filter((e): e is { saavnId: string; song: Song } => e.song !== null).map((e) => e.song),
    [sortedEntries]
  );
  const totalPages = Math.max(1, Math.ceil(sortedEntries.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageEntries = sortedEntries.slice(pageStart, pageStart + PAGE_SIZE);
  const missingCount = entries.filter((e) => e.song === null).length;

  useEffect(() => {
    if (currentPage !== page) {
      const nextUrl = buildUrlWithUpdatedParams(pathname, searchParams, {
        page: currentPage > 1 ? String(currentPage) : null,
      });
      router.replace(nextUrl);
    }
  }, [currentPage, page, pathname, router, searchParams]);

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
          {queueSongs.length} playing from catalog
          {missingCount > 0 ? ` · ${missingCount} not found (stale or removed on Saavn)` : ''}
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          Type
          <select
            value={type}
            onChange={(e) => updateUrl({ type: e.target.value, page: null })}
            className="bg-zinc-800 text-white rounded-md px-2 py-2 text-sm"
          >
            <option value="all">All</option>
            <option value="available">Available</option>
            <option value="missing">Missing</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          Sort
          <select
            value={sort}
            onChange={(e) => updateUrl({ sort: e.target.value, page: null })}
            className="bg-zinc-800 text-white rounded-md px-2 py-2 text-sm"
          >
            <option value="added">Added</option>
            <option value="title">Title</option>
            <option value="artist">Artist</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          Order
          <select
            value={order}
            onChange={(e) => updateUrl({ order: e.target.value, page: null })}
            className="bg-zinc-800 text-white rounded-md px-2 py-2 text-sm"
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </label>
      </div>
      {sortedEntries.length === 0 && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-8 text-center text-zinc-400">
          No liked songs match this filter.
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {pageEntries.map(({ saavnId, song }) => {
          if (song) {
            const indexInQueue = queueSongs.findIndex((s) => s.id === song.id);
            return (
              <SongCard
                key={saavnId}
                song={song}
                songs={queueSongs}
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
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <p className="text-zinc-400">
            Page {currentPage} of {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateUrl({ page: currentPage > 2 ? String(currentPage - 1) : null })}
              disabled={currentPage === 1}
              className="rounded-md bg-zinc-800 px-3 py-2 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-700 transition"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => updateUrl({ page: String(currentPage + 1) })}
              disabled={currentPage === totalPages}
              className="rounded-md bg-zinc-800 px-3 py-2 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-zinc-700 transition"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function LikedSongsPageContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user } = useAuthStore();
  const loginHref = getAuthHref('/login', getCurrentRelativeUrl(pathname, searchParams));
  if (!user) {
    return <GuestPrompt loginHref={loginHref} />;
  }
  return <LikedSongsContent />;
}

export default function LikedSongsPage() {
  return (
    <Suspense fallback={<div className="text-zinc-400">Loading liked songs...</div>}>
      <LikedSongsPageContent />
    </Suspense>
  );
}
