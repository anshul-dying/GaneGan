'use client';

import React from 'react';
import { usePlayerStore } from '@/store/usePlayerStore';
import { X, Play, Trash2, ListMusic, GripVertical } from 'lucide-react';
import { useTerms } from '@/hooks/useTerms';
import Image from 'next/image';
import { isValidImageUrl } from '@/lib/utils';
import { useColorPalette } from '@/hooks/useColorPalette';

interface QueueProps {
  onClose: () => void;
}

export const Queue = ({ onClose }: QueueProps) => {
  const { queue, currentIndex, currentSong, setQueue, removeFromQueue, clearQueue, reorderQueue } = usePlayerStore();
  const { t, isBrainrotMode } = useTerms();
  
  const activeImageUrl = currentSong ? (currentSong.image?.[currentSong.image.length - 1]?.link || currentSong.image?.[currentSong.image.length - 1]?.url || '') : '';
  const palette = useColorPalette(isValidImageUrl(activeImageUrl) && !activeImageUrl.includes('jiosaavn.com/_i/') ? activeImageUrl : '');

  const [draggingIndex, setDraggingIndex] = React.useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = React.useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggingIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggingIndex === null || draggingIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDrop = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggingIndex !== null && draggingIndex !== index) {
      reorderQueue(draggingIndex, index);
    }
    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  const handlePlayFromQueue = (index: number) => {
    setQueue(queue, index);
  };

  return (
    <div className="flex flex-col h-full bg-zinc-950/20 backdrop-blur-xl border-l border-zinc-900/20 w-full sm:w-80 shadow-2xl">
      <div className="p-4 border-b border-zinc-900 flex items-center justify-between">
        <h2 className="font-bold text-lg flex items-center gap-2 text-white">
          <ListMusic size={20} className="text-emerald-400" />
          {t('queueTitle')}
        </h2>
        <div className="flex items-center gap-2">
          <button 
            onClick={clearQueue}
            className="text-xs text-zinc-400 hover:text-rose-400 hover:font-semibold transition cursor-pointer"
          >
            {t('queueClear')}
          </button>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-zinc-800 rounded-full transition cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {queue.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center text-zinc-500">
            <ListMusic size={48} className="mb-4 opacity-20 text-emerald-500" />
            <p className="font-medium">{t('queueEmpty')}</p>
            <p className="text-xs text-zinc-600 mt-1">
              {isBrainrotMode ? "Queue some heat in the Sigma Vault!" : "Add tracks from the home dashboard or search vault."}
            </p>
          </div>
        ) : (
          <div className="p-2 space-y-1">
            {queue.map((song, index) => {
              const isCurrent = index === currentIndex;
              const imageUrl = song.image?.[0] ? (song.image[song.image.length - 1]?.link || song.image[song.image.length - 1]?.url || '') : '';
              
              const isDragOver = dragOverIndex === index;
              const dragOverBorder = isDragOver
                ? (draggingIndex !== null && draggingIndex > index ? 'border-t-2 border-emerald-500' : 'border-b-2 border-emerald-500')
                : '';

              return (
                <div 
                  key={`${song.id}-${index}`}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragEnd={handleDragEnd}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  className={`group flex items-center gap-2 p-2 rounded-md hover:bg-zinc-900/30 border border-transparent hover:border-zinc-800/30 transition relative ${isCurrent ? 'bg-zinc-950/30 border backdrop-blur-md' : ''} ${draggingIndex === index ? 'opacity-40 scale-95 border border-dashed border-zinc-700' : ''} ${dragOverBorder}`}
                  style={isCurrent ? {
                    boxShadow: `0 0 12px -2px ${palette.primary}45`,
                    borderColor: palette.primary,
                  } : undefined}
                >
                  <div 
                    className="text-zinc-600 hover:text-zinc-400 cursor-grab active:cursor-grabbing p-0.5 flex-shrink-0 opacity-40 group-hover:opacity-100 transition"
                    title="Drag to reorder"
                  >
                    <GripVertical size={14} />
                  </div>

                  <div className="relative w-10 h-10 flex-shrink-0 bg-zinc-800 rounded overflow-hidden">
                    {isValidImageUrl(imageUrl) && !imageUrl.includes('jiosaavn.com/_i/') ? (
                      <Image 
                        src={imageUrl} 
                        alt={song.name} 
                        fill 
                        className="object-cover"
                        sizes="40px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-500">
                        <ListMusic size={16} />
                      </div>
                    )}
                    <button 
                      onClick={() => handlePlayFromQueue(index)}
                      className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition cursor-pointer"
                    >
                      <Play size={16} fill="white" className="text-white" />
                    </button>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium truncate ${isCurrent ? 'text-emerald-400 font-bold' : 'text-white'}`}>
                      {song.name}
                    </p>
                    <p className="text-xs text-zinc-400 truncate">
                      {song.primaryArtists}
                    </p>
                  </div>

                  <button 
                    onClick={() => removeFromQueue(index)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:text-rose-500 transition text-zinc-400 cursor-pointer"
                    title={t('queueRemove')}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
