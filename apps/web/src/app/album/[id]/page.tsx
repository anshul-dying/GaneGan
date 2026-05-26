'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ListMusic, Play, FolderPlus } from 'lucide-react';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';
import { buildUrlWithUpdatedParams, parsePositiveInt } from '@/lib/urlState';
import { Song, usePlayerStore } from '@/store/usePlayerStore';
import { SkeletonList } from '@/components/Skeleton';
import { useTerms } from '@/hooks/useTerms';
import { useAuthStore } from '@/store/useAuthStore';
import { AddToPlaylistModal } from '@/components/AddToPlaylistModal';
import { useContextMenu } from '@/hooks/useContextMenu';
import { ContextMenu } from '@/components/ContextMenu';

const PAGE_SIZE = 20;

function normalizeSongs(rawSongs: unknown): Song[] {
  if (!Array.isArray(rawSongs)) return [];
  return rawSongs
    .map((raw) => {
      if (!raw || typeof raw !== 'object') return null;
      const song = raw as Record<string, unknown>;
      const id = typeof song.id === 'string' ? song.id : typeof song.id === 'number' ? String(song.id) : '';
      if (!id) return null;
      return {
        ...(song as unknown as Song),
        id,
        name:
          (typeof song.name === 'string' && song.name) ||
          (typeof song.title === 'string' && song.title) ||
          'Unknown',
        primaryArtists:
          (typeof song.primaryArtists === 'string' && song.primaryArtists) ||
          (Array.isArray(song.primaryArtists)
            ? song.primaryArtists.map((a: any) => typeof a === 'string' ? a : a?.name || '').filter(Boolean).join(', ')
            : '') ||
          (typeof song.subtitle === 'string' && song.subtitle) ||
          'Unknown',
      };
    })
    .filter((song): song is Song => song !== null);
}

function AlbumPageContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { currentSong, originalQueue, setQueue, addSongsToQueue } = usePlayerStore();
  const { t, isBrainrotMode } = useTerms();
  const { user } = useAuthStore();
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showAddToPlaylist, setShowAddToPlaylist] = useState(false);
  const [selectedPlaylistSong, setSelectedPlaylistSong] = useState<Song | null>(null);
  const { contextMenu, bind, closeMenu } = useContextMenu();
  const [menuSong, setMenuSong] = useState<Song | null>(null);

  const id = typeof params.id === 'string' ? params.id : '';
  const page = parsePositiveInt(searchParams.get('page'));
  const songId = searchParams.get('songId') ?? '';

  const { data, isLoading, error } = useQuery<any>({
    queryKey: ['album', id],
    queryFn: () => api.getAlbum(id),
    enabled: Boolean(id),
  });

  const songs = useMemo(() => normalizeSongs(data?.songs), [data]);
  const totalPages = Math.max(1, Math.ceil(songs.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const pageSongs = songs.slice(pageStart, pageStart + PAGE_SIZE);
  const isCurrentSongInAlbum = Boolean(currentSong && songs.some((song) => song.id === currentSong.id));
  const highlightedSongId = isCurrentSongInAlbum ? currentSong?.id ?? songId : songId;

  useEffect(() => {
    if (currentPage !== page) {
      const nextUrl = buildUrlWithUpdatedParams(pathname, searchParams, {
        page: currentPage > 1 ? String(currentPage) : null,
      });
      router.replace(nextUrl);
    }
  }, [currentPage, page, pathname, router, searchParams]);

  useEffect(() => {
    if (!songId || songs.length === 0) return;

    const queueIndex = songs.findIndex((song) => song.id === songId);
    if (queueIndex < 0) return;

    const sameQueue =
      originalQueue.length === songs.length && 
      originalQueue.every((queuedSong, index) => queuedSong.id === songs[index]?.id);
    const activeSong = usePlayerStore.getState().currentSong;
    if (activeSong?.id === songId && sameQueue) return;

    setQueue(songs, queueIndex);
  }, [originalQueue, setQueue, songId, songs]);

  useEffect(() => {
    if (!currentSong || songs.length === 0) return;

    const queueIndex = songs.findIndex((song) => song.id === currentSong.id);
    if (queueIndex < 0 || songId === currentSong.id) return;

    const targetPage = Math.floor(queueIndex / PAGE_SIZE) + 1;
    const nextUrl = buildUrlWithUpdatedParams(pathname, searchParams, {
      songId: currentSong.id,
      page: targetPage > 1 ? String(targetPage) : null,
    });
    router.replace(nextUrl);
  }, [currentSong, pathname, router, searchParams, songId, songs]);

  const updateUrl = (updates: Record<string, string | null>) => {
    const nextUrl = buildUrlWithUpdatedParams(pathname, searchParams, updates);
    router.push(nextUrl);
  };

  const playSong = (song: Song) => {
    const queueIndex = songs.findIndex((s) => s.id === song.id);
    if (queueIndex >= 0) {
      setQueue(songs, queueIndex);
      updateUrl({
        songId: song.id,
        page: currentPage > 1 ? String(currentPage) : null,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-9 bg-zinc-800 rounded w-40 animate-pulse mb-3" />
          <div className="h-4 bg-zinc-800 rounded w-32 animate-pulse" />
        </div>
        <SkeletonList count={15} />
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500">Could not load this album.</div>;
  }

  if (songs.length === 0) {
    return <div className="text-zinc-400">No songs found for this album.</div>;
  }

  const albumTitle =
    (typeof data?.name === 'string' && data.name) ||
    (typeof data?.title === 'string' && data.title) ||
    'Album';

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{albumTitle}</h1>
          <p className="text-zinc-400 text-sm mt-1">
            {songs.length} {isBrainrotMode ? "premium bangers in this cook-up" : `${songs.length === 1 ? 'song' : 'songs'}`}
          </p>
        </div>
        
        <div className="flex items-center gap-2.5 sm:gap-3">
          {user && (
            <button
              onClick={() => setShowSaveModal(true)}
              className="flex items-center justify-center gap-2 border border-zinc-700 hover:border-zinc-500 bg-zinc-900/40 hover:bg-zinc-800/40 text-white font-bold p-3 sm:px-5 sm:py-3 rounded-full hover:scale-105 active:scale-95 transition cursor-pointer"
              title={t('btnSaveToLibrary')}
            >
              <FolderPlus size={18} className="text-zinc-300 flex-shrink-0" />
              <span className="hidden sm:inline">{t('btnSaveToLibrary')}</span>
            </button>
          )}
          <button
            onClick={() => playSong(songs[0])}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-black font-extrabold px-5 py-3 sm:px-6 sm:py-3 rounded-full hover:scale-105 active:scale-95 transition shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 cursor-pointer"
          >
            <Play size={18} fill="black" className="text-black flex-shrink-0" />
            <span>{t('btnPlayAll')}</span>
          </button>
          <button
            onClick={() => addSongsToQueue(songs)}
            className="flex items-center justify-center gap-2 border border-zinc-700 hover:border-zinc-500 bg-zinc-900/40 hover:bg-zinc-800/40 text-white font-bold p-3 sm:px-5 sm:py-3 rounded-full hover:scale-105 active:scale-95 transition cursor-pointer"
            title={t('btnQueuePlaylist')}
          >
            <ListMusic size={18} className="text-zinc-300 flex-shrink-0" />
            <span className="hidden sm:inline">{t('btnQueuePlaylist')}</span>
          </button>
        </div>
      </div>
      <div className="rounded-lg border border-zinc-800 overflow-hidden">
        {pageSongs.map((song, index) => {
          const active = song.id === highlightedSongId;
          const rowIndex = pageStart + index + 1;
          return (
            <div
              key={song.id}
              role="button"
              tabIndex={0}
              onClick={() => playSong(song)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  playSong(song);
                }
              }}
              onContextMenu={(e) => {
                setMenuSong(song);
                bind.onContextMenu(e);
              }}
              onTouchStart={(e) => {
                setMenuSong(song);
                bind.onTouchStart(e);
              }}
              onTouchMove={bind.onTouchMove}
              onTouchEnd={bind.onTouchEnd}
              className={`w-full flex items-center gap-2 sm:gap-4 px-2 sm:px-4 py-3 sm:py-3.5 text-left border-b last:border-b-0 border-zinc-800 hover:bg-zinc-800/60 transition cursor-pointer ${
                active ? 'bg-zinc-800 ring-1 ring-green-500/70' : 'bg-zinc-900/40'
              }`}
            >
              <span className="w-6 sm:w-8 text-zinc-500 text-sm text-center flex-shrink-0">{rowIndex}</span>
              <ListMusic size={16} className="text-zinc-500 flex-shrink-0 hidden sm:block" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{song.name}</p>
                <div className="truncate text-zinc-400 text-sm">
                  {song.artists?.primary?.length > 0 ? (
                    song.artists.primary.map((artist, i) => (
                      <span key={artist.id}>
                        <Link 
                          href={`/artist/${artist.id}`}
                          onClick={(e) => e.stopPropagation()}
                          prefetch={false}
                          className="hover:underline hover:text-white transition"
                        >
                          {artist.name}
                        </Link>
                        {i < song.artists.primary.length - 1 ? ', ' : ''}
                      </span>
                    ))
                  ) : (
                    song.primaryArtists
                  )}
                </div>
              </div>
            </div>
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
      {showSaveModal && (
        <AddToPlaylistModal
          songIds={songs.map((s) => s.id)}
          playlistName={albumTitle}
          onClose={() => setShowSaveModal(false)}
        />
      )}
      {showAddToPlaylist && selectedPlaylistSong && (
        <AddToPlaylistModal 
          songId={selectedPlaylistSong.id} 
          songName={selectedPlaylistSong.name} 
          onClose={() => {
            setShowAddToPlaylist(false);
            setSelectedPlaylistSong(null);
          }} 
        />
      )}
      {contextMenu.visible && menuSong && (
        <ContextMenu 
          x={contextMenu.x} 
          y={contextMenu.y} 
          song={menuSong} 
          onClose={closeMenu} 
          onAddToPlaylist={() => {
            setSelectedPlaylistSong(menuSong);
            setShowAddToPlaylist(true);
          }} 
        />
      )}
    </div>
  );
}

export default function AlbumPage() {
  return (
    <Suspense fallback={<div className="text-zinc-400">Loading album...</div>}>
      <AlbumPageContent />
    </Suspense>
  );
}
