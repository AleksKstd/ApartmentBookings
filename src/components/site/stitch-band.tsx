/**
 * A band of cobalt cross-stitch on the cotton, sewn in as it scrolls into view. Decoration only.
 * `closing` is the one above the footer: it is finished by the time it is fully in view.
 */
export function StitchBand({ closing = false }: { closing?: boolean }) {
  return <div className={closing ? "stitch-band stitch-band-closing" : "stitch-band"} aria-hidden />;
}
