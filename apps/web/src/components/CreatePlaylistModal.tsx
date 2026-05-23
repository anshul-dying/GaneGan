'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useLibraryStore } from '@/store/useLibraryStore';
import { useTerms } from '@/hooks/useTerms';

interface CreatePlaylistModalProps {
  onClose: () => void;
}

export function CreatePlaylistModal({ onClose }: CreatePlaylistModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { createPlaylist } = useLibraryStore();
  const { t } = useTerms();

  useEffect(() => {
    let active = true;
    requestAnimationFrame(() => {
      if (active) setMounted(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async () => {
    if (!name.trim()) return;
    setIsLoading(true);
    await createPlaylist(name, description);
    setIsLoading(false);
    onClose();
  };

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fadeIn">
      <div className="bg-zinc-950 rounded-lg p-6 w-full max-w-md space-y-5 border border-zinc-800/80 shadow-2xl shadow-emerald-500/5">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            {t('modalCreateTitle')}
          </h2>
          <button onClick={onClose} className="text-zinc-400 hover:text-white transition cursor-pointer">
            <X size={22} />
          </button>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-emerald-400/80">{t('modalCreateNameLabel')}</label>
            <input
              type="text"
              placeholder={t('modalCreateNamePlaceholder')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-zinc-900 text-white rounded-md px-3 py-2 border border-zinc-800 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 focus:outline-none transition placeholder-zinc-600 text-sm"
              autoFocus
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-emerald-400/80">{t('modalCreateDescLabel')}</label>
            <textarea
              placeholder={t('modalCreateDescPlaceholder')}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-zinc-900 text-white rounded-md px-3 py-2 border border-zinc-800 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 focus:outline-none resize-none h-24 transition placeholder-zinc-600 text-sm"
            />
          </div>
        </div>
        <div className="flex gap-3 justify-end pt-2">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full text-sm font-bold text-zinc-400 hover:text-white hover:bg-zinc-900 transition cursor-pointer"
          >
            {t('modalCreateCancel')}
          </button>
          <button
            onClick={handleCreate}
            disabled={!name.trim() || isLoading}
            className="px-6 py-2 rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400 text-black font-extrabold text-sm hover:scale-105 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-emerald-500/10 cursor-pointer"
          >
            {isLoading ? t('modalCreateLoading') : t('modalCreateSubmit')}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
