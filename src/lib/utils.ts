import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateAvatar(name: string) {
  if (!name) return "";

  // Split name by spaces and remove any extra empty strings from multiple spaces
  const words = name.trim().split(/\s+/);

  if (words.length === 1) {
    // Case: "Atriye" -> "A"
    return words[0].charAt(0).toUpperCase() + words[0].charAt(1).toUpperCase();
  }

  // Case: "Atriye Retrie" or "Atriye Retrie Third" -> "AR"
  // We take the first letter of the first word and the first letter of the second word
  return (words[0].charAt(0) + words[1].charAt(0)).toUpperCase();
}

export function formatTimestamp(dateString: string | Date) {
  const now = new Date();
  const date = new Date(dateString);
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  // If the date is in the future or less than 5 seconds ago
  if (diffInSeconds < 5) return "Just now";

  // Less than a minute
  if (diffInSeconds < 60) return `${diffInSeconds}s ago`;

  // Less than an hour
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;

  // Less than a day
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;

  // Less than a week
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;

  // Fallback: Return actual date (e.g., "Oct 24" or "Oct 24, 2023")
  const options: Intl.DateTimeFormatOptions = {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  };

  return date.toLocaleDateString("en-US", options);
}
