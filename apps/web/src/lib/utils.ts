import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function isValidImageUrl(url: any): boolean {
  if (typeof url !== 'string' || !url) return false;
  return url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/');
}
