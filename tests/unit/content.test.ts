import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseLegalText } from "@/components/site/legal-text";
import { DEFAULT_SETTINGS, withDefaults } from "@/lib/data/defaults";
import { activeListings, normalizeListingUrl } from "@/lib/listings";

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
