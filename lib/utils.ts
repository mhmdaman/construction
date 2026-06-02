import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, parseISO, startOfWeek, endOfWeek } from "date-fns";

// ─────────────────────────────────────────────────────────────────────────────
// Tailwind class merger
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Merges Tailwind CSS classes, resolving conflicts intelligently.
 * Use this everywhere instead of raw template literals.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ─────────────────────────────────────────────────────────────────────────────
// Date formatters
// ─────────────────────────────────────────────────────────────────────────────

/** Format a date as "01 Jun 2026" */
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd MMM yyyy");
}

/** Format a date as "01/06/2026" (DD/MM/YYYY) */
export function formatDateShort(date: Date | string): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd/MM/yyyy");
}

/** Format a date as "Monday, 01 June 2026" */
export function formatDateLong(date: Date | string): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "EEEE, dd MMMM yyyy");
}

/** Format a date as "Jun 2026" (for grouping) */
export function formatMonthYear(date: Date | string): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "MMM yyyy");
}

/** Format a datetime as "01 Jun 2026, 10:30 AM" */
export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "dd MMM yyyy, hh:mm a");
}

/** Get the ISO week range string for a given date: "02 Jun – 08 Jun 2026" */
export function formatWeekRange(date: Date | string): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  const start = startOfWeek(d, { weekStartsOn: 1 }); // Monday
  const end = endOfWeek(d, { weekStartsOn: 1 });     // Sunday
  return `${format(start, "dd MMM")} – ${format(end, "dd MMM yyyy")}`;
}

/** Returns week start (Monday) for a given date */
export function getWeekStart(date: Date | string): Date {
  const d = typeof date === "string" ? parseISO(date) : date;
  return startOfWeek(d, { weekStartsOn: 1 });
}

/** Returns week end (Sunday) for a given date */
export function getWeekEnd(date: Date | string): Date {
  const d = typeof date === "string" ? parseISO(date) : date;
  return endOfWeek(d, { weekStartsOn: 1 });
}

// ─────────────────────────────────────────────────────────────────────────────
// String helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Capitalise the first letter of a string */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/** Convert a snake_case / SCREAMING_SNAKE enum value to Title Case */
export function enumToLabel(value: string): string {
  return value
    .split("_")
    .map((word) => capitalize(word))
    .join(" ");
}

/** Truncate a string to a max length with ellipsis */
export function truncate(str: string, maxLength = 50): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - 3) + "...";
}

// ─────────────────────────────────────────────────────────────────────────────
// Number helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Format a number as Indian Rupees: ₹1,23,456.00 */
export function formatCurrency(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(num);
}

/** Format a number with commas (Indian locale) */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value);
}

// ─────────────────────────────────────────────────────────────────────────────
// Object helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Type-safe Object.entries with proper key typing */
export function typedEntries<T extends object>(
  obj: T
): [keyof T, T[keyof T]][] {
  return Object.entries(obj) as [keyof T, T[keyof T]][];
}

/** Returns `true` if value is not null or undefined */
export function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}
