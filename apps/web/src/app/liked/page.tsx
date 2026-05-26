'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Heart, Trash2, Play, ListMusic } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useLibraryStore } from '@/store/useLibraryStore';
import { api } from '@/lib/api';
import { buildUrlWithUpdatedParams, parseEnumParam, parsePositiveInt } from '@/lib/urlState';
import { getAuthHref, getCurrentRelativeUrl } from '@/lib/authRedirect';
import SongCard from '@/components/SongCard';
import { Song, usePlayerStore } from '@/store/usePlayerStore';
import { EmptyState } from '@/components/EmptyState';
import { useTerms } from '@/hooks/useTerms';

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
      (Array.isArray(s.primaryArtists)
        ? s.primaryArtists.map((a: any) => typeof a === 'string' ? a : a?.name || '').filter(Boolean).join(', ')
        : '') ||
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
  const { isBrainrotMode } = useTerms();
  return (
    <div className="group bg-zinc-900/40 border border-dashed border-zinc-600 p-4 rounded-md flex flex-col h-full min-h-[280px]">
      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-2 mb-4">
        <p className="text-zinc-500 text-sm">{isBrainrotMode ? "Banished to Ohio 💀" : "Not in catalog"}</p>
        <p className="text-zinc-400 text-xs font-mono break-all px-1" title={saavnId}>
          {saavnId}
        </p>
        <p className="text-zinc-500 text-xs">
          {isBrainrotMode ? "The database no longer streams this. Yeet it from likes." : "The API no longer returns this id. You can remove the like."}
        </p>
      </div>
      <button
        type="button"
        onClick={onRemove}
        className="w-full flex items-center justify-center gap-2 py-2 rounded-md bg-zinc-800 text-zinc-300 hover:bg-red-900/30 hover:text-red-400 text-sm font-medium transition cursor-pointer"
      >
        <Trash2 size={16} />
        {isBrainrotMode ? "Yeet" : "Remove"}
      </button>
    </div>
  );
}

function GuestPrompt({ loginHref }: { loginHref: string }) {
  const { t } = useTerms();
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] space-y-6">
      <Heart size={64} className="text-rose-500 animate-pulse" />
      <h1 className="text-3xl font-extrabold text-white">{t('likedGuestTitle')}</h1>
      <p className="text-zinc-400">{t('likedGuestDesc')}</p>
      <Link
        href={loginHref}
        className="bg-gradient-to-r from-rose-600 to-pink-500 text-white font-bold px-8 py-3 rounded-full hover:scale-105 transition shadow-lg shadow-pink-500/20"
      >
        {t('likedGuestBtn')}
      </Link>
    </div>
  );
}

function LikedSongsContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { likedSongIds, fetchLikedSongs, toggleLike } = useLibraryStore();
  const { setQueue, addSongsToQueue } = usePlayerStore();
  const [entries, setEntries] = useState<LikeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const likedIdsKey = likedSongIds.join(',');
  const page = parsePositiveInt(searchParams.get('page'));
  const sort = parseEnumParam(searchParams.get('sort'), SORT_FIELDS, 'added');
  const order = parseEnumParam(searchParams.get('order'), SORT_ORDERS, 'desc');
  const type = parseEnumParam(searchParams.get('type'), FILTER_TYPES, 'all');
  const { t, isBrainrotMode } = useTerms();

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
        <h1 className="text-3xl font-extrabold text-white">{t('likedTitle')}</h1>
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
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
        <h1 className="text-3xl font-extrabold text-white">{t('likedTitle')}</h1>
        <EmptyState 
          icon={Heart}
          title={t('likedEmptyTitle')}
          description={t('likedEmptyDesc')}
          actionLabel={t('likedEmptyBtn')}
          actionHref="/search"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white">{t('likedTitle')}</h1>
          <p className="text-zinc-400 text-sm mt-1">
            {queueSongs.length} {isBrainrotMode ? "pure tracks synced from the digital web" : `${queueSongs.length === 1 ? 'song' : 'songs'} liked`}{missingCount > 0 ? ` · ${missingCount} ${isBrainrotMode ? "banished to Ohio (stale or removed)" : "unavailable"}` : isBrainrotMode ? ' · maximum aura verified' : ''}
          </p>
        </div>
        
        {queueSongs.length > 0 && (
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => setQueue(queueSongs, 0)}
              className="flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-black font-extrabold px-5 py-3 sm:px-6 sm:py-3 rounded-full hover:scale-105 active:scale-95 transition shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 cursor-pointer"
            >
              <Play size={18} fill="black" className="text-black flex-shrink-0" />
              <span>{t('btnPlayAll')}</span>
            </button>
            <button
              onClick={() => addSongsToQueue(queueSongs)}
              className="flex items-center justify-center gap-2 border border-zinc-700 hover:border-zinc-500 bg-zinc-900/40 hover:bg-zinc-800/40 text-white font-bold p-3 sm:px-5 sm:py-3 rounded-full hover:scale-105 active:scale-95 transition cursor-pointer"
              title={t('btnQueuePlaylist')}
            >
              <ListMusic size={18} className="text-zinc-300 flex-shrink-0" />
              <span className="hidden sm:inline">{t('btnQueuePlaylist')}</span>
            </button>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          {isBrainrotMode ? "Vibe Filters" : "Filters"}
          <select
            value={type}
            onChange={(e) => updateUrl({ type: e.target.value, page: null })}
            className="bg-zinc-800 text-white rounded-md px-2 py-2 text-sm"
          >
            <option value="all">{t('filterAll')} 🌌</option>
            <option value="available">{t('libraryLiked')} 🔥</option>
            <option value="missing">{isBrainrotMode ? "Ohio Missing 💀" : "Unavailable 💀"}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          {isBrainrotMode ? "Rizz Order" : "Sort By"}
          <select
            value={sort}
            onChange={(e) => updateUrl({ sort: e.target.value, page: null })}
            className="bg-zinc-800 text-white rounded-md px-2 py-2 text-sm"
          >
            <option value="added">{isBrainrotMode ? "Rising Aura 📈" : "Date Added 📈"}</option>
            <option value="title">{isBrainrotMode ? "Vibe Name 📝" : "Title 📝"}</option>
            <option value="artist">{isBrainrotMode ? "Cooker 🐐" : "Artist 🐐"}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          {isBrainrotMode ? "Aura Vibe" : "Order"}
          <select
            value={order}
            onChange={(e) => updateUrl({ order: e.target.value, page: null })}
            className="bg-zinc-800 text-white rounded-md px-2 py-2 text-sm"
          >
            <option value="desc">{t('orderDesc')} 📉</option>
            <option value="asc">{t('orderAsc')} 📈</option>
          </select>
        </label>
      </div>
      {sortedEntries.length === 0 && (
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-8 text-center text-zinc-400">
          {isBrainrotMode ? "Zero Aura in search. No liked songs match this vibe." : "No liked songs match your filters."}
        </div>
      )}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 md:gap-6">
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
