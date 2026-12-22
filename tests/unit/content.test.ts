import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseLegalText } from "@/components/site/legal-text";
import { DEFAULT_SETTINGS, withDefaults } from "@/lib/data/defaults";
import { activeListings, normalizeListingUrl } from "@/lib/listings";
import { MAP_BOUNDS, MAP_PLACES, MAP_SIZE, mapPosition } from "@/lib/map";
import { calculateQuote } from "@/lib/pricing";

describe("external listing URLs", () => {
  it("accepts the platforms' own https URLs and empty values", () => {
    expect(normalizeListingUrl("airbnb", " https://www.airbnb.com/rooms/123 ")).toBe("https://www.airbnb.com/rooms/123");
    expect(normalizeListingUrl("airbnb", "https://www.airbnb.co.uk/rooms/1")).toContain("airbnb.co.uk");
    expect(normalizeListingUrl("airbnb", "https://bg.airbnb.com/rooms/1")).toContain("bg.airbnb.com");
    expect(normalizeListingUrl("booking", "https://www.booking.com/hotel/bg/x.html")).toContain("booking.com");
    expect(normalizeListingUrl("booking", "")).toBe("");
  });

  it("rejects other hosts, http, credentials and lookalike domains", () => {
    for (const [platform, url] of [
      ["airbnb", "http://www.airbnb.com/rooms/1"],
      ["airbnb", "https://airbnb.com.evil.example/rooms/1"],
      ["airbnb", "https://notairbnb.com/rooms/1"],
      ["airbnb", "https://www.booking.com/hotel/x"],
      ["booking", "https://booking.com.example.net/x"],
      ["booking", "https://user:pw@www.booking.com/x"],
      ["booking", "javascript:alert(1)"],
      ["booking", "not a url"],
    ] as const) {
      expect(() => normalizeListingUrl(platform, url), url).toThrow();
    }
  });

  it("lists only platforms with a URL", () => {
    expect(activeListings({ airbnb: "", booking: "https://www.booking.com/x" }).map((l) => l.name)).toEqual(["Booking.com"]);
    expect(activeListings(undefined)).toEqual([]);
  });
});

describe("legal text formatting", () => {
  it("parses headings, paragraphs and lists", () => {
    expect(parseLegalText("## Title\nFirst line\nsecond line\n\n- one\n- two\nafter list\n\n<b>raw</b>")).toEqual([
      { kind: "h", text: "Title" },
      { kind: "p", lines: ["First line", "second line"] },
      { kind: "ul", items: ["one", "two"] },
      { kind: "p", lines: ["after list"] },
      { kind: "p", lines: ["<b>raw</b>"] }, // rendered as text, never as HTML
    ]);
  });

  it("parses the default privacy policy into sections", () => {
    const headings = parseLegalText(DEFAULT_SETTINGS.legal.privacyPolicy.en).filter((b) => b.kind === "h");
    expect(headings.length).toBeGreaterThanOrEqual(6);
  });
});

describe("settings defaults", () => {
  it("fills fields that older stored settings lack", () => {
    const { listings: _omit, ...oldProperty } = DEFAULT_SETTINGS.property;
    void _omit;
    const merged = withDefaults({ property: { ...oldProperty, name: "Stored" }, homepage: { heroTitle: { bg: "X", en: "" } } });
    expect(merged.property.name).toBe("Stored");
    expect(merged.property.listings).toEqual(DEFAULT_SETTINGS.property.listings);
    expect(merged.homepage.heroTitle.bg).toBe("X");
    expect(merged.homepage.footerTagline).toEqual({ bg: "", en: "" });
    expect(merged.legal.privacyPolicy.bg.length).toBeGreaterThan(100);
  });
});

describe("nearby signs migration", () => {
  it("moves a live site from the previous starter signs to the current ones", () => {
    const sql = (name: string) => readFileSync(`supabase/migrations/${name}.sql`, "utf8");
    const lists = [...sql("20261222210000_attractions_by_guides").matchAll(/'(\[.*\])'::jsonb/g)].map((m) => m[1]);
    expect(lists).toHaveLength(2);
    expect(JSON.parse(lists[0].replace(/''/g, "'"))).toEqual(DEFAULT_SETTINGS.homepage.highlights);
    // It must recognise exactly what the earlier migration wrote, or it would never apply.
    expect(sql("20261222180000_burgas_content")).toContain(`"highlights":${lists[1]}`);
  });
});

describe("city map", () => {
  it("matches the drawing and its generator", () => {
    expect(readFileSync("public/map/burgas.svg", "utf8")).toContain(`viewBox="0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}"`);
    const { west, south, east, north } = MAP_BOUNDS;
    expect(readFileSync("scripts/generate-map.py", "utf8")).toContain(`BOUNDS = (${west}, ${south}, ${east}, ${north})`);
  });

  it("has the apartment and every named place on it, and nothing that is elsewhere", () => {
    const { latitude, longitude } = DEFAULT_SETTINGS.property;
    expect(mapPosition(latitude!, longitude!)).not.toBeNull();
    for (const p of MAP_PLACES) expect(mapPosition(...p.at), p.name.en).not.toBeNull();
    expect(mapPosition(43.2, 27.9)).toBeNull(); // Varna
  });
});

describe("the owner's price", () => {
  it("is EUR 45 a night on any day, for any number of guests, with no fees or discounts", () => {
    for (const guests of [1, 7]) {
      const quote = calculateQuote("2027-06-03", "2027-06-07", guests, DEFAULT_SETTINGS.pricing, []); // Thursday to Monday
      expect(quote.lines.map((l) => l.kind)).toEqual(["nights"]);
      expect(quote.total).toBe(4 * 4_500);
      const month = calculateQuote("2027-06-01", "2027-07-01", guests, DEFAULT_SETTINGS.pricing, []);
      expect(month.total).toBe(30 * 4_500);
    }
  });

  it("is what the migration writes to a live site", () => {
    const sql = readFileSync("supabase/migrations/20261222230000_flat_price.sql", "utf8");
    expect(DEFAULT_SETTINGS.pricing).toMatchObject(JSON.parse(sql.match(/'(\{.*\})'::jsonb/)![1]));
  });
});
