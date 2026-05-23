'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useLibraryStore } from '@/store/useLibraryStore';
import { Library as LibraryIcon, Heart, PlusCircle, Trash2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { buildUrlWithUpdatedParams, parseEnumParam, parsePositiveInt } from '@/lib/urlState';
import { getAuthHref, getCurrentRelativeUrl } from '@/lib/authRedirect';
import { CreatePlaylistModal } from '@/components/CreatePlaylistModal';
import { EmptyState } from '@/components/EmptyState';
import { useTerms } from '@/hooks/useTerms';
import { api } from '@/lib/api';

type LibrarySortField = 'title' | 'count';
type LibraryOrder = 'asc' | 'desc';
type LibraryFilterType = 'all' | 'liked' | 'playlist';

const SORT_FIELDS: readonly LibrarySortField[] = ['title', 'count'];
const SORT_ORDERS: readonly LibraryOrder[] = ['asc', 'desc'];
const FILTER_TYPES: readonly LibraryFilterType[] = ['all', 'liked', 'playlist'];
const PAGE_SIZE = 6;

type LibraryItem = {
  id: string;
  title: string;
  type: Exclude<LibraryFilterType, 'all'>;
  count: number;
  isCreating?: boolean;
};

function GuestPrompt({ loginHref }: { loginHref: string }) {
  const { t } = useTerms();
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] space-y-6">
      <LibraryIcon size={64} className="text-emerald-500 animate-bounce" />
      <h1 className="text-3xl font-extrabold text-white">{t('libraryGuestTitle')}</h1>
      <p className="text-zinc-400">{t('libraryGuestDesc')}</p>
      <Link
        href={loginHref}
        className="bg-white text-black font-bold px-8 py-3 rounded-full hover:scale-105 transition shadow-lg shadow-white/10"
      >
        {t('libraryGuestBtn')}
      </Link>
    </div>
  );
}

interface PlaylistCardProps {
  playlist: { id: string; name: string; songs: { saavnId: string }[] };
  deletePlaylist: (id: string) => Promise<void>;
  isBrainrotMode: boolean;
  t: (key: any) => string;
}

function PlaylistCard({ playlist, deletePlaylist, isBrainrotMode, t }: PlaylistCardProps) {
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    if (!playlist.songs || playlist.songs.length === 0) return;
    const firstSongId = playlist.songs[0].saavnId;
    
    let active = true;
    api.getSongDetails(firstSongId).then((songDetail) => {
      if (!active || !songDetail) return;
      const images = songDetail.image;
      const url = Array.isArray(images) && images.length > 0
        ? String(
            (images[images.length - 1] as { link?: string; url?: string })?.link ||
              (images[images.length - 1] as { link?: string; url?: string })?.url ||
              ''
          )
        : '';
      setImageUrl(url);
    }).catch((err) => {
      console.error("Failed to load playlist song image:", err);
    });

    return () => {
      active = false;
    };
  }, [playlist]);

  return (
    <Link
      href={`/playlist/${playlist.id}`}
      className="aspect-square rounded-md flex flex-col justify-end group cursor-pointer shadow-lg hover:shadow-black/50 transition relative overflow-hidden bg-zinc-900 border border-zinc-800"
    >
      {imageUrl ? (
        <>
          <Image
            src={imageUrl}
            alt={playlist.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover absolute inset-0 w-full h-full opacity-40 group-hover:scale-105 group-hover:opacity-60 transition duration-500 z-0"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent z-1" />
        </>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-700 to-cyan-500 z-0" />
      )}

      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          deletePlaylist(playlist.id);
        }}
        className="absolute top-4 right-4 bg-black/60 p-2 rounded-full opacity-0 group-hover:opacity-100 transition duration-300 hover:bg-rose-600 z-10 cursor-pointer"
        title={`${t('playlistDelete')} 🗑️`}
      >
        <Trash2 size={16} className="text-white" />
      </button>

      <div className="p-6 relative z-10">
        <h2 className="text-2xl font-bold text-white drop-shadow-md truncate">{playlist.name}</h2>
        <p className="text-sm text-white/80 font-medium drop-shadow">
          {playlist.songs.length} {isBrainrotMode ? `rizz banger${playlist.songs.length === 1 ? '' : 's'}` : `song${playlist.songs.length === 1 ? '' : 's'}`}
        </p>
      </div>
    </Link>
  );
}

function LibraryContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user } = useAuthStore();
  const { likedSongIds, playlists, fetchLikedSongs, fetchPlaylists, deletePlaylist } = useLibraryStore();
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false);
  const { t, isBrainrotMode } = useTerms();
  const page = parsePositiveInt(searchParams.get('page'));
  const sort = parseEnumParam(searchParams.get('sort'), SORT_FIELDS, 'title');
  const order = parseEnumParam(searchParams.get('order'), SORT_ORDERS, 'asc');
  const type = parseEnumParam(searchParams.get('type'), FILTER_TYPES, 'all');
  const loginHref = getAuthHref('/login', getCurrentRelativeUrl(pathname, searchParams));

  useEffect(() => {
    if (user) {
      void fetchLikedSongs();
      void fetchPlaylists();
    }
  }, [user, fetchLikedSongs, fetchPlaylists]);

  const updateUrl = (updates: Record<string, string | null>) => {
    const nextUrl = buildUrlWithUpdatedParams(pathname, searchParams, updates);
    router.push(nextUrl);
  };

  const sortedItems = useMemo(() => {
    const items: LibraryItem[] = [
      {
        id: 'liked',
        title: t('libraryLiked'),
        type: 'liked',
        count: likedSongIds.length,
      },
      ...playlists.map((p) => ({
        id: p.id,
        title: p.name,
        type: 'playlist' as const,
        count: p.songs.length,
      })),
      {
        id: 'create-playlist',
        title: t('btnCreatePlaylist'),
        type: 'playlist',
        count: 0,
        isCreating: true,
      },
    ];

    const filtered = items.filter((item) => type === 'all' || item.type === type);
    const direction = order === 'asc' ? 1 : -1;
    filtered.sort((a, b) => {
      if (sort === 'count') return (a.count - b.count) * direction;
      return a.title.localeCompare(b.title) * direction;
    });
    return filtered;
  }, [likedSongIds.length, playlists, order, sort, type, t]);

  const totalPages = Math.max(1, Math.ceil(sortedItems.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageItems = sortedItems.slice(pageStart, pageStart + PAGE_SIZE);

  useEffect(() => {
    if (currentPage !== page) {
      const nextUrl = buildUrlWithUpdatedParams(pathname, searchParams, {
        page: currentPage > 1 ? String(currentPage) : null,
      });
      router.replace(nextUrl);
    }
  }, [currentPage, page, pathname, router, searchParams]);

  if (!user) {
    return <GuestPrompt loginHref={loginHref} />;
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold text-white">{t('libraryTitle')}</h1>
      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-zinc-800 bg-zinc-900/40 p-3">
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          {isBrainrotMode ? "Vibe Filters" : "Filters"}
          <select
            value={type}
            onChange={(e) => updateUrl({ type: e.target.value, page: null })}
            className="bg-zinc-800 text-white rounded-md px-2 py-2 text-sm"
          >
            <option value="all">{t('filterAll')} 🌌</option>
            <option value="liked">{t('libraryLiked')} 🔥</option>
            <option value="playlist">{t('filterPlaylists')} 🧪</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          {isBrainrotMode ? "Rizz Order" : "Sort By"}
          <select
            value={sort}
            onChange={(e) => updateUrl({ sort: e.target.value, page: null })}
            className="bg-zinc-800 text-white rounded-md px-2 py-2 text-sm"
          >
            <option value="title">{t('sortName')}</option>
            <option value="count">{t('sortCount')}</option>
          </select>
        </label>
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          {isBrainrotMode ? "Aura Vibe" : "Order"}
          <select
            value={order}
            onChange={(e) => updateUrl({ order: e.target.value, page: null })}
            className="bg-zinc-800 text-white rounded-md px-2 py-2 text-sm"
          >
            <option value="asc">{t('orderAsc')} 📈</option>
            <option value="desc">{t('orderDesc')} 📉</option>
          </select>
        </label>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {pageItems.map((item) => {
          if (item.id === 'liked') {
            return (
              <Link
                key={item.id}
                href="/liked"
                className="bg-gradient-to-br from-rose-700 to-pink-500 aspect-square rounded-md p-6 flex flex-col justify-end group cursor-pointer shadow-lg hover:shadow-black/50 transition relative overflow-hidden"
              >
                <div className="absolute top-4 right-4 bg-white/20 p-3 rounded-full opacity-0 group-hover:opacity-100 transition duration-300">
                  <Heart size={24} fill="white" className="text-white" />
                </div>
                <h2 className="text-2xl font-bold">{t('libraryLiked')}</h2>
                <p className="text-sm text-white/80 font-medium">
                  {item.count} {isBrainrotMode ? `rizz banger${item.count === 1 ? '' : 's'}` : `song${item.count === 1 ? '' : 's'}`}
                </p>
              </Link>
            );
          } else if (item.isCreating) {
            return (
              <div
                key={item.id}
                onClick={() => setIsCreatingPlaylist(true)}
                className="bg-zinc-900 aspect-square rounded-md p-6 flex flex-col items-center justify-center space-y-4 border border-zinc-800 border-dashed hover:border-emerald-500/50 transition cursor-pointer group"
              >
                <div className="bg-zinc-800 p-4 rounded-full group-hover:bg-emerald-500/10 transition">
                  <PlusCircle size={32} className="text-zinc-400 group-hover:text-emerald-400" />
                </div>
                <span className="font-semibold text-zinc-400 group-hover:text-white">{t('btnCreatePlaylist')}</span>
              </div>
            );
          } else {
            const fullPlaylist = playlists.find((p) => p.id === item.id);
            if (!fullPlaylist) return null;
            return (
              <PlaylistCard
                key={item.id}
                playlist={fullPlaylist}
                deletePlaylist={deletePlaylist}
                isBrainrotMode={isBrainrotMode}
                t={t}
              />
            );
          }
        })}
      </div>
      {sortedItems.length === 0 && (
        <EmptyState 
          icon={LibraryIcon}
          title={t('libraryEmpty')}
          description={isBrainrotMode ? "Try adjusting your brainwaves or manifest a new mix." : "Create a playlist or like some songs to populate your library."}
        />
      )}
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
      {isCreatingPlaylist && (
        <CreatePlaylistModal onClose={() => setIsCreatingPlaylist(false)} />
      )}
    </div>
  );
}

export default function Library() {
  return (
    <Suspense fallback={<div className="text-zinc-400">Loading library...</div>}>
      <LibraryContent />
    </Suspense>
  );
}
