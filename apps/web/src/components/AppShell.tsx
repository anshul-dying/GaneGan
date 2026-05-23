'use client';

import { usePathname } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import Player from '@/components/Player';
import MobileHeader from '@/components/MobileHeader';
import { QueueContainer } from '@/components/QueueContainer';

// Routes where the full immersive experience replaces the standard shell
const IMMERSIVE_ROUTES = ['/visualizer', '/onboarding'];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isImmersive = IMMERSIVE_ROUTES.includes(pathname);

  if (isImmersive) {
    // Render only the page content and the Player (which handles its own visibility)
    return (
      <div className="flex h-screen w-full flex-col">
        <div className="flex flex-1 overflow-hidden">
          <main className="flex-1 overflow-y-auto relative z-10">
            {children}
          </main>
        </div>
        <Player />
      </div>
    );
  }

  // Standard app shell with sidebar, header, queue, etc.
  return (
    <div className="flex h-screen w-full flex-col">
      <MobileHeader />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto bg-zinc-950/20 backdrop-blur-[2px] p-4 md:p-6 pb-[calc(env(safe-area-inset-bottom)+96px)] md:pb-36 relative z-10">
          {children}
        </main>
        <QueueContainer />
      </div>
      <Player />
    </div>
  );
}
