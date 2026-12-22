import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { isLocale } from "@/i18n";
import { readPhoto } from "@/lib/photo-file";
import { SHARE_SIZE, shareCard } from "@/lib/seo";
import { getSiteData } from "@/lib/site";

const BLUE = "#1f3c88";
const asset = (name: string) => readFile(path.join(process.cwd(), "src", "assets", "share", name));
const dataUrl = (jpeg: Buffer) => `data:image/jpeg;base64,${jpeg.toString("base64")}`;

/** Prints on the line: position, size and tilt. */
const PRINTS = [
  { left: 0, top: 62, width: 330, height: 262, tilt: -2.5 },
  { left: 296, top: 88, width: 236, height: 312, tilt: 3 },
];

/**
 * The picture shown when a link to the site is shared: the street sign, the headline and two photos
 * pegged on a line, on the site's cotton. Sent as JPEG, since WhatsApp drops heavy previews.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) return new Response(null, { status: 404 });
  const card = shareCard(await getSiteData(), locale);

  const [ground, ...fonts] = await Promise.all([
    asset("ground.jpg"),
    ...[700, 800].flatMap((weight) => ["cyrillic", "latin"].map((subset) => asset(`sofia-sans-condensed-${subset}-${weight}-normal.woff`))),
  ]);
  const prints = await Promise.all(
    card.photos.slice(0, 2).map(async (url, i) => {
      const file = await readPhoto(url);
      const { width, height } = PRINTS[i];
      return file ? dataUrl(await sharp(file).rotate().resize(width * 2, height * 2, { fit: "cover" }).jpeg({ quality: 86 }).toBuffer()) : null;
    }),
  );
  const place = card.place.bg || card.place.en;

  const image = new ImageResponse(
    (
      <div style={{ display: "flex", position: "relative", width: "100%", height: "100%", fontFamily: "Cyrillic, Latin", color: BLUE }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a page */}
        <img src={dataUrl(ground)} width={SHARE_SIZE.width} height={SHARE_SIZE.height} style={{ position: "absolute", left: 0, top: 0 }} />

        <div style={{ position: "absolute", left: 64, top: 52, display: "flex", transform: "rotate(-1.5deg)" }}>
          <div style={{ display: "flex", padding: 6, borderRadius: 16, background: BLUE, boxShadow: "0 10px 22px -8px rgba(17,31,71,.5)" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "12px 44px 18px", border: "3px solid #fff", borderRadius: 11, color: "#fff" }}>
              <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1 }}>{place}</div>
              {card.place.en && card.place.en !== place && <div style={{ fontSize: 27, fontWeight: 700, letterSpacing: 5, marginTop: 4 }}>{card.place.en.toUpperCase()}</div>}
            </div>
          </div>
        </div>

        <div style={{ position: "absolute", left: 64, top: 252, width: 560, height: 270, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <div style={{ fontSize: card.title.length > 44 ? 58 : 68, fontWeight: 800, lineHeight: 1 }}>{card.title}</div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 32, fontWeight: 700, color: "#4f5a70" }}>{card.facts.join(", ")}</div>
        </div>

        {/* The line and its photos */}
        <svg width={620} height={90} viewBox="0 0 620 90" style={{ position: "absolute", left: 600, top: 28 }}>
          <path d="M0 0C60 30 90 40 130 44S300 58 340 60 500 66 620 20" fill="none" stroke="#8a8e82" strokeWidth="5" />
        </svg>
        <div style={{ position: "absolute", left: 640, top: 14, display: "flex", width: 560, height: 520 }}>
          {prints.map((src, i) => {
            const p = PRINTS[i];
            return src ? (
              <div key={i} style={{ position: "absolute", left: p.left, top: p.top - 12, width: p.width, height: p.height + 24, display: "flex", transform: `rotate(${p.tilt}deg)`, transformOrigin: "50% 0" }}>
                {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture, not a page */}
                <img src={src} width={p.width} height={p.height} style={{ position: "absolute", left: 0, top: 12, border: "9px solid #fff", borderRadius: 5, boxShadow: "0 14px 26px -8px rgba(17,31,71,.45)", objectFit: "cover" }} />
                {[0.14, 0.8].map((x) => (
                  <div key={x} style={{ position: "absolute", left: p.width * x, top: -8, width: 15, height: 44, borderRadius: 4, background: BLUE, border: "2px solid #fff" }} />
                ))}
              </div>
            ) : null;
          })}
        </div>
      </div>
    ),
    {
      ...SHARE_SIZE,
      fonts: [
        { name: "Cyrillic", data: fonts[0], weight: 700 },
        { name: "Latin", data: fonts[1], weight: 700 },
        { name: "Cyrillic", data: fonts[2], weight: 800 },
        { name: "Latin", data: fonts[3], weight: 800 },
      ],
    },
  );
  const jpeg = await sharp(Buffer.from(await image.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400" },
  });
}
