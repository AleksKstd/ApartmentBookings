/**
 * A sign's text as the owner writes it, "10 min walk · the seaside park", in its parts: the minutes for the
 * large numeral, their unit, and the rest. Text that does not start with minutes is kept whole.
 */
export function signText(source: string): { minutes?: string; unit?: string; boat: boolean; text: string } {
  const [head, ...rest] = source.split("·").map((part) => part.trim());
  const [, minutes, unit] = head.match(/^(\d{1,3})\s*((?:мин|min).*)$/i) ?? [];
  const boat = /корабче|лодка|ферибот|\bboat\b|\bferry\b/i.test(head);
  return { minutes, unit, boat, text: (minutes ? rest : [head, ...rest]).filter(Boolean).join(", ") };
}
