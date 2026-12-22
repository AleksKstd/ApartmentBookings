import type { Locale } from "@/lib/types";

/** Area drawn in public/map/burgas.svg. Must match BOUNDS in scripts/generate-map.py. */
export const MAP_BOUNDS = { west: 27.4625, south: 42.4893, east: 27.489, north: 42.4992 };
/** Size of the drawing, one unit per metre. */
export const MAP_SIZE = { width: 2175, height: 1102 };

/** Position on the map in percent from the left and top, or null when the point is outside it. */
export function mapPosition(latitude: number, longitude: number): { x: number; y: number } | null {
  const { west, south, east, north } = MAP_BOUNDS;
  const x = ((longitude - west) / (east - west)) * 100;
  const y = ((north - latitude) / (north - south)) * 100;
  return x >= 0 && x <= 100 && y >= 0 && y <= 100 ? { x, y } : null;
}

export type MapPlace = {
  name: Record<Locale, string>;
  at: [latitude: number, longitude: number];
  /** "dot" marks a building with the name beside it, "dot-below" with the name under it; "street" is a plate laid along a walking street. */
  kind: "area" | "dot" | "dot-below" | "street";
  angle?: number;
  /** White text, for names on the sea. */
  onSea?: boolean;
};

export const MAP_PLACES: MapPlace[] = [
  { name: { bg: "Морска градина", en: "Sea Garden" }, at: [42.4957, 27.4815], kind: "area" },
  { name: { bg: "Централен плаж", en: "Central Beach" }, at: [42.49365, 27.4862], kind: "area", onSea: true },
  { name: { bg: "Моста", en: "The Pier" }, at: [42.4946, 27.4861], kind: "area", onSea: true },
  { name: { bg: "Катедралата", en: "Cathedral" }, at: [42.49621, 27.47411], kind: "dot" },
  { name: { bg: "Археологически музей", en: "Archaeological Museum" }, at: [42.49362, 27.47549], kind: "dot-below" },
  { name: { bg: "Гара и автогара", en: "Train and bus stations" }, at: [42.4908, 27.4729], kind: "dot" },
  { name: { bg: "Тройката", en: "Troikata Square" }, at: [42.4979, 27.4699], kind: "area" },
  { name: { bg: "Александровска", en: "Aleksandrovska" }, at: [42.49244, 27.47289], kind: "street", angle: 73 },
  { name: { bg: "Богориди", en: "Bogoridi" }, at: [42.49413, 27.4791], kind: "street", angle: -8 },
];

/**
 * The two main walking streets, in the drawing's units, each in the direction it is sewn on the page:
 * Aleksandrovska from Troikata Square to the station, Bogoridi from Aleksandrovska to the Sea Garden.
 * From the output of scripts/generate-map.py.
 */
export const MAP_WALKS = ["M618 -20l19 63M719 308l77 252M796 560l18 62M814 622l79 261", "M814 622l131 1M945 623l390 -54 127 -16 31 -7"];
