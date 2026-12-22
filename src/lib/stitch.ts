/**
 * Turns a drawing made of rows of "x" into one SVG path of cross-stitches, the same stitch as
 * public/textures/stitch.svg. One character is one stitch.
 */
export function stitchPath(rows: readonly string[], cell = 4): string {
  const s = cell * 0.7;
  const inset = (cell - s) / 2;
  const n = (v: number) => +v.toFixed(2);
  let d = "";
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== "x") continue;
      d += `M${n(x * cell + inset)} ${n(y * cell + inset)}l${n(s)} ${n(s)}m0-${n(s)}l-${n(s)} ${n(s)}`;
    }
  });
  return d;
}
