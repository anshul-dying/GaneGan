'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Home, Search, Library, PlusSquare, Heart, LogOut, User as UserIcon, Settings, BookOpen, Sparkles, MessageSquare } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useLibraryStore } from '@/store/useLibraryStore';
import { useTerms } from '@/hooks/useTerms';
import { usePlayerStore } from '@/store/usePlayerStore';
import { getAuthHref } from '@/lib/authRedirect';
import { CreatePlaylistModal } from './CreatePlaylistModal';
import { FeedbackModal } from './FeedbackModal';
import { cn } from '@/lib/utils';

export default function MobileHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { playlists, fetchPlaylists } = useLibraryStore();
  const { t, isBrainrotMode } = useTerms();
  const { toggleBrainrotMode } = usePlayerStore();
  const loginHref = getAuthHref('/login', pathname);

  const handleLogout = () => {
    if (window.confirm(t('confirmLogout'))) {
      setIsOpen(false);
      logout();
      window.location.href = '/';
    }
  };

  useEffect(() => {
    if (user) {
      void fetchPlaylists();
    }
  }, [user, fetchPlaylists]);

  // Close drawer when path changes
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active) {
        setIsOpen(false);
      }
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [pathname]);

  // Close drawer on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, []);

  // Prevent scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const handleCreatePlaylistClick = () => {
    if (user) {
      setShowCreateModal(true);
    } else {
      window.location.href = loginHref;
    }
  };

  return (
    <>
      {/* Top Bar for Mobile Viewports */}
      <header className="lg:hidden h-16 w-full flex items-center justify-between px-4 bg-black/90 backdrop-blur-md border-b border-zinc-900 z-40 relative">
        <Link href="/" className="flex items-center space-x-2 text-white">
          <div className="bg-gradient-to-tr from-emerald-500 to-cyan-400 rounded-full p-1 shadow-lg shadow-emerald-500/20">
            <svg className="w-5 h-5 text-black" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
            </svg>
          </div>
          <span className="font-extrabold text-lg tracking-wider text-white">
            {isBrainrotMode ? "Rizzify" : "GaneGan"}
          </span>
        </Link>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="p-2 -mr-2 text-zinc-400 hover:text-white transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500/50 rounded-md"
          aria-expanded={isOpen}
          aria-label="Toggle Navigation Menu"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Slide-out Navigation Drawer Overlay */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/75 backdrop-blur-sm z-[60] transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer Content */}
      <div
        className={cn(
          "lg:hidden fixed inset-y-0 left-0 w-72 bg-zinc-950/95 border-r border-zinc-900/80 shadow-2xl flex flex-col z-[60] transition-transform duration-300 ease-out pt-[calc(env(safe-area-inset-top)+24px)] pb-[calc(env(safe-area-inset-bottom)+24px)] px-6 overflow-y-auto space-y-6",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between pb-2 border-b border-zinc-900/50">
          <div className="flex items-center space-x-2 text-white">
            <div className="bg-gradient-to-tr from-emerald-500 to-cyan-400 rounded-full p-1 shadow-lg shadow-emerald-500/20">
              <svg className="w-5 h-5 text-black" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
              </svg>
            </div>
            <span className="font-extrabold text-lg tracking-wider text-white">
              {isBrainrotMode ? "Rizzify" : "GaneGan"}
            </span>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 hover:bg-zinc-900 rounded-full transition-colors text-zinc-400 hover:text-white"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Main Navigation */}
        <nav className="space-y-4 text-zinc-400">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className={cn(
              "flex items-center space-x-4 hover:text-white transition-colors py-1.5",
              pathname === '/' ? 'text-emerald-400 font-bold' : ''
            )}
          >
            <Home size={22} />
            <span className="font-semibold text-sm">{t('navHome')}</span>
          </Link>
          <Link
            href="/search"
            onClick={() => setIsOpen(false)}
            className={cn(
              "flex items-center space-x-4 hover:text-white transition-colors py-1.5",
              pathname === '/search' ? 'text-emerald-400 font-bold' : ''
            )}
          >
            <Search size={22} />
            <span className="font-semibold text-sm">{t('navSearch')}</span>
          </Link>
          <Link
            href="/library"
            onClick={() => setIsOpen(false)}
            className={cn(
              "flex items-center space-x-4 hover:text-white transition-colors py-1.5",
              pathname === '/library' ? 'text-emerald-400 font-bold' : ''
            )}
          >
            <Library size={22} />
            <span className="font-semibold text-sm">{t('navLibrary')}</span>
          </Link>
          <Link
            href="/lore"
            onClick={() => setIsOpen(false)}
            className={cn(
              "flex items-center space-x-4 hover:text-white transition-colors py-1.5",
              pathname === '/lore' ? 'text-emerald-400 font-bold' : ''
            )}
          >
            <BookOpen size={22} />
            <span className="font-semibold text-sm">{t('navLore')}</span>
          </Link>
        </nav>

        {/* Secondary Actions */}
        <div className="space-y-4 pt-4 border-t border-zinc-900/50 text-zinc-400">
          <button
            onClick={() => {
              setIsOpen(false);
              handleCreatePlaylistClick();
            }}
            className="flex items-center space-x-4 hover:text-white transition-colors w-full text-left cursor-pointer py-1"
          >
            <PlusSquare size={22} />
            <span className="font-semibold text-sm">{t('btnCreatePlaylist')}</span>
          </button>
          <Link
            href="/liked"
            onClick={() => setIsOpen(false)}
            className={cn(
              "flex items-center space-x-4 hover:text-white transition-colors py-1",
              pathname === '/liked' ? 'text-rose-400 font-bold' : ''
            )}
          >
            <div className="bg-gradient-to-br from-rose-600 to-pink-500 p-0.5 rounded-sm shadow-md shadow-pink-500/20">
              <Heart size={14} fill="white" className="text-white" />
            </div>
            <span className="font-semibold text-sm">{t('btnLikedSongs')}</span>
          </Link>
        </div>

        {/* Playlists */}
        <div className="border-t border-zinc-900/50 pt-4 flex-1 flex flex-col min-h-0 text-zinc-400">
          <p className="text-xs uppercase tracking-widest font-bold mb-3 text-zinc-500">Playlists</p>
          <div className="space-y-2 overflow-y-auto max-h-48 pr-1">
            {playlists.map((playlist) => (
              <Link
                key={playlist.id}
                href={`/playlist/${playlist.id}`}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "block text-sm hover:text-white transition-colors truncate py-1",
                  pathname === `/playlist/${playlist.id}` ? 'text-white font-medium' : ''
                )}
              >
                {playlist.name}
              </Link>
            ))}
            {user && playlists.length === 0 && (
              <p className="text-xs text-zinc-600 italic">No playlists yet</p>
            )}
          </div>
        </div>

        {/* Persistent Brainrot Mode Toggle in Drawer */}
        <div className="pt-4 border-t border-zinc-900/50">
          <div className="bg-zinc-900/30 border border-zinc-900 rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles size={16} className={cn("transition-colors", isBrainrotMode ? "text-green-400 animate-pulse" : "text-zinc-500")} />
              <span className="text-xs font-semibold text-zinc-300">
                {isBrainrotMode ? "Brainrot Mode" : "Slang Mode"}
              </span>
            </div>
            <button
              onClick={toggleBrainrotMode}
              aria-label="Toggle Brainrot Mode"
              className={cn(
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-1 focus:ring-green-500/50",
                isBrainrotMode ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.4)]' : 'bg-zinc-700'
              )}
            >
              <span
                className={cn(
                  "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out",
                  isBrainrotMode ? 'translate-x-5' : 'translate-x-0'
                )}
              />
            </button>
          </div>
        </div>

        {/* User profile & controls */}
        <div className="pt-4 border-t border-zinc-900/50 mt-auto text-zinc-400">
          {user ? (
            <div className="space-y-4">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center space-x-3 text-white">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-400 flex items-center justify-center shadow-md shadow-emerald-500/10">
                    <UserIcon size={14} className="text-black" />
                  </div>
                  <span className="text-sm font-bold truncate text-zinc-100">{user.name}</span>
                </div>
                <Link
                  href="/settings"
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center space-x-3 hover:text-white transition-colors text-sm py-1",
                    pathname === '/settings' ? 'text-emerald-400 font-semibold' : ''
                  )}
                >
                  <Settings size={18} />
                  <span>{t('navSettings')}</span>
                </Link>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setShowFeedbackModal(true);
                  }}
                  className="flex items-center space-x-3 hover:text-white transition-colors text-sm w-full cursor-pointer py-1 text-left"
                >
                  <MessageSquare size={18} />
                  <span>Feedback</span>
                </button>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-3 hover:text-white transition-colors text-sm w-full cursor-pointer py-1 text-left"
              >
                <LogOut size={18} />
                <span>{t('navLogout')}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <Link
                href={loginHref}
                onClick={() => setIsOpen(false)}
                className="flex items-center space-x-3 hover:text-white transition-colors text-sm font-semibold py-2"
              >
                <UserIcon size={18} />
                <span>{t('navLogin')}</span>
              </Link>
              <button
                onClick={() => {
                  setIsOpen(false);
                  setShowFeedbackModal(true);
                }}
                className="flex items-center space-x-3 hover:text-white transition-colors text-sm w-full cursor-pointer py-1 text-left"
              >
                <MessageSquare size={18} />
                <span>Feedback</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {showCreateModal && (
        <CreatePlaylistModal onClose={() => setShowCreateModal(false)} />
      )}

      {showFeedbackModal && (
        <FeedbackModal onClose={() => setShowFeedbackModal(false)} />
      )}
    </>
  );
}
