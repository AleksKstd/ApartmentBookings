import type { CSSProperties } from "react";

/** An enamel station clock showing `time` ("14:00"). Its hands travel to the hour as it scrolls into view. */
export function ClockFace({ time, className }: { time: string; className?: string }) {
  const [, h, m] = time.match(/^(\d{1,2}):(\d{2})/) ?? [];
  if (!h) return null;
  const hour = (Number(h) % 12) * 30 + Number(m) / 2;
  const minute = Number(m) * 6;
  return (
    <svg viewBox="-50 -50 100 100" className={className} aria-hidden>
      <circle r="47" fill="#fff" />
      <circle r="42.5" fill="none" stroke="#1f3c88" strokeWidth="1.6" />
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d={i % 3 === 0 ? "M0-38v9" : "M0-38v5"} stroke="#1f3c88" strokeWidth={i % 3 === 0 ? 4.5 : 2.5} transform={`rotate(${i * 30})`} />
      ))}
      <path d="M0 7V-20" stroke="#1f3c88" strokeWidth="6.5" strokeLinecap="round" className="clock-hand" style={{ rotate: `${hour}deg`, "--from": `${hour - 180}deg` } as CSSProperties} />
      <path d="M0 9V-31" stroke="#1f3c88" strokeWidth="4" strokeLinecap="round" className="clock-hand" style={{ rotate: `${minute}deg`, "--from": `${minute - 1080}deg` } as CSSProperties} />
      <circle r="4.5" fill="#1f3c88" />
    </svg>
  );
}
