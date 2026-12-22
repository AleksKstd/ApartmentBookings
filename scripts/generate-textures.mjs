// Draws the site's cloth textures into public/textures:
//   node scripts/generate-textures.mjs
// cotton.webp  seamless plain weave (shown at half size, so it stays crisp on high-density screens)
// folds.webp   seamless, very soft folds with transparency, laid over the weave on the page itself
// stitch.svg   one repeat of the cobalt cross-stitch band
// rope.svg     the clothesline above one photo
// wave.svg     one curling wave in white cross-stitch, for the footer; ripple.svg is the smaller one behind it
// corners.svg  stitched photo corners, used as a border image
// cross.svg    a single cobalt cross-stitch, to fill any area
// Also src/assets/share/ground.jpg (the cloth behind the picture shown when a link is shared) and the
// raster icons in src/app and public/icons, drawn from public/icon.svg.
import { mkdirSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const out = new URL("../public/textures/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });

// Repeatable random numbers: the same files come out every time.
let seed = 8000;
const rnd = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const TAU = Math.PI * 2;
/** Smooth noise along a thread that meets itself at the tile's edge. */
const wave = (size, terms) => {
  const parts = terms.map(([freq, amp]) => [freq, amp, rnd() * TAU]);
  return Float32Array.from({ length: size }, (_, i) => parts.reduce((sum, [f, a, ph]) => sum + a * Math.sin((TAU * f * i) / size + ph), 0));
};

// --- cotton -----------------------------------------------------------------
{
  const PITCH = 7;
  const THREADS = 128; // even, so the over/under pattern also repeats
  const N = PITCH * THREADS;
  const thread = () => ({
    tone: (rnd() - 0.5) * 5 + (rnd() < 0.06 ? -4 : 0),
    // Hand-spun unevenness: each thread swells and thins along its length.
    girth: wave(N, [[2 + Math.floor(rnd() * 3), 0.05], [7 + Math.floor(rnd() * 6), 0.05], [19 + Math.floor(rnd() * 9), 0.035]]),
    drift: wave(N, [[1 + Math.floor(rnd() * 2), 0.35], [5 + Math.floor(rnd() * 4), 0.2]]),
  });
  const warp = Array.from({ length: THREADS }, thread);
  const weft = Array.from({ length: THREADS }, thread);
  const height = new Float32Array(N * N);
  const tone = new Float32Array(N * N);
  const at = (threads, across, along) => {
    // The nearest thread, allowing for its sideways drift.
    const guess = Math.floor(across / PITCH);
    let best = { d: 9, i: 0 };
    for (let k = guess - 1; k <= guess + 1; k++) {
      const i = (k + THREADS) % THREADS;
      const d = Math.abs(across - ((k + 0.5) * PITCH + threads[i].drift[along])) / PITCH;
      if (d < best.d) best = { d, i };
    }
    const t = threads[best.i];
    return { i: best.i, round: Math.sqrt(Math.max(0, 1 - (best.d / (0.5 + t.girth[along])) ** 2)), tone: t.tone };
  };
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const a = at(warp, x + 0.5, y);
      const b = at(weft, y + 0.5, x);
      const sign = (a.i + b.i) % 2 ? 1 : -1;
      const crossY = Math.cos((((y + 0.5) / PITCH) % 1 - 0.5) * Math.PI);
      const crossX = Math.cos((((x + 0.5) / PITCH) % 1 - 0.5) * Math.PI);
      const ha = a.round * (0.62 + 0.38 * sign * crossY);
      const hb = b.round * (0.62 - 0.38 * sign * crossX);
      const p = y * N + x;
      height[p] = Math.max(ha, hb);
      tone[p] = ha > hb ? a.tone : b.tone;
    }
  }
  const px = Buffer.alloc(N * N * 3);
  const h = (x, y) => height[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const light = h(x, y) - h(x - 1, y - 1) + 0.5 * (h(x + 1, y + 1) - h(x, y)); // lit from the top left
      const v = 243.5 + (h(x, y) - 0.72) * 26 - light * -7 + tone[y * N + x] + (rnd() - 0.5) * 3;
      const p = (y * N + x) * 3;
      px[p] = Math.max(0, Math.min(255, v + 0.8));
      px[p + 1] = Math.max(0, Math.min(255, v + 0.3));
      px[p + 2] = Math.max(0, Math.min(255, v - 2.6));
    }
  }
  await sharp(px, { raw: { width: N, height: N, channels: 3 } }).webp({ quality: 80, effort: 6, smartSubsample: true }).toFile(out + "cotton.webp");
}

