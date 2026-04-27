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
      "group bg-zinc-900/40 hover:bg-zinc-800 p-4 rounded-md transition-all duration-300 cursor-pointer relative",
      className
    )}
    {...props}
  />
));

Card.displayName = "Card";
