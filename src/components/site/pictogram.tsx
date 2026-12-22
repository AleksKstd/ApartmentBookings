import { useId } from "react";

const CELL = 4;

/** A cross-stitch drawing; `under` is a shape laid below it to cover what is behind. The rows are filled with one repeating stitch, which keeps the markup small. */
export function Pictogram({ rows, className, under }: { rows: readonly string[]; className?: string; under?: string }) {
  const id = `s${useId().replace(/\W/g, "")}`;
  const d = rows.flatMap((row, y) => [...row.matchAll(/x+/g)].map((run) => `M${run.index * CELL} ${y * CELL}h${run[0].length * CELL}v${CELL}h-${run[0].length * CELL}z`)).join("");
  return (
    <svg viewBox={`0 0 ${rows[0].length * CELL} ${rows.length * CELL}`} className={className} aria-hidden>
      <pattern id={id} width={CELL} height={CELL} patternUnits="userSpaceOnUse">
        <path d="M.6 .6l2.8 2.8m0-2.8l-2.8 2.8" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      </pattern>
      {under && <path d={under} className="fill-[#14265a]" />}
      <path d={d} fill={`url(#${id})`} />
    </svg>
  );
}
