import React from 'react';
import { LucideIcon } from 'lucide-react';
import Link from 'next/link';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}

export const EmptyState = ({ icon: Icon, title, description, actionLabel, actionHref }: EmptyStateProps) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-lg border border-zinc-800 bg-zinc-900/40 space-y-4">
      <div className="p-4 bg-zinc-800 rounded-full text-zinc-500">
        <Icon size={48} />
      </div>
      <div className="space-y-2">
        <h3 className="text-xl font-bold text-white">{title}</h3>
        <p className="text-zinc-400 max-w-xs mx-auto">{description}</p>
      </div>
      {actionLabel && actionHref && (
        <Link 
          href={actionHref}
          className="bg-white text-black font-bold px-6 py-2 rounded-full hover:scale-105 transition active:scale-95"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
};
