import type { ExternalListings } from "@/lib/types";

export const LISTING_PLATFORMS = {
  airbnb: { name: "Airbnb", hosts: /(^|\.)(airbnb\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})|abnb\.me)$/ },
  booking: { name: "Booking.com", hosts: /(^|\.)booking\.com$/ },
} as const satisfies Record<keyof ExternalListings, { name: string; hosts: RegExp }>;

export type ListingPlatform = keyof typeof LISTING_PLATFORMS;

/**
 * Validates a public listing URL pasted by the owner: https only, no embedded credentials, and the
 * host must belong to the platform. Returns the normalised URL, or "" for an empty value.
 * Throws an Error with a Bulgarian message (shown in the admin area) when invalid.
 */
export function normalizeListingUrl(platform: ListingPlatform, raw: string): string {
  const value = raw.trim();
  if (!value) return "";
  const { name, hosts } = LISTING_PLATFORMS[platform];
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`Линкът към ${name} не е валиден адрес.`);
  }
  if (url.protocol !== "https:") throw new Error(`Линкът към ${name} трябва да започва с https://`);
  if (url.username || url.password) throw new Error(`Линкът към ${name} не може да съдържа потребител или парола.`);
  if (!hosts.test(url.hostname.toLowerCase())) throw new Error(`Линкът към ${name} трябва да е към сайта на ${name}.`);
  if (url.toString().length > 500) throw new Error(`Линкът към ${name} е твърде дълъг.`);
  return url.toString();
}

/** Listings that have a URL, in display order. */
export function activeListings(listings: ExternalListings | undefined) {
  return (Object.keys(LISTING_PLATFORMS) as ListingPlatform[])
    .filter((key) => listings?.[key])
    .map((key) => ({ key, name: LISTING_PLATFORMS[key].name, url: listings![key] }));
}
