import { describe, expect, it } from "vitest";
import { AMENITY_KEYS } from "@/lib/data/defaults";
import { BOAT, PICTOGRAMS } from "@/lib/pictograms";
import { signText } from "@/lib/sign-text";

describe("signpost texts", () => {
  it("give the minutes their own numeral", () => {
    expect(signText("10 мин пеша · паркът край морето, открит през 1910 г.")).toEqual({ minutes: "10", unit: "мин пеша", boat: false, text: "паркът край морето, открит през 1910 г." });
    expect(signText("20 min by car · Roman baths")).toMatchObject({ minutes: "20", unit: "min by car", text: "Roman baths" });
    expect(signText("8 min walk")).toMatchObject({ minutes: "8", text: "" });
  });

  it("keep any other text whole", () => {
    expect(signText("by boat from the port · monastery")).toEqual({ minutes: undefined, unit: undefined, boat: true, text: "by boat from the port, monastery" });
    expect(signText("1910 opened")).toMatchObject({ minutes: undefined, text: "1910 opened" });
    expect(signText("")).toMatchObject({ minutes: undefined, text: "" });
  });
});

describe("embroidered pictograms", () => {
  it("exist for every amenity, in full rows", () => {
    for (const key of AMENITY_KEYS) expect(PICTOGRAMS[key]?.every((row) => row.length === 17 && /^[x.]+$/.test(row)), key).toBe(true);
    expect(new Set(BOAT.map((row) => row.length)).size).toBe(1);
  });
});