// --- folds ------------------------------------------------------------------
{
  const N = 480; // shown at 1440px
  // Long creases that run at a slant; whole-number frequencies keep the tile seamless.
  const creases = [[1, 2, 1], [2, 1, 0.7], [-1, 3, 0.6], [3, 2, 0.35], [-2, 5, 0.25]].map(([fx, fy, a]) => [fx, fy, a, rnd() * TAU]);
  const f = (x, y) => {
    const bend = 0.7 * Math.sin((TAU * y) / N + 1) + 0.5 * Math.sin((TAU * 2 * x) / N);
    return creases.reduce((s, [fx, fy, a, ph]) => s + a * Math.sin((TAU * (fx * x + fy * y)) / N + ph + bend), 0);
  };
  const px = Buffer.alloc(N * N * 4);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const slope = (f(x + 1, y + 1) - f(x, y)) * 24;
      const p = (y * N + x) * 4;
      const shade = slope < 0;
      px[p] = shade ? 38 : 255;
      px[p + 1] = shade ? 50 : 255;
      px[p + 2] = shade ? 84 : 255;
      px[p + 3] = Math.min(255, Math.abs(slope) * (shade ? 7 : 48));
    }
  }
  await sharp(px, { raw: { width: N, height: N, channels: 4 } }).webp({ quality: 70, alphaQuality: 80, effort: 6 }).toFile(out + "folds.webp");
}

