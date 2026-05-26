'use client';

import { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Player from '@/components/Player';
import MobileHeader from '@/components/MobileHeader';
import { QueueContainer } from '@/components/QueueContainer';
import { cn } from '@/lib/utils';

// Routes where the full immersive experience replaces the standard shell
const IMMERSIVE_ROUTES = ['/visualizer', '/onboarding'];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isImmersive = IMMERSIVE_ROUTES.includes(pathname);

  return (
    <div className="flex h-screen w-full flex-col">
      {!isImmersive ? <MobileHeader /> : null}
      <div className="flex flex-1 overflow-hidden">
        {!isImmersive ? <Sidebar /> : null}
        <main className={cn(
          "flex-1 overflow-y-auto relative z-10",
          !isImmersive && "bg-zinc-950/20 backdrop-blur-[2px] p-4 md:p-6 pb-[calc(env(safe-area-inset-bottom)+96px)] md:pb-36"
        )}>
          {children}
        </main>
      </div>
      {pathname !== '/onboarding' && <QueueContainer />}
      {pathname !== '/onboarding' && (
        <Suspense fallback={null}>
          <Player />
        </Suspense>
      )}
    </div>
  );
}
