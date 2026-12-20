import "server-only";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { getRepository } from "@/lib/data";
import { todayAtProperty } from "@/lib/dates";
import { parseIcal } from "@/lib/ical";
import type { CalendarFeed } from "@/lib/types";

const MAX_FEED_BYTES = 2 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 15_000;

const MAX_REDIRECTS = 5;

/** True for loopback, private, link-local, CGNAT, multicast and other non-public addresses. */
export function isPrivateAddress(address: string): boolean {
  const ip = address.replace(/^\[|\]$/g, "").toLowerCase();
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19)) ||
      a >= 224
    );
  }
  if (isIP(ip) === 6) {
    if (ip === "::" || ip === "::1") return true;
    const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateAddress(mapped[1]);
    return /^(fc|fd|fe[89ab]|ff)/.test(ip);
  }
  return false;
}

/** Synchronous checks on the URL itself (used when the admin saves a feed). */
export function validateFeedUrl(raw: string): URL {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Невалиден адрес на календара");
  }
  if (url.protocol !== "https:") throw new Error("Адресът на календара трябва да започва с https://");
  if (url.username || url.password) throw new Error("Адресът на календара не може да съдържа потребител или парола");
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || isPrivateAddress(host)) {
    throw new Error("Адресът на календара трябва да сочи към публичен сървър");
  }
  return url;
}

/** Also resolves the host name, so a public-looking name cannot point at an internal address. */
async function assertPublicHost(url: URL) {
  validateFeedUrl(url.toString());
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host)) return;
  const addresses = await lookup(host, { all: true });
  if (!addresses.length || addresses.some((a) => isPrivateAddress(a.address))) {
    throw new Error("Адресът на календара трябва да сочи към публичен сървър");
  }
}

async function fetchFeed(start: URL): Promise<string> {
  let url = start;
  let res: Response | undefined;
  // Follow redirects by hand so every hop is checked, not only the first URL.
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    await assertPublicHost(url);
    res = await fetch(url, {
      headers: { Accept: "text/calendar, text/plain;q=0.9, */*;q=0.1", "User-Agent": "ApartmentBookings-CalendarSync/1.0" },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      redirect: "manual",
      cache: "no-store",
    });
    const location = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && location) {
      url = new URL(location, url);
      continue;
    }
    break;
  }
  if (!res || (res.status >= 300 && res.status < 400)) throw new Error("Твърде много пренасочвания");
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const declared = Number(res.headers.get("content-length") ?? 0);
  if (declared > MAX_FEED_BYTES) throw new Error("Feed is too large");
  const body = await res.text();
  if (body.length > MAX_FEED_BYTES) throw new Error("Feed is too large");
  if (!body.includes("BEGIN:VCALENDAR")) throw new Error("Response is not an iCalendar feed");
  return body;
}

export async function syncFeed(feed: CalendarFeed): Promise<{ ok: boolean; count: number; error?: string }> {
  const repo = getRepository();
  const now = new Date().toISOString();
  try {
    const text = await fetchFeed(validateFeedUrl(feed.url));
    const today = todayAtProperty();
    const events = parseIcal(text).filter((e) => e.end > today);
    await repo.replaceFeedRanges(
      feed.id,
      events.map((e) => ({
        startDate: e.start,
        endDate: e.end,
        reason: `${feed.name}${e.summary ? `: ${e.summary}` : ""}`.slice(0, 200),
        source: "ical" as const,
        feedId: feed.id,
        externalUid: e.uid.slice(0, 255),
      })),
    );
    await repo.updateFeedStatus(feed.id, { lastSyncedAt: now, lastError: null, lastEventCount: events.length });
    return { ok: true, count: events.length };
  } catch (error) {
    // Keep the previously imported ranges on failure: stale blocks are safer than none.
    const message = error instanceof Error ? error.message : String(error);
    await repo.updateFeedStatus(feed.id, { lastSyncedAt: now, lastError: message.slice(0, 500), lastEventCount: feed.lastEventCount });
    return { ok: false, count: 0, error: message };
  }
}

export async function syncAllFeeds() {
  const feeds = (await getRepository().listFeeds()).filter((f) => f.isActive);
  const results = [];
  for (const feed of feeds) results.push({ feed: feed.name, ...(await syncFeed(feed)) });
  return results;
}