// --- stitch -----------------------------------------------------------------
{
  // Right half of one repeat, mirrored to the left; "x" is one cross-stitch.
  const half = [
    "x.......x",
    ".x.....x.",
    "x.x...x..",
    ".x.x.x...",
    "x.x.x...x",
    ".x.x...x.",
    "x.x.x...x",
    ".x.x.x...",
    "x.x...x..",
    ".x.....x.",
    "x.......x",
  ];
  const CELL = 4;
  const cols = (half[0].length - 1) * 2;
  let d = "";
  half.forEach((row, y) => {
    for (let c = 0; c < cols; c++) {
      const k = Math.abs(c - (half[0].length - 1));
      if (row[k] !== "x") continue;
      const x0 = c * CELL + 0.6;
      const y0 = y * CELL + 0.6;
      const s = CELL - 1.2;
      d += `M${x0} ${y0}l${s} ${s}m0-${s}l-${s} ${s}`;
    }
  });
  const w = cols * CELL;
  const h = half.length * CELL;
  writeFileSync(out + "stitch.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${d}" fill="none" stroke="#1f3c88" stroke-width="1.15" stroke-linecap="round"/></svg>\n`);
}

// --- rope ------------------------------------------------------------------
// One photo's length of clothesline, stretched to the photo: pulled down where the pegs are.
writeFileSync(
  out + "rope.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 34" width="100" height="34" preserveAspectRatio="none"><path d="M0 3.5C5 5 9 21 16 21.5L84 21.5C91 21 95 5 100 3.5" fill="none" stroke="#8a8e82" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>\n`,
);

// --- cross ------------------------------------------------------------------
writeFileSync(
  out + "cross.svg",
  `<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8" viewBox="0 0 8 8"><path d="M1.4 1.4l5.2 5.2m0-5.2l-5.2 5.2" fill="none" stroke="#1f3c88" stroke-width="1.7" stroke-linecap="round"/></svg>\n`,
);

// --- sea and photo corners ------------------------------------------------------
{
  const CELL = 4;
  const crosses = (rows) =>
    rows.flatMap((row, y) => [...row].map((c, x) => (c === "x" ? `M${+(x * CELL + 0.6).toFixed(1)} ${+(y * CELL + 0.6).toFixed(1)}l2.8 2.8m0-2.8l-2.8 2.8` : ""))).join("");
  const write = (name, rows, color, under = "") => {
    const [w, h] = [rows[0].length * CELL, rows.length * CELL];
    writeFileSync(out + name, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${under}<path d="${crosses(rows)}" fill="none" stroke="${color}" stroke-width="1.15" stroke-linecap="round"/></svg>\n`);
  };
  write("wave.svg", [
    "........xxxxxx..........",
    "......xx......xx........",
    ".....x..........x.......",
    "....x....xxxx....x......",
    "...x....x....x...x......",
    "..x.....x..x.x...x......",
    ".x......x...x...x.......",
    "x........xxxxxxxxxxxxxx.",
    ".......................x",
  ], "#fff");
  write("ripple.svg", ["...xxxx.....", ".xx....xx...", "x........xx.", "...........x"], "#fff");
  write("cross-white.svg", ["x."], "#fff");
  // Two diagonal rows and a tip in each corner of a 30-stitch square, over white paper corners.
  const corner = (x, y) => x + y === 7 || x + y === 5 || (x === y && x < 2);
  const SIZE = 30;
  const rows = Array.from({ length: SIZE }, (_, y) =>
    Array.from({ length: SIZE }, (_, x) => (corner(Math.min(x, SIZE - 1 - x), Math.min(y, SIZE - 1 - y)) ? "x" : ".")).join(""),
  );
  write("corners.svg", rows, "#1f3c88", '<path d="M0 0H34L0 34ZM120 0H86L120 34ZM0 120H34L0 86ZM120 120H86L120 86Z" fill="#fff"/>');
}

// --- share card ground --------------------------------------------------------
{
  const [w, h] = [1200, 630];
  const band = 66;
  const tile = await sharp(out + "cotton.webp").resize(448).toBuffer();
  const folds = await sharp(out + "folds.webp").resize(1440).toBuffer();
  const stitch = await sharp(out + "stitch.svg", { density: (72 * band) / 44 }).resize({ height: band }).png().toBuffer();
  const cloth = await sharp({ create: { width: w, height: h, channels: 3, background: "#f4f4f1" } })
    .composite([
      { input: tile, tile: true },
      { input: await sharp(folds).extract({ left: 0, top: 0, width: w, height: h }).png().toBuffer() },
    ])
    .png()
    .toBuffer();
  const row = await sharp({ create: { width: w, height: band, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: stitch, tile: true }])
    .png()
    .toBuffer();
  const share = new URL("../src/assets/share/", import.meta.url).pathname;
  mkdirSync(share, { recursive: true });
  await sharp(cloth).composite([{ input: row, left: 0, top: h - band - 14 }]).jpeg({ quality: 88 }).toFile(share + "ground.jpg");
}

// --- icons ------------------------------------------------------------------
{
  const root = new URL("..", import.meta.url).pathname;
  const icon = (size) => sharp(root + "public/icon.svg", { density: 600 }).resize(size, size).png().toBuffer();
  // Phones round the corners themselves, so these are full squares of the plate's blue.
  const square = async (size, scale = 1) => {
    const s = Math.round(size * scale);
    return sharp({ create: { width: size, height: size, channels: 3, background: "#1f3c88" } }).composite([{ input: await icon(s) }]).png().toBuffer();
  };
  mkdirSync(root + "public/icons", { recursive: true });
  writeFileSync(root + "src/app/apple-icon.png", await square(180));
  writeFileSync(root + "public/icons/icon-192.png", await icon(192));
  writeFileSync(root + "public/icons/icon-512.png", await icon(512));
  writeFileSync(root + "public/icons/maskable-512.png", await square(512, 0.8));
  // favicon.ico: PNG images in an ICO container.
  const sizes = [16, 32, 48];
  const pngs = await Promise.all(sizes.map(icon));
  const head = Buffer.alloc(6 + 16 * sizes.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(sizes.length, 4);
  let offset = head.length;
  pngs.forEach((png, i) => {
    const at = 6 + 16 * i;
    head.writeUInt8(sizes[i], at);
    head.writeUInt8(sizes[i], at + 1);
    head.writeUInt16LE(1, at + 4);
    head.writeUInt16LE(32, at + 6);
    head.writeUInt32LE(png.length, at + 8);
    head.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  writeFileSync(root + "src/app/favicon.ico", Buffer.concat([head, ...pngs]));
}
