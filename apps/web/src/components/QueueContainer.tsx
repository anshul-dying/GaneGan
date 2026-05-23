'use client';

import { usePlayerStore } from "@/store/usePlayerStore";
import { Queue } from "./Queue";
import { cn } from "@/lib/utils";

export const QueueContainer = () => {
  const { showQueue, toggleQueue } = usePlayerStore();

  return (
    <aside className={cn(
      "fixed top-0 right-0 h-full z-[60] transition-transform duration-300 ease-in-out pb-24 w-full sm:w-80",
      showQueue ? "translate-x-0" : "translate-x-full"
    )}>
      <Queue onClose={toggleQueue} />
    </aside>
  );
};
