import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const Card = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "group bg-zinc-950/20 border border-zinc-900/45 backdrop-blur-md hover:border-zinc-800/60 hover:bg-zinc-900/35 p-5 rounded-2xl shadow-xl transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-2xl cursor-pointer relative overflow-hidden",
      className
    )}
    {...props}
  />
));

Card.displayName = "Card";
