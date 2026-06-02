'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Home, Search, Library, PlusSquare, Heart, LogOut, User as UserIcon, Settings, BookOpen, Activity, MessageSquare } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useLibraryStore } from '@/store/useLibraryStore';
import { useTerms } from '@/hooks/useTerms';
import { getAuthHref } from '@/lib/authRedirect';
import { CreatePlaylistModal } from './CreatePlaylistModal';
import { FeedbackModal } from './FeedbackModal';

const Sidebar = () => {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { playlists, fetchPlaylists } = useLibraryStore();
  const { t, isBrainrotMode } = useTerms();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const loginHref = getAuthHref('/login', pathname);

  const handleLogout = () => {
    if (window.confirm(t('confirmLogout'))) {
      logout();
      window.location.href = '/';
    }
  };

  useEffect(() => {
    if (user) {
      void fetchPlaylists();
    }
  }, [user, fetchPlaylists]);

  return (
    <div className="hidden lg:flex flex-col h-full bg-zinc-950/20 backdrop-blur-xl text-gray-400 w-64 p-6 space-y-6 flex-shrink-0 border-r border-zinc-900/20 relative z-20 shadow-2xl">
      <div className="flex items-center space-x-2 text-white">
        <div className="bg-gradient-to-tr from-emerald-500 to-cyan-400 rounded-full p-1 shadow-lg shadow-emerald-500/20">
          <svg className="w-6 h-6 text-black" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
          </svg>
        </div>
        <span className="font-extrabold text-xl tracking-wider text-white">
          {isBrainrotMode ? "Rizzify" : "GaneGan"}
        </span>
      </div>

      <nav className="space-y-4">
        <Link href="/" className={`flex items-center space-x-4 hover:text-white hover:translate-x-1 transition-all duration-300 ${pathname === '/' ? 'text-emerald-400 font-bold drop-shadow-[0_0_6px_rgba(52,211,153,0.3)]' : ''}`}>
          <Home size={24} />
          <span className="font-semibold text-sm">{t('navHome')}</span>
        </Link>
        <Link href="/search" className={`flex items-center space-x-4 hover:text-white hover:translate-x-1 transition-all duration-300 ${pathname === '/search' ? 'text-emerald-400 font-bold drop-shadow-[0_0_6px_rgba(52,211,153,0.3)]' : ''}`}>
          <Search size={24} />
          <span className="font-semibold text-sm">{t('navSearch')}</span>
        </Link>
        <Link href="/library" className={`flex items-center space-x-4 hover:text-white hover:translate-x-1 transition-all duration-300 ${pathname === '/library' ? 'text-emerald-400 font-bold drop-shadow-[0_0_6px_rgba(52,211,153,0.3)]' : ''}`}>
          <Library size={24} />
          <span className="font-semibold text-sm">{t('navLibrary')}</span>
        </Link>
        <Link href="/visualizer" className={`flex items-center space-x-4 hover:text-white hover:translate-x-1 transition-all duration-300 ${pathname === '/visualizer' ? 'text-emerald-400 font-bold drop-shadow-[0_0_6px_rgba(52,211,153,0.3)]' : ''}`}>
          <Activity size={24} className={pathname === '/visualizer' ? "animate-pulse text-emerald-400" : ""} />
          <span className="font-semibold text-sm">{t('navVisualizer')}</span>
        </Link>
        <Link href="/lore" className={`flex items-center space-x-4 hover:text-white hover:translate-x-1 transition-all duration-300 ${pathname === '/lore' ? 'text-emerald-400 font-bold drop-shadow-[0_0_6px_rgba(52,211,153,0.3)]' : ''}`}>
          <BookOpen size={24} />
          <span className="font-semibold text-sm">{t('navLore')}</span>
        </Link>
      </nav>

      <div className="space-y-4 pt-4">
        <button 
          onClick={() => {
            if (user) {
              setShowCreateModal(true);
            } else {
              window.location.href = loginHref;
            }
          }}
          className="flex items-center space-x-4 hover:text-white transition-colors w-full text-left cursor-pointer"
        >
          <PlusSquare size={24} />
          <span className="font-semibold text-sm">{t('btnCreatePlaylist')}</span>
        </button>
        <Link href="/liked" className={`flex items-center space-x-4 hover:text-white transition-colors ${pathname === '/liked' ? 'text-rose-400 font-bold' : ''}`}>
          <div className="bg-gradient-to-br from-rose-600 to-pink-500 p-1 rounded-sm shadow-md shadow-pink-500/20">
            <Heart size={16} fill="white" className="text-white" />
          </div>
          <span className="font-semibold text-sm">{t('btnLikedSongs')}</span>
        </Link>
      </div>

      <div className="border-t border-gray-800 pt-4 overflow-y-auto flex-1">
        <p className="text-xs uppercase tracking-widest font-bold mb-4">Playlists</p>
        <div className="space-y-2">
          {playlists.map((playlist) => (
            <Link 
              key={playlist.id} 
              href={`/playlist/${playlist.id}`}
              className={`block text-sm hover:text-white transition-colors truncate ${pathname === `/playlist/${playlist.id}` ? 'text-white font-medium' : ''}`}
            >
              {playlist.name}
            </Link>
          ))}
          {user && playlists.length === 0 && (
            <p className="text-xs text-zinc-500 italic">No playlists yet</p>
          )}
        </div>
      </div>

      <div className="mt-auto pt-6 border-t border-gray-800">
        {user ? (
          <div className="space-y-4">
            <div className="flex flex-col space-y-3">
              <div className="flex items-center space-x-3 text-white">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500 to-cyan-400 flex items-center justify-center shadow-md">
                  <UserIcon size={16} className="text-black" />
                </div>
                <span className="text-sm font-bold truncate text-zinc-100">{user.name}</span>
              </div>
              <Link 
                href="/settings"
                className={`flex items-center space-x-3 hover:text-white transition-colors text-sm ${pathname === '/settings' ? 'text-emerald-400 font-semibold' : ''}`}
              >
                <Settings size={20} />
                <span>{t('navSettings')}</span>
              </Link>
              <button 
                onClick={() => setShowFeedbackModal(true)}
                className="flex items-center space-x-3 hover:text-white transition-colors text-sm w-full cursor-pointer text-left"
              >
                <MessageSquare size={20} />
                <span>Feedback</span>
              </button>
            </div>
            <button 
              onClick={handleLogout}
              className="flex items-center space-x-3 hover:text-white transition-colors text-sm w-full cursor-pointer"
            >
              <LogOut size={20} />
              <span>{t('navLogout')}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <Link 
              href={loginHref}
              className="flex items-center space-x-3 hover:text-white transition-colors text-sm font-semibold"
            >
              <UserIcon size={20} />
              <span>{t('navLogin')}</span>
            </Link>
            <button 
              onClick={() => setShowFeedbackModal(true)}
              className="flex items-center space-x-3 hover:text-white transition-colors text-sm w-full cursor-pointer text-left"
            >
              <MessageSquare size={20} />
              <span>Feedback</span>
            </button>
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreatePlaylistModal onClose={() => setShowCreateModal(false)} />
      )}

      {showFeedbackModal && (
        <FeedbackModal onClose={() => setShowFeedbackModal(false)} />
      )}
    </div>
  );
};

export default Sidebar;
