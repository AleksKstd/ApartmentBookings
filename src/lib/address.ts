/** "ул. „Лермонтов“ 29, 8000 Бургас, България" in its parts; an address in another form is given whole. */
export function postalAddress(address: string) {
  const [, street, code, city] = address.match(/^(.+?),\s*(\d{4})\s+([^,]+)/) ?? [];
  return {
    "@type": "PostalAddress",
    streetAddress: street ?? address,
    ...(code ? { postalCode: code, addressLocality: city.trim() } : {}),
    addressCountry: "BG",
  };
}

/** The street and number, and everything after them. */
export function addressLines(address: string): [first: string, rest: string] {
  const comma = address.indexOf(",");
  return comma < 0 ? [address.trim(), ""] : [address.slice(0, comma).trim(), address.slice(comma + 1).trim()];
}

const KINDS: [RegExp, bg: string, en: string][] = [
  [/^(?:ул\.|улица)\s*/i, "улица", "Street"],
  [/^(?:бул\.|булевард)\s*/i, "булевард", "Boulevard"],
  [/^(?:пл\.|площад)\s*/i, "площад", "Square"],
];

/** What the street sign and the number plate at the door say, or null when the address is written in another way. */
export function doorSigns(address: string) {
  const [line] = addressLines(address);
  for (const [kind, bg, en] of KINDS) {
    if (!kind.test(line)) continue;
    const [, name, number] = line.replace(kind, "").match(/^[„“”"«]?(.+?)[“”"»]?\s*(?:№\s*)?(\d+\s?[а-яa-z]?)$/i) ?? [];
    return name ? { kind: bg, name: name.trim(), number, latin: `${latinName(name.trim())} ${en}` } : null;
  }
  return null;
}

const LATIN: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sht", ъ: "a", ь: "y", ю: "yu", я: "ya",
};

/** Bulgarian names in Latin letters by the official rules (Transliteration Act, 2009): "ия" at the end is "ia". */
export function latinName(text: string): string {
  return text.replace(/ия(?![а-я])/gi, "иa").replace(/[а-я]/gi, (c) => {
    const l = LATIN[c.toLowerCase()] ?? c;
    return c === c.toLowerCase() ? l : l.charAt(0).toUpperCase() + l.slice(1);
  });
}
