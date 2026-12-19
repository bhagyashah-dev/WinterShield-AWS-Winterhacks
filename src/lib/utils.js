import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
export const round = (v, dp = 0) => Math.round(v * 10 ** dp) / 10 ** dp;
