'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Home, Search, Library, PlusSquare, Heart, LogOut, User as UserIcon, Settings } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/useAuthStore';
import { useLibraryStore } from '@/store/useLibraryStore';
import { getAuthHref } from '@/lib/authRedirect';
import { CreatePlaylistModal } from './CreatePlaylistModal';

const Sidebar = () => {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const { playlists, fetchPlaylists } = useLibraryStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const loginHref = getAuthHref('/login', pathname);

  useEffect(() => {
    if (user) {
      void fetchPlaylists();
    }
  }, [user, fetchPlaylists]);

  return (
    <div className="flex flex-col h-full bg-black text-gray-400 w-64 p-6 space-y-6">
      <div className="flex items-center space-x-2 text-white">
        <div className="bg-white rounded-full p-1">
          <svg className="w-6 h-6 text-black" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
          </svg>
        </div>
        <span className="font-bold text-xl tracking-tight">MusicPlayer</span>
      </div>

      <nav className="space-y-4">
        <Link href="/" className={`flex items-center space-x-4 hover:text-white transition-colors ${pathname === '/' ? 'text-white' : ''}`}>
          <Home size={24} />
          <span className="font-semibold text-sm">Home</span>
        </Link>
        <Link href="/search" className={`flex items-center space-x-4 hover:text-white transition-colors ${pathname === '/search' ? 'text-white' : ''}`}>
          <Search size={24} />
          <span className="font-semibold text-sm">Search</span>
        </Link>
        <Link href="/library" className={`flex items-center space-x-4 hover:text-white transition-colors ${pathname === '/library' ? 'text-white' : ''}`}>
          <Library size={24} />
          <span className="font-semibold text-sm">Your Library</span>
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
          className="flex items-center space-x-4 hover:text-white transition-colors w-full text-left"
        >
          <PlusSquare size={24} />
          <span className="font-semibold text-sm">Create Playlist</span>
        </button>
        <Link href="/liked" className={`flex items-center space-x-4 hover:text-white transition-colors ${pathname === '/liked' ? 'text-white' : ''}`}>
          <div className="bg-gradient-to-br from-indigo-700 to-blue-300 p-1 rounded-sm">
            <Heart size={16} fill="white" className="text-white" />
          </div>
          <span className="font-semibold text-sm">Liked Songs</span>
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
                <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center">
                  <UserIcon size={16} />
                </div>
                <span className="text-sm font-semibold truncate">{user.name}</span>
              </div>
              <Link 
                href="/settings"
                className={`flex items-center space-x-3 hover:text-white transition-colors text-sm ${pathname === '/settings' ? 'text-white' : ''}`}
              >
                <Settings size={20} />
                <span>Settings</span>
              </Link>
            </div>
            <button 
              onClick={logout}
              className="flex items-center space-x-3 hover:text-white transition-colors text-sm w-full"
            >
              <LogOut size={20} />
              <span>Log out</span>
            </button>
          </div>
        ) : (
          <Link 
            href={loginHref}
            className="flex items-center space-x-3 hover:text-white transition-colors text-sm"
          >
            <UserIcon size={20} />
            <span>Log in / Sign up</span>
          </Link>
        )}
      </div>

      {showCreateModal && (
        <CreatePlaylistModal onClose={() => setShowCreateModal(false)} />
      )}
    </div>
  );
};

export default Sidebar;
