import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Strips "Reviewed in [country] on " for any locale (e.g. US, UK, Germany). */
const REVIEWED_PREFIX = /^Reviewed in .+ on\s+/i;

/**
 * Normalizes Amazon review_date strings to MM-DD-YYYY.
 * Handles "September 23, 2025" and "Reviewed in [country] on July 28, 2025" for any country.
 */
export function normalizeReviewDate(reviewDate: string): string {
  if (!reviewDate?.trim()) return '';
  const cleaned = reviewDate.replace(REVIEWED_PREFIX, '').trim();
  const date = new Date(cleaned);
  if (Number.isNaN(date.getTime())) return reviewDate;
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const year = date.getFullYear();
  return `${month}-${day}-${year}`;
}
